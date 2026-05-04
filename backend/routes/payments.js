const router = require('express').Router();
const axios = require('axios');
const { protect } = require('../middleware/auth');
const Appointment = require('../models/Appointment');
const { Subscription } = require('../models/Subscription');

// ─── M-PESA STK Push ────────────────────────────────────────────────────────
const getMpesaToken = async () => {
  const auth = Buffer.from(
    `${process.env.MPESA_CONSUMER_KEY}:${process.env.MPESA_CONSUMER_SECRET}`
  ).toString('base64');
  const { data } = await axios.get(
    'https://sandbox.safaricom.co.ke/oauth/v1/generate?grant_type=client_credentials',
    { headers: { Authorization: `Basic ${auth}` } }
  );
  return data.access_token;
};

router.post('/mpesa/stk', protect, async (req, res) => {
  try {
    const { phone, amount, appointmentId } = req.body;
    const token = await getMpesaToken();
    const timestamp = new Date()
      .toISOString()
      .replace(/[-T:.Z]/g, '')
      .slice(0, 14);
    const password = Buffer.from(
      `${process.env.MPESA_SHORTCODE}${process.env.MPESA_PASSKEY}${timestamp}`
    ).toString('base64');

    const { data } = await axios.post(
      'https://sandbox.safaricom.co.ke/mpesa/stkpush/v1/processrequest',
      {
        BusinessShortCode: process.env.MPESA_SHORTCODE,
        Password: password,
        Timestamp: timestamp,
        TransactionType: 'CustomerPayBillOnline',
        Amount: amount,
        PartyA: phone,
        PartyB: process.env.MPESA_SHORTCODE,
        PhoneNumber: phone,
        CallBackURL: process.env.MPESA_CALLBACK_URL,
        AccountReference: appointmentId || 'DrAisha',
        TransactionDesc: 'Appointment Payment',
      },
      { headers: { Authorization: `Bearer ${token}` } }
    );

    res.json(data);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.post('/mpesa/callback', async (req, res) => {
  const result = req.body.Body?.stkCallback;
  if (result?.ResultCode === 0) {
    const ref = result.CallbackMetadata?.Item?.find((i) => i.Name === 'MpesaReceiptNumber')?.Value;
    const accountRef = result.CallbackMetadata?.Item?.find((i) => i.Name === 'AccountReference')?.Value;
    if (accountRef) {
      await Appointment.findByIdAndUpdate(accountRef, { paymentStatus: 'paid' }).catch(() => {});
    }
  }
  res.json({ ResultCode: 0, ResultDesc: 'Accepted' });
});

// ─── PayPal ─────────────────────────────────────────────────────────────────
const getPaypalToken = async () => {
  const auth = Buffer.from(
    `${process.env.PAYPAL_CLIENT_ID}:${process.env.PAYPAL_CLIENT_SECRET}`
  ).toString('base64');
  const { data } = await axios.post(
    `https://api-m.${process.env.PAYPAL_MODE === 'live' ? '' : 'sandbox.'}paypal.com/v1/oauth2/token`,
    'grant_type=client_credentials',
    { headers: { Authorization: `Basic ${auth}`, 'Content-Type': 'application/x-www-form-urlencoded' } }
  );
  return data.access_token;
};

router.post('/paypal/order', protect, async (req, res) => {
  try {
    const { amount, currency = 'USD' } = req.body;
    const token = await getPaypalToken();
    const base = `https://api-m.${process.env.PAYPAL_MODE === 'live' ? '' : 'sandbox.'}paypal.com`;
    const { data } = await axios.post(
      `${base}/v2/checkout/orders`,
      {
        intent: 'CAPTURE',
        purchase_units: [{ amount: { currency_code: currency, value: String(amount) } }],
      },
      { headers: { Authorization: `Bearer ${token}` } }
    );
    res.json({ orderId: data.id });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.post('/paypal/capture/:orderId', protect, async (req, res) => {
  try {
    const token = await getPaypalToken();
    const base = `https://api-m.${process.env.PAYPAL_MODE === 'live' ? '' : 'sandbox.'}paypal.com`;
    const { data } = await axios.post(
      `${base}/v2/checkout/orders/${req.params.orderId}/capture`,
      {},
      { headers: { Authorization: `Bearer ${token}` } }
    );
    if (req.body.appointmentId)
      await Appointment.findByIdAndUpdate(req.body.appointmentId, { paymentStatus: 'paid' });
    res.json(data);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// ─── Flutterwave ─────────────────────────────────────────────────────────────
router.post('/flutterwave/initiate', protect, async (req, res) => {
  try {
    const { amount, currency = 'KES', appointmentId, email, name, phone } = req.body;
    const { data } = await axios.post(
      'https://api.flutterwave.com/v3/payments',
      {
        tx_ref: `appt-${appointmentId}-${Date.now()}`,
        amount,
        currency,
        redirect_url: `${process.env.CLIENT_URL}/payment/verify`,
        customer: { email, name, phonenumber: phone },
        customizations: { title: 'Dr. Aisha Clinic', logo: '' },
      },
      { headers: { Authorization: `Bearer ${process.env.FLW_SECRET_KEY}` } }
    );
    res.json({ paymentLink: data.data.link });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.get('/flutterwave/verify/:txRef', protect, async (req, res) => {
  try {
    const { data } = await axios.get(
      `https://api.flutterwave.com/v3/transactions/verify_by_reference?tx_ref=${req.params.txRef}`,
      { headers: { Authorization: `Bearer ${process.env.FLW_SECRET_KEY}` } }
    );
    if (data.data.status === 'successful') {
      const appointmentId = req.params.txRef.split('-')[1];
      await Appointment.findByIdAndUpdate(appointmentId, { paymentStatus: 'paid' });
    }
    res.json(data.data);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
