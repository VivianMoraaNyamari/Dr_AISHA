const router = require('express').Router();
const { Newsletter } = require('../models/Blog');
const { sendEmail } = require('../utils/email');

router.post('/subscribe', async (req, res) => {
  try {
    const { email } = req.body;
    if (!email) return res.status(400).json({ message: 'Email required' });

    await Newsletter.findOneAndUpdate({ email }, { email, active: true }, { upsert: true });

    await sendEmail({
      to: email,
      subject: 'Welcome to Dr. Aisha\'s Newsletter',
      html: `<p>Thank you for subscribing! You'll receive skin health tips and clinic updates.</p>`,
    });

    res.json({ message: 'Subscribed successfully' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.post('/unsubscribe', async (req, res) => {
  try {
    await Newsletter.findOneAndUpdate({ email: req.body.email }, { active: false });
    res.json({ message: 'Unsubscribed' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
