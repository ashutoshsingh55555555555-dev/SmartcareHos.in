const express = require('express');
const auth = require('../middleware/auth');
const router = express.Router();

// Get patient dashboard - overview of all patient data
router.get('/dashboard/:patientId', async (req, res) => {
  try {
    const { patientId } = req.params;
    console.log(`GET /api/patient/dashboard/${patientId} - Fetching patient dashboard`);

    const patient = global.db.users.find(u => u._id === patientId);
    if (!patient) {
      return res.status(404).json({ message: 'Patient not found' });
    }

    // Get upcoming appointments (both regular and telemedicine)
    const upcomingAppointments = global.db.appointments?.filter(
      apt => apt.patient === patientId && new Date(apt.date) >= new Date()
    ) || [];

    const upcomingTelemedicine = global.db.telemedicineAppointments?.filter(
      apt => apt.patientId === patientId && apt.status === 'scheduled' && new Date(apt.date) >= new Date()
    ) || [];

    // Get recent medical records
    const medicalRecords = global.db.prescriptions?.filter(p => p.patientId === patientId) || [];

    // Get billing summary
    const invoices = global.db.invoices?.filter(inv => inv.patientId === patientId) || [];
    const billingSummary = {
      totalInvoices: invoices.length,
      totalAmount: invoices.reduce((sum, inv) => sum + inv.totalAmount, 0),
      paidAmount: invoices.filter(inv => inv.status === 'paid').reduce((sum, inv) => sum + inv.totalAmount, 0),
      pendingAmount: invoices.filter(inv => inv.status === 'pending').reduce((sum, inv) => sum + inv.totalAmount, 0)
    };

    // Get active alerts
    const activeAlerts = global.db.alerts?.filter(alert => alert.patientId === patientId && alert.status === 'active') || [];

    const dashboard = {
      patient: {
        id: patient._id,
        name: patient.name,
        email: patient.email,
        phone: patient.phone,
        age: patient.age,
        bloodGroup: patient.bloodGroup,
        medicalHistory: patient.medicalHistory || []
      },
      upcomingAppointments: {
        regular: upcomingAppointments.length,
        telemedicine: upcomingTelemedicine.length,
        total: upcomingAppointments.length + upcomingTelemedicine.length
      },
      medicalRecords: {
        total: medicalRecords.length,
        recent: medicalRecords.slice(-3) // Last 3 prescriptions
      },
      billing: billingSummary,
      alerts: {
        active: activeAlerts.length,
        critical: activeAlerts.filter(a => a.severity === 'critical').length
      },
      telemedicineRecords: global.db.telemedicineRecords?.filter(r => r.patientId === patientId).length || 0
    };

    res.json(dashboard);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Self-service appointment booking
router.post('/appointment/book', async (req, res) => {
  try {
    const { patientId, doctorId, date, time, reason, notes } = req.body;

    if (!patientId || !doctorId || !date || !time) {
      return res.status(400).json({ message: 'Patient ID, doctor ID, date, and time are required' });
    }

    const patient = global.db.users.find(u => u._id === patientId);
    const doctor = global.db.doctors.find(d => d._id === doctorId);

    if (!patient) {
      return res.status(404).json({ message: 'Patient not found' });
    }
    if (!doctor) {
      return res.status(404).json({ message: 'Doctor not found' });
    }

    // Check if slot is available
    const existingAppointment = global.db.appointments?.find(
      apt => apt.doctor === doctorId && apt.date === date && apt.time === time
    );

    if (existingAppointment) {
      return res.status(409).json({ message: 'Time slot is not available' });
    }

    const appointment = {
      _id: global.generateId('appointment'),
      patient: patientId,
      patientName: patient.name,
      doctor: doctorId,
      doctorName: doctor.name,
      specialization: doctor.specialization,
      date,
      time,
      reason: reason || 'General consultation',
      notes: notes || '',
      status: 'confirmed', // confirmed, completed, cancelled
      fee: doctor.fee,
      createdAt: new Date(),
      bookedBy: 'patient' // indicates self-booking
    };

    // Add to database
    if (!global.db.appointments) global.db.appointments = [];
    global.db.appointments.push(appointment);

    console.log(`POST /api/patient/appointment/book - Self-booked appointment for ${patient.name} with ${doctor.name}`);
    res.json({ message: 'Appointment booked successfully', appointment });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Get available appointment slots for a doctor
router.get('/doctors/:doctorId/availability/:date', async (req, res) => {
  try {
    const { doctorId, date } = req.params;
    console.log(`GET /api/patient/doctors/${doctorId}/availability/${date} - Checking doctor availability`);

    const doctor = global.db.doctors.find(d => d._id === doctorId);
    if (!doctor) {
      return res.status(404).json({ message: 'Doctor not found' });
    }

    // Get existing appointments for this date
    const existingAppointments = global.db.appointments?.filter(
      apt => apt.doctor === doctorId && apt.date === date
    ) || [];

    // Generate time slots (9 AM to 5 PM, 30-minute intervals)
    const timeSlots = [];
    for (let hour = 9; hour < 17; hour++) {
      for (let minute = 0; minute < 60; minute += 30) {
        const time = `${hour.toString().padStart(2, '0')}:${minute.toString().padStart(2, '0')}`;
        const isBooked = existingAppointments.some(apt => apt.time === time);
        timeSlots.push({
          time,
          available: !isBooked,
          booked: isBooked
        });
      }
    }

    res.json({
      doctor: {
        id: doctor._id,
        name: doctor.name,
        specialization: doctor.specialization,
        fee: doctor.fee
      },
      date,
      timeSlots
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Get patient's medical records
router.get('/records/:patientId', async (req, res) => {
  try {
    console.log(`GET /api/patient/records/${req.params.patientId} - Fetching patient medical records`);
    const prescriptions = global.db.prescriptions?.filter(p => p.patientId === req.params.patientId) || [];
    const telemedicineRecords = global.db.telemedicineRecords?.filter(r => r.patientId === req.params.patientId) || [];

    const medicalRecords = {
      prescriptions: prescriptions.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt)),
      telemedicineConsultations: telemedicineRecords.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt)),
      totalRecords: prescriptions.length + telemedicineRecords.length
    };

    res.json(medicalRecords);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Get patient's billing history
router.get('/billing/:patientId', async (req, res) => {
  try {
    console.log(`GET /api/patient/billing/${req.params.patientId} - Fetching patient billing history`);
    const invoices = global.db.invoices?.filter(inv => inv.patientId === req.params.patientId) || [];

    const billingHistory = {
      totalInvoices: invoices.length,
      totalAmount: invoices.reduce((sum, inv) => sum + inv.totalAmount, 0),
      paidAmount: invoices.filter(inv => inv.status === 'paid').reduce((sum, inv) => sum + inv.totalAmount, 0),
      pendingAmount: invoices.filter(inv => inv.status === 'pending').reduce((sum, inv) => sum + inv.totalAmount, 0),
      invoices: invoices.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
    };

    res.json(billingHistory);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Get patient's appointments (both regular and telemedicine)
router.get('/appointments/:patientId', async (req, res) => {
  try {
    console.log(`GET /api/patient/appointments/${req.params.patientId} - Fetching patient appointments`);
    const regularAppointments = global.db.appointments?.filter(apt => apt.patient === req.params.patientId) || [];
    const telemedicineAppointments = global.db.telemedicineAppointments?.filter(apt => apt.patientId === req.params.patientId) || [];

    const allAppointments = {
      regular: regularAppointments.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt)),
      telemedicine: telemedicineAppointments.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt)),
      upcoming: {
        regular: regularAppointments.filter(a => a.status === 'confirmed' && new Date(a.date) >= new Date()).length,
        telemedicine: telemedicineAppointments.filter(a => a.status === 'scheduled' && new Date(a.date) >= new Date()).length
      }
    };

    res.json(allAppointments);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Update patient profile
router.put('/profile/:patientId', async (req, res) => {
  try {
    const { patientId } = req.params;
    const { name, email, phone, address, emergencyContact, medicalHistory } = req.body;

    const patient = global.db.users.find(u => u._id === patientId);
    if (!patient) {
      return res.status(404).json({ message: 'Patient not found' });
    }

    // Update patient information
    if (name) patient.name = name;
    if (email) patient.email = email;
    if (phone) patient.phone = phone;
    if (address) patient.address = address;
    if (emergencyContact) patient.emergencyContact = emergencyContact;
    if (medicalHistory) patient.medicalHistory = medicalHistory;
    patient.updatedAt = new Date();

    console.log(`PUT /api/patient/profile/${patientId} - Patient profile updated`);
    res.json({ message: 'Profile updated successfully', patient });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Cancel appointment
router.put('/appointment/cancel/:appointmentId', async (req, res) => {
  try {
    const { appointmentId } = req.params;
    const { reason } = req.body;

    // Check regular appointments first
    let appointment = global.db.appointments?.find(apt => apt._id === appointmentId);
    let appointmentType = 'regular';

    if (!appointment) {
      // Check telemedicine appointments
      appointment = global.db.telemedicineAppointments?.find(apt => apt._id === appointmentId);
      appointmentType = 'telemedicine';
    }

    if (!appointment) {
      return res.status(404).json({ message: 'Appointment not found' });
    }

    // Check if appointment is in the future (can only cancel future appointments)
    const appointmentDateTime = new Date(`${appointment.date}T${appointment.time || '00:00'}`);
    if (appointmentDateTime <= new Date()) {
      return res.status(400).json({ message: 'Cannot cancel past appointments' });
    }

    appointment.status = appointmentType === 'regular' ? 'cancelled' : 'cancelled';
    appointment.cancelledAt = new Date();
    appointment.cancelReason = reason || 'Cancelled by patient';

    console.log(`PUT /api/patient/appointment/cancel/${appointmentId} - ${appointmentType} appointment cancelled`);
    res.json({ message: 'Appointment cancelled successfully', appointment });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Get list of available doctors for booking
router.get('/doctors', async (req, res) => {
  try {
    console.log('GET /api/patient/doctors - Fetching available doctors');
    const doctors = global.db.doctors?.map(doctor => ({
      id: doctor._id,
      name: doctor.name,
      specialization: doctor.specialization,
      fee: doctor.fee,
      hospital: doctor.hospital,
      experience: doctor.experience || '10+ years',
      rating: doctor.rating || 4.5,
      available: true // In demo mode, all doctors are available
    })) || [];

    res.json({
      total: doctors.length,
      doctors: doctors
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// DEBUG: View patient portal data
router.get('/debug/:patientId', (req, res) => {
  const patientId = req.params.patientId;
  res.json({
    patient: global.db.users.find(u => u._id === patientId),
    appointments: global.db.appointments?.filter(a => a.patient === patientId) || [],
    telemedicine: global.db.telemedicineAppointments?.filter(a => a.patientId === patientId) || [],
    prescriptions: global.db.prescriptions?.filter(p => p.patientId === patientId) || [],
    invoices: global.db.invoices?.filter(i => i.patientId === patientId) || []
  });
});

module.exports = router;