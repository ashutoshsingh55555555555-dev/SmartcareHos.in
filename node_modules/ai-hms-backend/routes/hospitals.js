const express = require('express');
const auth = require('../middleware/auth');
const router = express.Router();

// Get all hospitals
router.get('/', async (req, res) => {
  try {
    console.log('GET /api/hospitals - Fetching all hospitals');
    res.json(global.db.hospitals);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Get hospital by ID
router.get('/:id', async (req, res) => {
  try {
    const hospital = global.db.hospitals.find(h => h._id === req.params.id);
    if (!hospital) return res.status(404).json({ message: 'Hospital not found' });
    res.json(hospital);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Create hospital (admin only)
router.post('/', auth, async (req, res) => {
  try {
    const { name, address, phone, approved } = req.body;
    
    if (!name) {
      return res.status(400).json({ message: 'Hospital name is required' });
    }

    const hospital = {
      _id: global.generateId('hospitals'),
      name,
      address,
      phone,
      approved: approved || false,
      createdAt: new Date()
    };

    global.db.hospitals.push(hospital);
    res.json({ message: 'Hospital created', hospital });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
