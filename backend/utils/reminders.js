const Appointment = require('../models/Appointment');
const Doctor = require('../models/Doctor');
const User = require('../models/User');
const { reminderEmail } = require('./email');

const sendAppointmentReminders = async () => {
  const tomorrow = new Date();
  tomorrow.setDate(tomorrow.getDate() + 1);
  const start = new Date(tomorrow.setHours(0, 0, 0, 0));
  const end = new Date(tomorrow.setHours(23, 59, 59, 999));

  const appointments = await Appointment.find({
    date: { $gte: start, $lte: end },
    status: 'confirmed',
    reminderSent: false,
  })
    .populate('patient')
    .populate({ path: 'doctor', populate: { path: 'user', select: 'name' } });

  for (const appt of appointments) {
    try {
      await reminderEmail(appt.patient, appt.doctor, appt);
      appt.reminderSent = true;
      await appt.save();
    } catch (err) {
      console.error(`Reminder failed for appointment ${appt._id}:`, err.message);
    }
  }
};

module.exports = { sendAppointmentReminders };
