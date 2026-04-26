const express = require('express');
const auth = require('../middleware/auth');
const router = express.Router();

// Request blood
router.post('/request', auth, async (req, res) => {
  try {
    const { hospital, bloodGroup, units } = req.body;
    
    if (!bloodGroup || !units || !hospital) {
      return res.status(400).json({ message: 'Blood group, units, and hospital are required' });
    }

    const bloodRequest = {
      _id: global.generateId('bloodRequests'),
      requester: req.user?.id || null,
      hospital,
      bloodGroup,
      units,
      status: 'open',
      createdAt: new Date()
    };

    global.db.bloodRequests.push(bloodRequest);
    res.json({ message: 'Blood request created (demo)', bloodRequest });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Get open blood requests
router.get('/open', async (req, res) => {
  try {
    const openRequests = global.db.bloodRequests.filter(br => br.status === 'open').map(br => {
      const hospital = global.db.hospitals.find(h => h._id === br.hospital);
      const requester = global.db.users.find(u => u._id === br.requester);
      return {
        ...br,
        hospitalName: hospital?.name || 'Unknown Hospital',
        requesterName: requester?.name || 'Anonymous'
      };
    });
    res.json(openRequests);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Get user's blood requests
router.get('/my-requests', auth, async (req, res) => {
  try {
    if (!req.user?.id) {
      return res.status(401).json({ message: 'Login required' });
    }
    const requests = global.db.bloodRequests.filter(br => br.requester === req.user.id);
    res.json(requests);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Get all blood requests (debug)
router.get('/debug/all', (req, res) => {
  res.json({
    total: global.db.bloodRequests.length,
    requests: global.db.bloodRequests
  });
});

module.exports = router;
