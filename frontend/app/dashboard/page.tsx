'use client';
import { useEffect, useState } from 'react';
import { useAuth } from '@/lib/auth';
import { useRouter } from 'next/navigation';
import api from '@/lib/api';
import Link from 'next/link';

export default function DashboardPage() {
  const { user } = useAuth();
  const router = useRouter();
  const [appointments, setAppointments] = useState<any[]>([]);
  const [subscription, setSubscription] = useState<any>(null);
  const [referrals, setReferrals] = useState<any[]>([]);

  useEffect(() => {
    if (!user) { router.push('/login'); return; }
    api.get('/appointments/my').then((r) => setAppointments(r.data));
    api.get('/subscriptions/my').then((r) => setSubscription(r.data));
    api.get('/referrals/my').then((r) => setReferrals(r.data));
  }, [user]);

  const cancel = async (id: string) => {
    await api.patch(`/appointments/${id}/cancel`);
    setAppointments((prev) => prev.map((a) => a._id === id ? { ...a, status: 'cancelled' } : a));
  };

  const statusColor: Record<string, string> = {
    confirmed: 'bg-green-100 text-green-700',
    pending: 'bg-yellow-100 text-yellow-700',
    cancelled: 'bg-red-100 text-red-700',
    completed: 'bg-gray-100 text-gray-600',
  };

  return (
    <div className="max-w-5xl mx-auto py-10 px-4">
      <h1 className="text-2xl font-bold text-gray-800 mb-2">Welcome, {user?.name}</h1>

      {/* Active Subscription */}
      {subscription && (
        <div className="bg-teal-50 border border-teal-200 rounded-xl p-5 mb-8">
          <h2 className="font-bold text-teal-700 mb-1">Active Package: {subscription.package?.name}</h2>
          <p className="text-sm text-teal-600">
            Valid until {new Date(subscription.endDate).toLocaleDateString()} ·{' '}
            {subscription.package?.visits
              ? `${subscription.visitsUsed}/${subscription.package.visits} visits used`
              : `${subscription.sessionsUsed}/${subscription.package?.sessions} sessions used`}
          </p>
        </div>
      )}

      {/* Appointments */}
      <div className="mb-8">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-bold text-gray-800">My Appointments</h2>
          <Link href="/doctors" className="bg-teal-600 text-white px-4 py-2 rounded-lg text-sm hover:bg-teal-700">
            + Book New
          </Link>
        </div>
        {appointments.length === 0 ? (
          <p className="text-gray-400 text-sm">No appointments yet.</p>
        ) : (
          <div className="space-y-3">
            {appointments.map((appt) => (
              <div key={appt._id} className="bg-white rounded-xl shadow-sm border border-gray-100 p-4 flex items-center justify-between">
                <div>
                  <p className="font-semibold text-gray-800">Dr. {appt.doctor?.user?.name}</p>
                  <p className="text-sm text-gray-500">{new Date(appt.date).toLocaleString()} · {appt.type}</p>
                </div>
                <div className="flex items-center gap-3">
                  <span className={`text-xs px-2 py-1 rounded-full font-medium ${statusColor[appt.status]}`}>
                    {appt.status}
                  </span>
                  {appt.status === 'confirmed' && (
                    <button onClick={() => cancel(appt._id)} className="text-xs text-red-500 hover:underline">
                      Cancel
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Referrals */}
      {referrals.length > 0 && (
        <div>
          <h2 className="text-lg font-bold text-gray-800 mb-4">My Referrals</h2>
          <div className="space-y-3">
            {referrals.map((ref) => (
              <div key={ref._id} className="bg-white rounded-xl shadow-sm border border-gray-100 p-4">
                <p className="font-semibold text-gray-800">{ref.referredToHospital}</p>
                <p className="text-sm text-gray-500">Reason: {ref.reason} · Status: {ref.status}</p>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
