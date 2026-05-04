const router = require('express').Router();
const { Package, Subscription } = require('../models/Subscription');
const User = require('../models/User');
const { protect, requireRole } = require('../middleware/auth');

// Seed packages (run once - admin only)
router.post('/seed-packages', protect, requireRole('admin'), async (req, res) => {
  try {
    await Package.deleteMany({});
    const packages = await Package.insertMany([
      {
        name: 'Q&A Skin Review Package',
        description: 'Monthly Q&A and skin review - 5 visits',
        type: 'qa-skin-review',
        visits: 5,
        price: 8000,
        currency: 'KES',
        validityDays: 30,
      },
      {
        name: 'Intralesional Injection Package',
        description: 'Keloid treatment - 5 monthly injections',
        type: 'intralesional-injection',
        sessions: 5,
        price: 7000,
        currency: 'KES',
        validityDays: 150,
      },
      {
        name: 'Monthly Subscription',
        description: 'Full monthly access',
        type: 'monthly',
        price: 2000,
        currency: 'KES',
        validityDays: 30,
      },
    ]);
    res.json(packages);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Get all packages
router.get('/packages', async (req, res) => {
  try {
    res.json(await Package.find());
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Subscribe to a package
router.post('/', protect, async (req, res) => {
  try {
    const pkg = await Package.findById(req.body.packageId);
    if (!pkg) return res.status(404).json({ message: 'Package not found' });

    const endDate = new Date();
    endDate.setDate(endDate.getDate() + pkg.validityDays);

    const subscription = await Subscription.create({
      patient: req.user._id,
      package: pkg._id,
      endDate,
      paymentRef: req.body.paymentRef,
    });

    await User.findByIdAndUpdate(req.user._id, { activeSubscription: subscription._id });
    res.status(201).json(subscription);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Get my subscription
router.get('/my', protect, async (req, res) => {
  try {
    const sub = await Subscription.findOne({ patient: req.user._id, status: 'active' }).populate('package');
    res.json(sub);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
