const mongoose = require('mongoose');

const availabilitySlotSchema = new mongoose.Schema({
  day: { type: String, enum: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'] },
  startTime: String, // "09:00"
  endTime: String,   // "17:00"
  slotDuration: { type: Number, default: 30 }, // minutes
});

const doctorSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    specialty: { type: String, required: true }, // e.g. "Dermatology"
    qualifications: [String],
    bio: String,
    profileImage: String,
    affiliatedHospitals: [
      {
        type: String,
        enum: ['Westlands Specialist Hospital', 'Luton Hospital', 'Other'],
      },
    ],
    consultationFee: { type: Number, required: true },
    availability: [availabilitySlotSchema],
    googleCalendarToken: Object, // stores OAuth tokens
    rating: { type: Number, default: 0 },
    reviewCount: { type: Number, default: 0 },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Doctor', doctorSchema);
