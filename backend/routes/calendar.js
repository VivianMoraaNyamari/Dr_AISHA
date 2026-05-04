const router = require('express').Router();
const Doctor = require('../models/Doctor');
const { protect, requireRole } = require('../middleware/auth');
const { getAuthUrl, getOAuthClient } = require('../utils/googleCalendar');

// Get Google OAuth URL
router.get('/auth-url', protect, requireRole('doctor'), (req, res) => {
  res.json({ url: getAuthUrl() });
});

// OAuth callback - exchange code for tokens
router.get('/callback', protect, requireRole('doctor'), async (req, res) => {
  try {
    const client = getOAuthClient();
    const { tokens } = await client.getToken(req.query.code);
    await Doctor.findOneAndUpdate({ user: req.user._id }, { googleCalendarToken: tokens });
    res.redirect(`${process.env.CLIENT_URL}/doctor/settings?calendar=connected`);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
