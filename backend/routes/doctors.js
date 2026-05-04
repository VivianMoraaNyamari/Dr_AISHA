const router = require('express').Router();
const Doctor = require('../models/Doctor');
const { protect, requireRole } = require('../middleware/auth');

// Get all doctors - filter by specialty or hospital
router.get('/', async (req, res) => {
  try {
    const filter = {};
    if (req.query.specialty) filter.specialty = new RegExp(req.query.specialty, 'i');
    if (req.query.hospital) filter.affiliatedHospitals = req.query.hospital;

    const doctors = await Doctor.find(filter).populate('user', 'name email phone');
    res.json(doctors);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Get single doctor with availability
router.get('/:id', async (req, res) => {
  try {
    const doctor = await Doctor.findById(req.params.id).populate('user', 'name email phone');
    if (!doctor) return res.status(404).json({ message: 'Doctor not found' });
    res.json(doctor);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Create/update doctor profile (doctor only)
router.post('/profile', protect, requireRole('doctor', 'admin'), async (req, res) => {
  try {
    const doctor = await Doctor.findOneAndUpdate(
      { user: req.user._id },
      { ...req.body, user: req.user._id },
      { upsert: true, new: true }
    );
    res.json(doctor);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Update availability slots
router.put('/availability', protect, requireRole('doctor'), async (req, res) => {
  try {
    const doctor = await Doctor.findOneAndUpdate(
      { user: req.user._id },
      { availability: req.body.availability },
      { new: true }
    );
    res.json(doctor.availability);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
