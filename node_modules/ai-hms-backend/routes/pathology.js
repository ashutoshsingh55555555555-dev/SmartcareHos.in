const express = require('express');
const auth = require('../middleware/auth');
const router = express.Router();

// Get all available lab tests
router.get('/tests', async (req, res) => {
  try {
    const tests = global.db.labTests.map(test => {
      const lab = global.db.labs.find(l => l._id === test.lab);
      return { ...test, labName: lab?.name || 'Unknown Lab' };
    });
    res.json(tests);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Get specific test details
router.get('/test/:id', async (req, res) => {
  try {
    const test = global.db.labTests.find(t => t._id === req.params.id);
    if (!test) return res.status(404).json({ message: 'Test not found' });
    const lab = global.db.labs.find(l => l._id === test.lab);
    res.json({ ...test, labDetails: lab });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Book a lab test
router.post('/book', auth, async (req, res) => {
  try {
    const { testId, date, slot, homeCollection } = req.body;
    
    if (!testId || !date || !slot) {
      return res.status(400).json({ message: 'Test ID, date, and slot are required' });
    }

    const test = global.db.labTests.find(t => t._id === testId);
    if (!test) return res.status(404).json({ message: 'Test not found' });

    const booking = {
      _id: global.generateId('testBookings'),
      userId: req.user?.id || null,
      testId,
      testName: test.name,
      lab: test.lab,
      labName: global.db.labs.find(l => l._id === test.lab)?.name || 'Unknown Lab',
      price: test.price,
      date,
      slot,
      homeCollection: homeCollection || false,
      status: 'pending',
      reportStatus: 'pending',
      createdAt: new Date()
    };

    global.db.testBookings.push(booking);
    res.json({ message: 'Lab test booked successfully (demo)', booking });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Get user's test bookings
router.get('/my-bookings', auth, async (req, res) => {
  try {
    if (!req.user?.id) {
      return res.status(401).json({ message: 'Login required to view bookings' });
    }
    const bookings = global.db.testBookings.filter(b => b.userId === req.user.id);
    res.json(bookings);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Get all test bookings (debug)
router.get('/debug/all', (req, res) => {
  res.json({
    total: global.db.testBookings.length,
    bookings: global.db.testBookings
  });
});

module.exports = router;
