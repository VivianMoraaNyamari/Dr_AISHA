const router = require('express').Router();
const Appointment = require('../models/Appointment');
const Doctor = require('../models/Doctor');
const { protect, requireRole } = require('../middleware/auth');
const { confirmationEmail } = require('../utils/email');
const { addToGoogleCalendar } = require('../utils/googleCalendar');

// Get available slots for a doctor on a given date
router.get('/slots/:doctorId', async (req, res) => {
  try {
    const { date } = req.query;
    const doctor = await Doctor.findById(req.params.doctorId);
    if (!doctor) return res.status(404).json({ message: 'Doctor not found' });

    const dayName = new Date(date).toLocaleDateString('en-US', { weekday: 'short' });
    const dayAvail = doctor.availability.find((a) => a.day === dayName);
    if (!dayAvail) return res.json([]);

    // Build slots
    const slots = [];
    const [startH, startM] = dayAvail.startTime.split(':').map(Number);
    const [endH, endM] = dayAvail.endTime.split(':').map(Number);
    let current = startH * 60 + startM;
    const end = endH * 60 + endM;

    while (current + dayAvail.slotDuration <= end) {
      const h = String(Math.floor(current / 60)).padStart(2, '0');
      const m = String(current % 60).padStart(2, '0');
      slots.push(`${h}:${m}`);
      current += dayAvail.slotDuration;
    }

    // Remove already booked slots
    const booked = await Appointment.find({
      doctor: req.params.doctorId,
      date: {
        $gte: new Date(`${date}T00:00:00`),
        $lte: new Date(`${date}T23:59:59`),
      },
      status: { $ne: 'cancelled' },
    });

    const bookedTimes = booked.map((a) =>
      new Date(a.date).toTimeString().slice(0, 5)
    );

    res.json(slots.filter((s) => !bookedTimes.includes(s)));
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Book appointment
router.post('/', protect, async (req, res) => {
  try {
    const doctor = await Doctor.findById(req.body.doctor).populate('user', 'name email');
    if (!doctor) return res.status(404).json({ message: 'Doctor not found' });

    const appointment = await Appointment.create({
      ...req.body,
      patient: req.user._id,
      status: 'confirmed',
    });

    // Send confirmation email
    await confirmationEmail(req.user, doctor, appointment);

    // Sync to Google Calendar if doctor has token
    if (doctor.googleCalendarToken) {
      const eventId = await addToGoogleCalendar(doctor, req.user, appointment);
      if (eventId) {
        appointment.googleEventId = eventId;
        await appointment.save();
      }
    }

    res.status(201).json(appointment);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Get patient's appointments
router.get('/my', protect, async (req, res) => {
  try {
    const appointments = await Appointment.find({ patient: req.user._id })
      .populate({ path: 'doctor', populate: { path: 'user', select: 'name' } })
      .sort({ date: 1 });
    res.json(appointments);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Get doctor's appointments
router.get('/doctor', protect, requireRole('doctor'), async (req, res) => {
  try {
    const doctor = await Doctor.findOne({ user: req.user._id });
    const appointments = await Appointment.find({ doctor: doctor._id })
      .populate('patient', 'name email phone')
      .sort({ date: 1 });
    res.json(appointments);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Cancel appointment
router.patch('/:id/cancel', protect, async (req, res) => {
  try {
    const appt = await Appointment.findOneAndUpdate(
      { _id: req.params.id, patient: req.user._id },
      { status: 'cancelled' },
      { new: true }
    );
    if (!appt) return res.status(404).json({ message: 'Appointment not found' });
    res.json(appt);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
