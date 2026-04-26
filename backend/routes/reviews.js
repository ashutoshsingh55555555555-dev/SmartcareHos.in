const express = require('express');
const auth = require('../middleware/auth');
const router = express.Router();

router.post('/', auth, async (req, res) => {
  try {
    const { targetType, targetId, rating, comment } = req.body;
    const review = {
      _id: global.generateId('reviews'),
      user: req.user?.id || null,
      targetType,
      targetId,
      rating: Number(rating) || 5,
      comment,
      createdAt: new Date()
    };
    global.db.reviews.push(review);
    res.json({ message: 'Thanks for feedback', review });
  } catch (err) { res.status(500).json({ message: err.message }); }
});

router.get('/list', async (req, res) => {
  // Return reviews with basic user info if available
  const list = global.db.reviews.map(r => {
    const user = global.db.users.find(u => u._id === r.user);
    return {
      ...r,
      user: user ? { name: user.name, email: user.email } : null
    };
  });
  res.json(list);
});

module.exports = router;
