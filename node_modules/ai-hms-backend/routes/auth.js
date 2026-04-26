const express = require('express');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const router = express.Router();

// Get all users (for admin/debugging)
router.get('/', async (req, res) => {
  try {
    console.log('GET /api/auth - Fetching all users');
    // Return users without password hashes for security
    const users = global.db.users.map(user => ({
      _id: user._id,
      name: user.name,
      email: user.email,
      role: user.role,
      phone: user.phone,
      age: user.age,
      condition: user.condition,
      createdAt: user.createdAt
    }));
    res.json(users);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Register
router.post('/register', async (req, res) => {
  try {
    const { name, email, password, role, phone } = req.body;
    if (!email || !password) return res.status(400).json({ message: 'Email and password required' });
    
    // Check if user already exists in memory
    const existing = global.db.users.find(u => u.email === email);
    if (existing) return res.status(400).json({ message: 'Email already used' });
    
    const salt = await bcrypt.genSalt(10);
    const passwordHash = await bcrypt.hash(password, salt);
    const user = {
      _id: global.generateId('users'),
      name,
      email,
      passwordHash,
      role: role || 'patient',
      phone,
      createdAt: new Date()
    };
    global.db.users.push(user);
    res.json({ message: 'User registered' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Login
router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    const user = global.db.users.find(u => u.email === email);
    if (!user) return res.status(400).json({ message: 'Invalid credentials' });
    
    const ok = await bcrypt.compare(password, user.passwordHash);
    if (!ok) return res.status(400).json({ message: 'Invalid credentials' });
    
    const token = jwt.sign({ id: user._id, role: user.role }, process.env.JWT_SECRET, { expiresIn: '7d' });
    res.json({ token, user: { id: user._id, name: user.name, email: user.email, role: user.role } });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
