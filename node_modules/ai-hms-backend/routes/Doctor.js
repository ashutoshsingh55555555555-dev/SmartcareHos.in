const express = require('express');
const router = express.Router();

// Create doctor (Admin/Hospital only)
router.post('/', async (req, res) => {
  try {
    const doctor = { _id: global.generateId('doctors'), ...req.body };
    global.db.doctors.push(doctor);
    res.status(201).json(doctor);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// List all doctors
router.get('/', async (req, res) => {
  try {
    const doctors = global.db.doctors;
    res.json(doctors);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Get doctor by ID
router.get('/:id', async (req, res) => {
  try {
    const doctor = global.db.doctors.find(d => d._id === req.params.id);
    if (!doctor) {
      return res.status(404).json({ message: "Doctor not found" });
    }
    res.json(doctor);
  } catch (err) {
    res.status(400).json({ error: "Invalid doctor ID" });
  }
});

module.exports = router;
