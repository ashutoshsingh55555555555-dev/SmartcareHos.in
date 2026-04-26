const express = require('express');
const auth = require('../middleware/auth');
const router = express.Router();

// Mobile-optimized patient dashboard
router.get('/dashboard/:patientId', async (req, res) => {
  try {
    const { patientId } = req.params;
    console.log(`GET /api/mobile/dashboard/${patientId} - Mobile dashboard request`);

    const patient = global.db.users.find(u => u._id === patientId);
    if (!patient) {
      return res.status(404).json({ message: 'Patient not found' });
    }

    // Compact dashboard data for mobile
    const upcomingAppointments = global.db.appointments?.filter(
      apt => apt.patient === patientId && new Date(apt.date) >= new Date()
    ).slice(0, 3) || []; // Next 3 appointments

    const recentPrescriptions = global.db.prescriptions?.filter(
      p => p.patientId === patientId
    ).sort((a, b) => new Date(b.prescribedDate) - new Date(a.prescribedDate)).slice(0, 2) || [];

    const activeAlerts = global.db.alerts?.filter(
      alert => alert.patientId === patientId && alert.status === 'active'
    ).slice(0, 2) || [];

    const pendingInvoices = global.db.invoices?.filter(
      inv => inv.patientId === patientId && inv.status === 'pending'
    ).slice(0, 2) || [];

    const dashboard = {
      patient: {
        id: patient._id,
        name: patient.name,
        avatar: patient.avatar || null,
        bloodGroup: patient.bloodGroup,
        emergencyContact: patient.emergencyContact || null
      },
      quickStats: {
        upcomingAppointments: upcomingAppointments.length,
        activeAlerts: activeAlerts.length,
        pendingBills: pendingInvoices.length,
        recentPrescriptions: recentPrescriptions.length
      },
      upcomingAppointments: upcomingAppointments.map(apt => ({
        id: apt._id,
        date: apt.date,
        time: apt.time,
        doctor: apt.doctorName,
        type: 'regular',
        status: apt.status
      })),
      alerts: activeAlerts.map(alert => ({
        id: alert._id,
        type: alert.alertType,
        severity: alert.severity,
        message: alert.message,
        timeElapsed: Math.floor((Date.now() - new Date(alert.createdAt)) / 1000 / 60) // minutes
      })),
      pendingBills: pendingInvoices.map(inv => ({
        id: inv._id,
        amount: inv.totalAmount,
        dueDate: inv.dueDate,
        description: `Appointment with ${inv.doctorName}`
      })),
      recentActivity: generateRecentActivity(patientId)
    };

    res.json(dashboard);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Mobile appointment booking
router.post('/appointment/quick-book', async (req, res) => {
  try {
    const { patientId, doctorId, preferredDate, symptoms } = req.body;

    if (!patientId || !doctorId || !preferredDate) {
      return res.status(400).json({ message: 'Patient ID, doctor ID, and preferred date are required' });
    }

    const patient = global.db.users.find(u => u._id === patientId);
    const doctor = global.db.doctors.find(d => d._id === doctorId);

    if (!patient || !doctor) {
      return res.status(404).json({ message: 'Patient or doctor not found' });
    }

    // Find next available slot on preferred date
    const availableSlots = await findAvailableSlots(doctorId, preferredDate);
    if (availableSlots.length === 0) {
      return res.status(409).json({ message: 'No available slots on preferred date' });
    }

    const selectedSlot = availableSlots[0]; // Take first available slot

    const appointment = {
      _id: global.generateId('appointment'),
      patient: patientId,
      patientName: patient.name,
      doctor: doctorId,
      doctorName: doctor.name,
      specialization: doctor.specialization,
      date: preferredDate,
      time: selectedSlot.time,
      reason: symptoms || 'Mobile booking',
      notes: 'Booked via mobile app',
      status: 'confirmed',
      fee: doctor.fee,
      createdAt: new Date(),
      bookedBy: 'mobile'
    };

    // Add to database
    if (!global.db.appointments) global.db.appointments = [];
    global.db.appointments.push(appointment);

    // Send push notification
    await sendPushNotification(patientId, 'appointment_booked', {
      title: 'Appointment Confirmed',
      message: `Your appointment with Dr. ${doctor.name} is confirmed for ${preferredDate} at ${selectedSlot.time}`,
      appointmentId: appointment._id
    });

    console.log(`POST /api/mobile/appointment/quick-book - Mobile appointment booked for ${patient.name}`);
    res.json({
      message: 'Appointment booked successfully',
      appointment: {
        id: appointment._id,
        date: appointment.date,
        time: appointment.time,
        doctor: appointment.doctorName,
        fee: appointment.fee
      }
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Quick telemedicine booking
router.post('/telemedicine/quick-book', async (req, res) => {
  try {
    const { patientId, symptoms } = req.body;

    if (!patientId) {
      return res.status(400).json({ message: 'Patient ID is required' });
    }

    const patient = global.db.users.find(u => u._id === patientId);
    if (!patient) {
      return res.status(404).json({ message: 'Patient not found' });
    }

    // Find available doctor (prefer patient's previous doctor)
    let selectedDoctor = null;
    const lastAppointment = global.db.appointments
      .filter(a => a.patient === patientId)
      .sort((a, b) => new Date(b.date) - new Date(a.date))[0];

    if (lastAppointment) {
      selectedDoctor = global.db.doctors.find(d => d._id === lastAppointment.doctor);
    }

    // If no previous doctor, pick first available
    if (!selectedDoctor) {
      selectedDoctor = global.db.doctors[0];
    }

    const today = new Date().toISOString().split('T')[0];
    const availableSlots = await findAvailableSlots(selectedDoctor._id, today);

    if (availableSlots.length === 0) {
      return res.status(409).json({ message: 'No doctors available for telemedicine today' });
    }

    const selectedSlot = availableSlots[0];

    const appointment = {
      _id: global.generateId('telemedicine'),
      patientId,
      patientName: patient.name,
      patientPhone: patient.phone,
      doctorId: selectedDoctor._id,
      doctorName: selectedDoctor.name,
      doctorSpecialization: selectedDoctor.specialization,
      date: today,
      time: selectedSlot.time,
      duration: 30,
      consultationType: 'urgent',
      symptoms: symptoms || '',
      notes: 'Emergency telemedicine booking',
      status: 'scheduled',
      meetingLink: `https://meet.smartcare.in/${global.generateId('meeting')}`,
      meetingId: global.generateId('meeting'),
      createdAt: new Date(),
      updatedAt: new Date()
    };

    // Add to database
    if (!global.db.telemedicineAppointments) global.db.telemedicineAppointments = [];
    global.db.telemedicineAppointments.push(appointment);

    // Send push notification
    await sendPushNotification(patientId, 'telemedicine_scheduled', {
      title: 'Telemedicine Session Scheduled',
      message: `Your telemedicine session with Dr. ${selectedDoctor.name} is scheduled for today at ${selectedSlot.time}`,
      meetingLink: appointment.meetingLink,
      appointmentId: appointment._id
    });

    console.log(`POST /api/mobile/telemedicine/quick-book - Emergency telemedicine booked for ${patient.name}`);
    res.json({
      message: 'Telemedicine session scheduled',
      session: {
        id: appointment._id,
        date: appointment.date,
        time: appointment.time,
        doctor: appointment.doctorName,
        meetingLink: appointment.meetingLink,
        duration: appointment.duration
      }
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Mobile health tracking
router.post('/health/log', async (req, res) => {
  try {
    const { patientId, type, value, unit, notes } = req.body;

    if (!patientId || !type || value === undefined) {
      return res.status(400).json({ message: 'Patient ID, type, and value are required' });
    }

    const healthLog = {
      _id: global.generateId('healthlog'),
      patientId,
      type, // 'blood_pressure', 'blood_sugar', 'weight', 'temperature', 'heart_rate'
      value,
      unit: unit || getDefaultUnit(type),
      notes: notes || '',
      timestamp: new Date(),
      device: 'mobile_app'
    };

    // Add to database
    if (!global.db.healthLogs) global.db.healthLogs = [];
    global.db.healthLogs.push(healthLog);

    // Check for abnormal values and create alerts if needed
    const alertTriggered = checkHealthAlerts(healthLog);

    if (alertTriggered) {
      await sendPushNotification(patientId, 'health_alert', {
        title: 'Health Alert',
        message: `Abnormal ${type} reading detected: ${value} ${unit}`,
        severity: 'medium'
      });
    }

    console.log(`POST /api/mobile/health/log - Health data logged for patient ${patientId}: ${type} = ${value}`);
    res.json({
      message: 'Health data logged successfully',
      log: healthLog,
      alertTriggered
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Get health logs for mobile
router.get('/health/logs/:patientId', async (req, res) => {
  try {
    const { patientId } = req.params;
    const { type, limit = 10 } = req.query;

    console.log(`GET /api/mobile/health/logs/${patientId} - Fetching health logs`);

    let logs = global.db.healthLogs?.filter(log => log.patientId === patientId) || [];

    if (type) {
      logs = logs.filter(log => log.type === type);
    }

    logs = logs.sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp)).slice(0, parseInt(limit));

    const formattedLogs = logs.map(log => ({
      id: log._id,
      type: log.type,
      value: log.value,
      unit: log.unit,
      timestamp: log.timestamp,
      notes: log.notes,
      date: new Date(log.timestamp).toISOString().split('T')[0],
      time: new Date(log.timestamp).toLocaleTimeString('en-US', {
        hour: '2-digit',
        minute: '2-digit'
      })
    }));

    res.json({
      patientId,
      total: formattedLogs.length,
      logs: formattedLogs
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Mobile notifications
router.get('/notifications/:patientId', async (req, res) => {
  try {
    const { patientId } = req.params;
    const { limit = 20 } = req.query;

    console.log(`GET /api/mobile/notifications/${patientId} - Fetching notifications`);

    const notifications = global.db.notifications?.filter(n => n.patientId === patientId) || [];
    const recentNotifications = notifications
      .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
      .slice(0, parseInt(limit));

    res.json({
      patientId,
      total: recentNotifications.length,
      unread: recentNotifications.filter(n => !n.read).length,
      notifications: recentNotifications.map(n => ({
        id: n._id,
        type: n.type,
        title: n.title,
        message: n.message,
        data: n.data,
        read: n.read,
        createdAt: n.createdAt
      }))
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Mark notification as read
router.put('/notification/read/:notificationId', async (req, res) => {
  try {
    const { notificationId } = req.params;

    const notification = global.db.notifications?.find(n => n._id === notificationId);
    if (!notification) {
      return res.status(404).json({ message: 'Notification not found' });
    }

    notification.read = true;
    notification.readAt = new Date();

    console.log(`PUT /api/mobile/notification/read/${notificationId} - Notification marked as read`);
    res.json({ message: 'Notification marked as read' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Offline sync endpoint
router.post('/sync', async (req, res) => {
  try {
    const { patientId, lastSyncTimestamp, pendingData } = req.body;

    console.log(`POST /api/mobile/sync - Syncing data for patient ${patientId}`);

    const lastSync = new Date(lastSyncTimestamp || 0);
    const syncResult = {
      appointments: [],
      telemedicine: [],
      prescriptions: [],
      invoices: [],
      notifications: [],
      healthLogs: []
    };

    // Get updated appointments
    syncResult.appointments = global.db.appointments?.filter(
      apt => apt.patient === patientId && new Date(apt.createdAt) > lastSync
    ) || [];

    // Get updated telemedicine appointments
    syncResult.telemedicine = global.db.telemedicineAppointments?.filter(
      apt => apt.patientId === patientId && new Date(apt.createdAt) > lastSync
    ) || [];

    // Get updated prescriptions
    syncResult.prescriptions = global.db.prescriptions?.filter(
      pres => pres.patientId === patientId && new Date(pres.prescribedDate) > lastSync
    ) || [];

    // Get updated invoices
    syncResult.invoices = global.db.invoices?.filter(
      inv => inv.patientId === patientId && new Date(inv.createdAt) > lastSync
    ) || [];

    // Get new notifications
    syncResult.notifications = global.db.notifications?.filter(
      n => n.patientId === patientId && new Date(n.createdAt) > lastSync
    ) || [];

    // Get new health logs
    syncResult.healthLogs = global.db.healthLogs?.filter(
      log => log.patientId === patientId && new Date(log.timestamp) > lastSync
    ) || [];

    // Process any pending data from mobile
    if (pendingData) {
      await processPendingData(patientId, pendingData);
    }

    res.json({
      success: true,
      lastSyncTimestamp: new Date().toISOString(),
      data: syncResult
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Emergency SOS from mobile
router.post('/emergency/sos', async (req, res) => {
  try {
    const { patientId, location, emergencyType, description } = req.body;

    if (!patientId) {
      return res.status(400).json({ message: 'Patient ID is required' });
    }

    const patient = global.db.users.find(u => u._id === patientId);
    if (!patient) {
      return res.status(404).json({ message: 'Patient not found' });
    }

    // Create emergency alert
    const alert = {
      _id: global.generateId('alert'),
      patientId,
      patientName: patient.name,
      patientPhone: patient.phone,
      alertType: 'emergency',
      severity: 'critical',
      message: `MOBILE SOS: ${emergencyType} - ${description || 'Emergency assistance needed'}`,
      location: location || 'Mobile GPS location',
      vitals: {},
      status: 'active',
      assignedTo: null,
      responseTime: null,
      resolvedAt: null,
      createdAt: new Date(),
      updatedAt: new Date(),
      source: 'mobile_app'
    };

    // Add to database
    if (!global.db.alerts) global.db.alerts = [];
    global.db.alerts.push(alert);

    // Send push notification to emergency contacts
    const emergencyContacts = global.db.emergencyContacts?.filter(c => c.patientId === patientId) || [];
    for (const contact of emergencyContacts) {
      await sendPushNotification(contact.phone, 'emergency_alert', {
        title: 'EMERGENCY ALERT',
        message: `${patient.name} has triggered an emergency alert: ${emergencyType}`,
        patientName: patient.name,
        location: location,
        contactPhone: patient.phone
      });
    }

    console.log(`POST /api/mobile/emergency/sos - SOS alert created for ${patient.name}`);
    res.json({
      message: 'Emergency alert sent successfully',
      alertId: alert._id,
      emergencyContacts: emergencyContacts.length
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Helper functions
async function findAvailableSlots(doctorId, date) {
  const existingAppointments = global.db.appointments?.filter(
    apt => apt.doctor === doctorId && apt.date === date && apt.status !== 'cancelled'
  ) || [];

  const telemedicineAppointments = global.db.telemedicineAppointments?.filter(
    apt => apt.doctorId === doctorId && apt.date === date && apt.status !== 'cancelled'
  ) || [];

  const allAppointments = [...existingAppointments, ...telemedicineAppointments];

  // Generate time slots (9 AM to 5 PM, 30-minute intervals)
  const timeSlots = [];
  for (let hour = 9; hour < 17; hour++) {
    for (let minute = 0; minute < 60; minute += 30) {
      const time = `${hour.toString().padStart(2, '0')}:${minute.toString().padStart(2, '0')}`;
      const isBooked = allAppointments.some(apt => apt.time === time);
      if (!isBooked) {
        timeSlots.push({ time, available: true });
      }
    }
  }

  return timeSlots;
}

async function sendPushNotification(userId, type, data) {
  const notification = {
    _id: global.generateId('notification'),
    patientId: userId,
    type,
    title: data.title,
    message: data.message,
    data: data,
    read: false,
    createdAt: new Date()
  };

  if (!global.db.notifications) global.db.notifications = [];
  global.db.notifications.push(notification);

  // In a real implementation, this would send to push notification service
  console.log(`Push notification sent to ${userId}: ${data.title}`);
}

function getDefaultUnit(type) {
  const units = {
    blood_pressure: 'mmHg',
    blood_sugar: 'mg/dL',
    weight: 'kg',
    temperature: '°C',
    heart_rate: 'bpm'
  };
  return units[type] || '';
}

function checkHealthAlerts(healthLog) {
  const { type, value } = healthLog;
  let alertTriggered = false;

  switch (type) {
    case 'blood_pressure':
      // Format: "120/80"
      const [systolic, diastolic] = value.split('/').map(Number);
      if (systolic > 180 || diastolic > 120) {
        alertTriggered = true;
      }
      break;
    case 'blood_sugar':
      if (value > 300 || value < 70) {
        alertTriggered = true;
      }
      break;
    case 'heart_rate':
      if (value > 150 || value < 50) {
        alertTriggered = true;
      }
      break;
    case 'temperature':
      if (value > 38.5 || value < 35.5) {
        alertTriggered = true;
      }
      break;
  }

  return alertTriggered;
}

function generateRecentActivity(patientId) {
  const activities = [];

  // Recent appointments
  const recentAppointments = global.db.appointments?.filter(
    apt => apt.patient === patientId
  ).sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt)).slice(0, 3) || [];

  recentAppointments.forEach(apt => {
    activities.push({
      id: apt._id,
      type: 'appointment',
      title: `Appointment with ${apt.doctorName}`,
      description: `${apt.date} at ${apt.time}`,
      timestamp: apt.createdAt
    });
  });

  // Recent prescriptions
  const recentPrescriptions = global.db.prescriptions?.filter(
    p => p.patientId === patientId
  ).sort((a, b) => new Date(b.prescribedDate) - new Date(a.prescribedDate)).slice(0, 2) || [];

  recentPrescriptions.forEach(pres => {
    activities.push({
      id: pres._id,
      type: 'prescription',
      title: 'New Prescription',
      description: `${pres.medications.length} medications prescribed`,
      timestamp: pres.prescribedDate
    });
  });

  return activities.sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp)).slice(0, 5);
}

async function processPendingData(patientId, pendingData) {
  // Process any offline data sent from mobile app
  if (pendingData.healthLogs) {
    if (!global.db.healthLogs) global.db.healthLogs = [];
    pendingData.healthLogs.forEach(log => {
      log.patientId = patientId;
      log._id = global.generateId('healthlog');
      global.db.healthLogs.push(log);
    });
  }

  // Process other pending data types as needed
  console.log(`Processed pending data for patient ${patientId}`);
}

module.exports = router;