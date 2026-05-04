const mongoose = require('mongoose');

const appointmentSchema = new mongoose.Schema(
  {
    patient: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    doctor: { type: mongoose.Schema.Types.ObjectId, ref: 'Doctor', required: true },
    date: { type: Date, required: true },
    duration: { type: Number, default: 30 }, // minutes
    type: {
      type: String,
      enum: ['consultation', 'follow-up', 'intralesional-injection', 'skin-review', 'referral'],
      default: 'consultation',
    },
    status: {
      type: String,
      enum: ['pending', 'confirmed', 'cancelled', 'completed'],
      default: 'pending',
    },
    notes: String,
    referral: { type: mongoose.Schema.Types.ObjectId, ref: 'Referral' },
    subscription: { type: mongoose.Schema.Types.ObjectId, ref: 'Subscription' },
    paymentStatus: { type: String, enum: ['unpaid', 'paid'], default: 'unpaid' },
    googleEventId: String, // Google Calendar event ID
    reminderSent: { type: Boolean, default: false },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Appointment', appointmentSchema);
