const router = require('express').Router();
const Referral = require('../models/Referral');
const Doctor = require('../models/Doctor');
const { protect, requireRole } = require('../middleware/auth');
const { sendEmail } = require('../utils/email');

router.post('/', protect, requireRole('doctor'), async (req, res) => {
  try {
    const doctor = await Doctor.findOne({ user: req.user._id });
    const referral = await Referral.create({ ...req.body, referringDoctor: doctor._id });

    // Notify patient
    const patient = await require('../models/User').findById(req.body.patient);
    await sendEmail({
      to: patient.email,
      subject: 'You have been referred - Dr. Aisha Clinic',
      html: `<p>Dear ${patient.name}, you have been referred to <strong>${referral.referredToHospital}</strong> for ${referral.reason}.</p>`,
    });

    res.status(201).json(referral);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.get('/my', protect, async (req, res) => {
  try {
    const referrals = await Referral.find({ patient: req.user._id })
      .populate({ path: 'referringDoctor', populate: { path: 'user', select: 'name' } });
    res.json(referrals);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
