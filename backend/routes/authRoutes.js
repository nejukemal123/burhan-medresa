const express = require('express');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const User = require('../models/User');
const { auth, allowRoles } = require('../middleware/auth');

const router = express.Router();

const signToken = (user) =>
  jwt.sign(
    { id: user._id, role: user.role },
    process.env.JWT_SECRET,
    { expiresIn: process.env.JWT_EXPIRES_IN || '30d' }
  );

const publicUser = (user) => ({
  id: user._id,
  fullName: user.fullName,
  phone: user.phone,
  role: user.role,
  assignedHalaqah: user.assignedHalaqah,
  createdAt: user.createdAt,
});

router.post('/login', async (req, res) => {
  try {
    const { phone, password } = req.body;
    if (!phone || !password) {
      return res.status(400).json({ message: 'Phone and password are required' });
    }
    const user = await User.findOne({ phone: String(phone).trim() });
    if (!user) {
      return res.status(401).json({ message: 'Invalid phone or password' });
    }
    const ok = await bcrypt.compare(password, user.password);
    if (!ok) {
      return res.status(401).json({ message: 'Invalid phone or password' });
    }
    res.json({ token: signToken(user), user: publicUser(user) });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.post('/register-ustaz', auth, allowRoles('owner', 'admin'), async (req, res) => {
  try {
    const { fullName, phone, password, assignedHalaqah, role } = req.body;
    if (!fullName || !phone || !password) {
      return res.status(400).json({ message: 'fullName, phone and password are required' });
    }
    const exists = await User.findOne({ phone: String(phone).trim() });
    if (exists) {
      return res.status(409).json({ message: 'Phone number already registered' });
    }
    const hashed = await bcrypt.hash(password, 10);
    const nextRole = role === 'admin' && req.user.role === 'owner' ? 'admin' : 'ustaz';
    const user = await User.create({
      fullName,
      phone: String(phone).trim(),
      password: hashed,
      role: nextRole,
      assignedHalaqah: assignedHalaqah || '',
    });
    res.status(201).json(publicUser(user));
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.get('/ustazs', auth, async (req, res) => {
  try {
    const users = await User.find({ role: { $in: ['ustaz', 'admin', 'owner'] } })
      .select('-password')
      .sort({ createdAt: 1 });
    res.json(users.map(publicUser));
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.get('/me', auth, async (req, res) => {
  res.json(publicUser(req.user));
});

module.exports = router;
