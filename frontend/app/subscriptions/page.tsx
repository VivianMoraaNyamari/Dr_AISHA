'use client';
import { useEffect, useState } from 'react';
import api from '@/lib/api';
import { useAuth } from '@/lib/auth';
import { useRouter } from 'next/navigation';

export default function SubscriptionsPage() {
  const [packages, setPackages] = useState<any[]>([]);
  const [selected, setSelected] = useState<any>(null);
  const [payMethod, setPayMethod] = useState('mpesa');
  const [phone, setPhone] = useState('');
  const [loading, setLoading] = useState(false);
  const { user } = useAuth();
  const router = useRouter();

  useEffect(() => {
    api.get('/subscriptions/packages').then((r) => setPackages(r.data));
  }, []);

  const handleSubscribe = async () => {
    if (!user) { router.push('/login'); return; }
    if (!selected) return;
    setLoading(true);
    try {
      if (payMethod === 'mpesa') {
        const { data } = await api.post('/payments/mpesa/stk', {
          phone, amount: selected.price, appointmentId: 'subscription',
        });
        alert(`M-Pesa prompt sent! CheckoutRequestID: ${data.CheckoutRequestID}`);
      } else if (payMethod === 'flutterwave') {
        const { data } = await api.post('/payments/flutterwave/initiate', {
          amount: selected.price, currency: 'KES',
          email: user.email, name: user.name,
        });
        window.location.href = data.paymentLink;
        return;
      }
      await api.post('/subscriptions', { packageId: selected._id });
      router.push('/dashboard');
    } catch (err: any) {
      alert(err.response?.data?.message || 'Payment failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-5xl mx-auto py-10 px-4">
      <h1 className="text-2xl font-bold text-gray-800 mb-2">Subscription Packages</h1>
      <p className="text-gray-500 mb-8">Choose a package that suits your skin care needs</p>

      <div className="grid md:grid-cols-3 gap-6 mb-10">
        {packages.map((pkg) => (
          <div key={pkg._id}
            onClick={() => setSelected(pkg)}
            className={`bg-white rounded-xl shadow p-6 border-2 cursor-pointer transition ${selected?._id === pkg._id ? 'border-teal-500' : 'border-gray-100 hover:border-teal-300'}`}>
            <h3 className="font-bold text-lg text-gray-800 mb-2">{pkg.name}</h3>
            <p className="text-sm text-gray-500 mb-4">{pkg.description}</p>
            <p className="text-2xl font-bold text-teal-600">KES {pkg.price?.toLocaleString()}</p>
            {pkg.visits && <p className="text-xs text-gray-400 mt-1">{pkg.visits} visits</p>}
            {pkg.sessions && <p className="text-xs text-gray-400 mt-1">{pkg.sessions} sessions</p>}
          </div>
        ))}
      </div>

      {selected && (
        <div className="bg-white rounded-xl shadow p-6 max-w-md">
          <h2 className="font-bold text-gray-800 mb-4">Pay for: {selected.name}</h2>

          <div className="flex gap-3 mb-4">
            {['mpesa', 'paypal', 'flutterwave'].map((m) => (
              <button key={m} onClick={() => setPayMethod(m)}
                className={`px-4 py-2 rounded-lg text-sm border ${payMethod === m ? 'bg-teal-600 text-white border-teal-600' : 'border-gray-300'}`}>
                {m === 'mpesa' ? 'M-Pesa' : m === 'paypal' ? 'PayPal' : 'Flutterwave'}
              </button>
            ))}
          </div>

          {payMethod === 'mpesa' && (
            <input type="tel" placeholder="Phone e.g. 2547XXXXXXXX" value={phone}
              onChange={(e) => setPhone(e.target.value)}
              className="w-full border border-gray-300 rounded-lg px-4 py-2 text-sm mb-4 focus:outline-none focus:ring-2 focus:ring-teal-500" />
          )}

          <button onClick={handleSubscribe} disabled={loading}
            className="w-full bg-teal-600 text-white py-3 rounded-lg font-semibold hover:bg-teal-700 disabled:opacity-50">
            {loading ? 'Processing...' : `Pay KES ${selected.price?.toLocaleString()}`}
          </button>
        </div>
      )}
    </div>
  );
}
