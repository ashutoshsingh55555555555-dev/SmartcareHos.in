const express = require('express');
const auth = require('../middleware/auth');
const router = express.Router();

// Create emergency alert
router.post('/alert', async (req, res) => {
  try {
    const { patientId, alertType, severity, message, location, vitals } = req.body;

    if (!patientId || !alertType || !severity) {
      return res.status(400).json({ message: 'Patient ID, alert type, and severity are required' });
    }

    const patient = global.db.users.find(u => u._id === patientId);
    if (!patient) {
      return res.status(404).json({ message: 'Patient not found' });
    }

    const alert = {
      _id: global.generateId('alerts'),
      patientId,
      patientName: patient.name,
      patientPhone: patient.phone,
      alertType, // 'medical', 'emergency', 'followup', 'system'
      severity, // 'low', 'medium', 'high', 'critical'
      message: message || `Emergency alert for ${patient.name}`,
      location: location || 'Unknown',
      vitals: vitals || {},
      status: 'active',
      assignedTo: null,
      responseTime: null,
      resolvedAt: null,
      createdAt: new Date(),
      updatedAt: new Date()
    };

    // Add to database
    if (!global.db.alerts) global.db.alerts = [];
    global.db.alerts.push(alert);

    // Auto-assign to nearest doctor based on patient's last appointment
    const lastAppointment = global.db.appointments
      .filter(a => a.patient === patientId)
      .sort((a, b) => new Date(b.date) - new Date(a.date))[0];

    if (lastAppointment) {
      alert.assignedTo = lastAppointment.doctor;
      alert.assignedDoctorName = global.db.doctors.find(d => d._id === lastAppointment.doctor)?.name;
    }

    console.log(`POST /api/emergency/alert - ${severity.toUpperCase()} alert created for patient ${patientId}: ${alertType}`);
    res.json({ message: 'Emergency alert created successfully', alert });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Get active alerts
router.get('/alerts/active', async (req, res) => {
  try {
    console.log('GET /api/emergency/alerts/active - Fetching active alerts');
    const activeAlerts = global.db.alerts?.filter(alert => alert.status === 'active') || [];

    const alertsWithDetails = activeAlerts.map(alert => ({
      ...alert,
      timeElapsed: Math.floor((Date.now() - new Date(alert.createdAt)) / 1000 / 60), // minutes
      assignedDoctor: global.db.doctors.find(d => d._id === alert.assignedTo)
    }));

    res.json({
      total: alertsWithDetails.length,
      critical: alertsWithDetails.filter(a => a.severity === 'critical').length,
      high: alertsWithDetails.filter(a => a.severity === 'high').length,
      medium: alertsWithDetails.filter(a => a.severity === 'medium').length,
      low: alertsWithDetails.filter(a => a.severity === 'low').length,
      alerts: alertsWithDetails
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Update alert status
router.put('/alert/:alertId', async (req, res) => {
  try {
    const { alertId } = req.params;
    const { status, response, assignedTo } = req.body;

    const alert = global.db.alerts?.find(a => a._id === alertId);
    if (!alert) {
      return res.status(404).json({ message: 'Alert not found' });
    }

    alert.status = status || alert.status;
    alert.updatedAt = new Date();

    if (response) alert.response = response;
    if (assignedTo) {
      alert.assignedTo = assignedTo;
      alert.assignedDoctorName = global.db.doctors.find(d => d._id === assignedTo)?.name;
    }

    if (status === 'resolved') {
      alert.resolvedAt = new Date();
      if (!alert.responseTime) {
        alert.responseTime = Math.floor((Date.now() - new Date(alert.createdAt)) / 1000 / 60); // minutes
      }
    }

    console.log(`PUT /api/emergency/alert/${alertId} - Alert status updated to ${status}`);
    res.json({ message: 'Alert updated successfully', alert });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Get patient's emergency contacts
router.get('/contacts/:patientId', async (req, res) => {
  try {
    console.log(`GET /api/emergency/contacts/${req.params.patientId} - Fetching emergency contacts`);
    const contacts = global.db.emergencyContacts?.filter(c => c.patientId === req.params.patientId) || [];

    res.json({
      patientId: req.params.patientId,
      totalContacts: contacts.length,
      contacts: contacts
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Add emergency contact
router.post('/contact', async (req, res) => {
  try {
    const { patientId, name, relationship, phone, email } = req.body;

    if (!patientId || !name || !phone) {
      return res.status(400).json({ message: 'Patient ID, contact name, and phone are required' });
    }

    const contact = {
      _id: global.generateId('contacts'),
      patientId,
      name,
      relationship: relationship || 'Family',
      phone,
      email: email || '',
      createdAt: new Date()
    };

    // Add to database
    if (!global.db.emergencyContacts) global.db.emergencyContacts = [];
    global.db.emergencyContacts.push(contact);

    console.log(`POST /api/emergency/contact - Emergency contact added for patient ${patientId}`);
    res.json({ message: 'Emergency contact added successfully', contact });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Get alert history
router.get('/alerts/history', async (req, res) => {
  try {
    console.log('GET /api/emergency/alerts/history - Fetching alert history');
    const allAlerts = global.db.alerts || [];

    const summary = {
      total: allAlerts.length,
      resolved: allAlerts.filter(a => a.status === 'resolved').length,
      active: allAlerts.filter(a => a.status === 'active').length,
      averageResponseTime: allAlerts
        .filter(a => a.responseTime)
        .reduce((sum, a) => sum + a.responseTime, 0) /
        Math.max(allAlerts.filter(a => a.responseTime).length, 1),
      alerts: allAlerts.slice(-10) // Last 10 alerts
    };

    res.json(summary);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// DEBUG: View all alerts
router.get('/debug/alerts', (req, res) => {
  res.json({
    total: global.db.alerts?.length || 0,
    contacts: global.db.emergencyContacts?.length || 0,
    alerts: global.db.alerts || [],
    contacts: global.db.emergencyContacts || []
  });
});

module.exports = router;