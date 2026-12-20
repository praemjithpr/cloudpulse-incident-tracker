const express = require('express');
const router = express.Router();
const User = require('../models/User');

// @desc    Upsert user on Google or Email sign-in
// @route   POST /api/auth/login
router.post('/login', async (req, res, next) => {
  try {
    const { name, email, picture = '', provider = 'Email & Password' } = req.body;
    if (!email || !name) {
      return res.status(400).json({ success: false, message: 'Name and email are required' });
    }

    const user = await User.findOneAndUpdate(
      { email: email.toLowerCase().trim() },
      { name: name.trim(), picture, provider, lastLoginAt: new Date() },
      { new: true, upsert: true, runValidators: true, setDefaultsOnInsert: true }
    );

    res.status(200).json({ success: true, data: user });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
