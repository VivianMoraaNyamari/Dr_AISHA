const mongoose = require('mongoose');

const referralSchema = new mongoose.Schema(
  {
    referringDoctor: { type: mongoose.Schema.Types.ObjectId, ref: 'Doctor', required: true },
    patient: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    referredToHospital: {
      type: String,
      enum: ['Westlands Specialist Hospital', 'Luton Hospital', 'Other'],
      required: true,
    },
    referredToSpecialty: String,
    reason: { type: String, required: true },
    notes: String,
    status: { type: String, enum: ['pending', 'accepted', 'completed'], default: 'pending' },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Referral', referralSchema);
