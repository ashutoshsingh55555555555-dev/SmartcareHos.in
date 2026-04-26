const express = require('express');
const auth = require('../middleware/auth');
const router = express.Router();

// Schedule telemedicine appointment
router.post('/appointment', async (req, res) => {
  try {
    const { patientId, doctorId, date, time, duration, consultationType, symptoms, notes } = req.body;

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

    // Check if doctor is available at this time
    const existingAppointment = global.db.telemedicineAppointments?.find(
      apt => apt.doctorId === doctorId && apt.date === date && apt.time === time && apt.status !== 'cancelled'
    );

    if (existingAppointment) {
      return res.status(409).json({ message: 'Doctor is not available at this time' });
    }

    const appointment = {
      _id: global.generateId('telemedicine'),
      patientId,
      patientName: patient.name,
      patientPhone: patient.phone,
      doctorId,
      doctorName: doctor.name,
      doctorSpecialization: doctor.specialization,
      date,
      time,
      duration: duration || 30, // minutes
      consultationType: consultationType || 'general', // 'general', 'followup', 'emergency'
      symptoms: symptoms || '',
      notes: notes || '',
      status: 'scheduled', // 'scheduled', 'in-progress', 'completed', 'cancelled'
      meetingLink: `https://meet.smartcare.in/${global.generateId('meeting')}`,
      meetingId: global.generateId('meeting'),
      createdAt: new Date(),
      updatedAt: new Date()
    };

    // Add to database
    if (!global.db.telemedicineAppointments) global.db.telemedicineAppointments = [];
    global.db.telemedicineAppointments.push(appointment);

    console.log(`POST /api/telemedicine/appointment - Telemedicine appointment scheduled for ${patient.name} with ${doctor.name}`);
    res.json({ message: 'Telemedicine appointment scheduled successfully', appointment });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Get telemedicine appointments for a patient
router.get('/appointments/patient/:patientId', async (req, res) => {
  try {
    console.log(`GET /api/telemedicine/appointments/patient/${req.params.patientId} - Fetching telemedicine appointments`);
    const appointments = global.db.telemedicineAppointments?.filter(apt => apt.patientId === req.params.patientId) || [];

    const appointmentsWithDetails = appointments.map(apt => ({
      ...apt,
      timeUntilAppointment: apt.status === 'scheduled' ?
        Math.floor((new Date(`${apt.date}T${apt.time}`) - new Date()) / 1000 / 60) : null // minutes
    }));

    res.json({
      patientId: req.params.patientId,
      total: appointmentsWithDetails.length,
      scheduled: appointmentsWithDetails.filter(a => a.status === 'scheduled').length,
      completed: appointmentsWithDetails.filter(a => a.status === 'completed').length,
      appointments: appointmentsWithDetails
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Get telemedicine appointments for a doctor
router.get('/appointments/doctor/:doctorId', async (req, res) => {
  try {
    console.log(`GET /api/telemedicine/appointments/doctor/${req.params.doctorId} - Fetching doctor's telemedicine appointments`);
    const appointments = global.db.telemedicineAppointments?.filter(apt => apt.doctorId === req.params.doctorId) || [];

    res.json({
      doctorId: req.params.doctorId,
      total: appointments.length,
      today: appointments.filter(a => a.date === new Date().toISOString().split('T')[0]).length,
      upcoming: appointments.filter(a => a.status === 'scheduled').length,
      appointments: appointments
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Update appointment status
router.put('/appointment/:appointmentId', async (req, res) => {
  try {
    const { appointmentId } = req.params;
    const { status, notes, prescription, diagnosis } = req.body;

    const appointment = global.db.telemedicineAppointments?.find(apt => apt._id === appointmentId);
    if (!appointment) {
      return res.status(404).json({ message: 'Telemedicine appointment not found' });
    }

    appointment.status = status || appointment.status;
    appointment.updatedAt = new Date();

    if (notes) appointment.notes = notes;
    if (prescription) appointment.prescription = prescription;
    if (diagnosis) appointment.diagnosis = diagnosis;

    // If completed, create a telemedicine record
    if (status === 'completed' && !appointment.completedAt) {
      appointment.completedAt = new Date();

      // Add to telemedicine records
      if (!global.db.telemedicineRecords) global.db.telemedicineRecords = [];
      global.db.telemedicineRecords.push({
        _id: global.generateId('record'),
        appointmentId,
        patientId: appointment.patientId,
        patientName: appointment.patientName,
        doctorId: appointment.doctorId,
        doctorName: appointment.doctorName,
        date: appointment.date,
        time: appointment.time,
        duration: appointment.duration,
        consultationType: appointment.consultationType,
        symptoms: appointment.symptoms,
        diagnosis: diagnosis || '',
        prescription: prescription || '',
        notes: notes || '',
        meetingId: appointment.meetingId,
        createdAt: new Date()
      });
    }

    console.log(`PUT /api/telemedicine/appointment/${appointmentId} - Appointment status updated to ${status}`);
    res.json({ message: 'Appointment updated successfully', appointment });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Get telemedicine records for a patient
router.get('/records/:patientId', async (req, res) => {
  try {
    console.log(`GET /api/telemedicine/records/${req.params.patientId} - Fetching telemedicine records`);
    const records = global.db.telemedicineRecords?.filter(r => r.patientId === req.params.patientId) || [];

    res.json({
      patientId: req.params.patientId,
      total: records.length,
      records: records.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Get available time slots for a doctor on a specific date
router.get('/availability/:doctorId/:date', async (req, res) => {
  try {
    const { doctorId, date } = req.params;
    console.log(`GET /api/telemedicine/availability/${doctorId}/${date} - Checking doctor availability`);

    const doctor = global.db.doctors.find(d => d._id === doctorId);
    if (!doctor) {
      return res.status(404).json({ message: 'Doctor not found' });
    }

    // Get existing appointments for this date
    const existingAppointments = global.db.telemedicineAppointments?.filter(
      apt => apt.doctorId === doctorId && apt.date === date && apt.status !== 'cancelled'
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
      doctorId,
      doctorName: doctor.name,
      date,
      timeSlots
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// DEBUG: View all telemedicine data
router.get('/debug', (req, res) => {
  res.json({
    appointments: global.db.telemedicineAppointments?.length || 0,
    records: global.db.telemedicineRecords?.length || 0,
    appointmentsData: global.db.telemedicineAppointments || [],
    recordsData: global.db.telemedicineRecords || []
  });
});

module.exports = router;