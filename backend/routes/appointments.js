const express = require('express');
const auth = require('../middleware/auth');
const router = express.Router();

router.post('/book', async (req, res) => {
  try {
    const { patient, doctor, hospital, date, timeSlot, type, fee } = req.body;
    const appt = {
      _id: global.generateId('appointments'),
      patient: patient || '1', // Default to patient 1 for demo
      doctor,
      hospital,
      date: new Date(date),
      timeSlot,
      type: type || 'regular',
      fee,
      status: 'confirmed',
      createdAt: new Date()
    };
    global.db.appointments.push(appt);
    console.log(`POST /api/appointments/book - Appointment booked for patient ${patient} with doctor ${doctor}`);
    res.json({ message: 'Appointment booked successfully!', appointment: appt });
  } catch (err) { res.status(500).json({ message: err.message }); }
});

router.get('/my', auth, async (req, res) => {
  const appts = global.db.appointments.filter(a => a.patient === req.user.id);
  res.json(appts);
});

// Doctor's appointments (protected)
router.get('/doctor/:id', auth, async (req, res) => {
  const appts = global.db.appointments.filter(a => a.doctor === req.params.id);
  res.json(appts);
});

// DEBUG: View all appointments (in-memory database)
router.get('/debug/all', (req, res) => {
  res.json({
    total: global.db.appointments.length,
    appointments: global.db.appointments
  });
});

module.exports = router;
