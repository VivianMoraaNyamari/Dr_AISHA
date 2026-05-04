const mongoose = require('mongoose');

// Predefined packages seeded separately
const packageSchema = new mongoose.Schema({
  name: { type: String, required: true },
  description: String,
  type: {
    type: String,
    enum: ['qa-skin-review', 'intralesional-injection', 'monthly'],
    required: true,
  },
  visits: Number,       // e.g. 5 for Q&A package
  sessions: Number,     // e.g. 5 for injection package
  price: Number,        // in KES e.g. 8000
  currency: { type: String, default: 'KES' },
  validityDays: Number, // e.g. 30 for monthly
});

const subscriptionSchema = new mongoose.Schema(
  {
    patient: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    package: { type: mongoose.Schema.Types.ObjectId, ref: 'Package', required: true },
    startDate: { type: Date, default: Date.now },
    endDate: Date,
    visitsUsed: { type: Number, default: 0 },
    sessionsUsed: { type: Number, default: 0 },
    status: { type: String, enum: ['active', 'expired', 'cancelled'], default: 'active' },
    paymentRef: String,
  },
  { timestamps: true }
);

const Package = mongoose.model('Package', packageSchema);
const Subscription = mongoose.model('Subscription', subscriptionSchema);

module.exports = { Package, Subscription };
