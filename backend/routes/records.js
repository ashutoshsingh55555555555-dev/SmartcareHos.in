const express = require('express');
const auth = require('../middleware/auth');
const router = express.Router();

// Get patient's medical records (demo - no auth required)
router.get('/records/:patientId', async (req, res) => {
  try {
    console.log(`GET /api/records/${req.params.patientId} - Fetching medical records`);
    // In a real system, this would be a separate collection
    // For demo, we'll return appointment history as medical records
    const patientAppointments = global.db.appointments.filter(a => a.patient === req.params.patientId);
    const patient = global.db.users.find(u => u._id === req.params.patientId);

    const records = patientAppointments.map(appt => {
      const doctor = global.db.doctors.find(d => d._id === appt.doctor);
      const hospital = global.db.hospitals.find(h => h._id === appt.hospital);
      return {
        appointmentId: appt._id,
        date: appt.date,
        type: appt.type,
        doctor: doctor?.name || 'Unknown',
        hospital: hospital?.name || 'Unknown',
        status: appt.status,
        notes: `Consultation for ${patient?.condition || 'general check-up'}`
      };
    });

    res.json({
      patient: {
        id: patient?._id,
        name: patient?.name,
        age: patient?.age,
        condition: patient?.condition
      },
      totalRecords: records.length,
      medicalRecords: records
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Add prescription (demo - no auth required)
router.post('/prescription', async (req, res) => {
  try {
    const { patientId, doctorId, medications, instructions, followUpDate } = req.body;

    if (!patientId || !doctorId || !medications) {
      return res.status(400).json({ message: 'Patient ID, Doctor ID, and medications are required' });
    }

    const prescription = {
      _id: global.generateId('prescriptions'),
      patientId,
      doctorId,
      medications: Array.isArray(medications) ? medications : [medications],
      instructions: instructions || '',
      followUpDate: followUpDate ? new Date(followUpDate) : null,
      prescribedDate: new Date(),
      status: 'active'
    };

    // Add to database (in real system, this would be a prescriptions collection)
    if (!global.db.prescriptions) global.db.prescriptions = [];
    global.db.prescriptions.push(prescription);

    console.log(`POST /api/records/prescription - Prescription created for patient ${patientId}`);
    res.json({ message: 'Prescription created successfully', prescription });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Get patient's prescriptions (demo - no auth required)
router.get('/prescriptions/:patientId', async (req, res) => {
  try {
    console.log(`GET /api/records/prescriptions/${req.params.patientId} - Fetching prescriptions`);
    const prescriptions = global.db.prescriptions?.filter(p => p.patientId === req.params.patientId) || [];

    const detailedPrescriptions = prescriptions.map(prescription => {
      const doctor = global.db.doctors.find(d => d._id === prescription.doctorId);
      const patient = global.db.users.find(u => u._id === prescription.patientId);
      return {
        ...prescription,
        doctorName: doctor?.name || 'Unknown Doctor',
        patientName: patient?.name || 'Unknown Patient'
      };
    });

    res.json({
      patientId: req.params.patientId,
      totalPrescriptions: detailedPrescriptions.length,
      prescriptions: detailedPrescriptions
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// DEBUG: View all prescriptions
router.get('/debug/prescriptions', (req, res) => {
  res.json({
    total: global.db.prescriptions?.length || 0,
    prescriptions: global.db.prescriptions || []
  });
});

module.exports = router;