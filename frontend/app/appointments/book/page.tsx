'use client';
import { useEffect, useState, Suspense } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import FullCalendar from '@fullcalendar/react';
import dayGridPlugin from '@fullcalendar/daygrid';
import interactionPlugin from '@fullcalendar/interaction';
import api from '@/lib/api';

const APPOINTMENT_TYPES = ['consultation', 'follow-up', 'intralesional-injection', 'skin-review'];

function BookingForm() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const doctorId = searchParams.get('doctor');

  const [doctor, setDoctor] = useState<any>(null);
  const [selectedDate, setSelectedDate] = useState('');
  const [slots, setSlots] = useState<string[]>([]);
  const [selectedSlot, setSelectedSlot] = useState('');
  const [type, setType] = useState('consultation');
  const [notes, setNotes] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (doctorId) api.get(`/doctors/${doctorId}`).then((r) => setDoctor(r.data));
  }, [doctorId]);

  useEffect(() => {
    if (doctorId && selectedDate) {
      api.get(`/appointments/slots/${doctorId}`, { params: { date: selectedDate } })
        .then((r) => setSlots(r.data));
    }
  }, [doctorId, selectedDate]);

  const handleDateClick = (info: any) => {
    setSelectedDate(info.dateStr);
    setSelectedSlot('');
  };

  const handleBook = async () => {
    if (!selectedDate || !selectedSlot) return;
    setLoading(true);
    try {
      const dateTime = new Date(`${selectedDate}T${selectedSlot}`);
      await api.post('/appointments', { doctor: doctorId, date: dateTime, type, notes });
      router.push('/dashboard?booked=true');
    } catch (err: any) {
      alert(err.response?.data?.message || 'Booking failed. Please login first.');
    } finally {
      setLoading(false);
    }
  };

  if (!doctor) return <p className="text-center py-10 text-gray-400">Loading doctor info...</p>;

  return (
    <div className="max-w-4xl mx-auto py-10 px-4">
      <h1 className="text-2xl font-bold text-gray-800 mb-2">Book with Dr. {doctor.user?.name}</h1>
      <p className="text-teal-600 mb-6">{doctor.specialty} · {doctor.affiliatedHospitals?.join(', ')}</p>

      <div className="grid md:grid-cols-2 gap-8">
        <div>
          <h2 className="font-semibold text-gray-700 mb-3">Select Date</h2>
          <div className="bg-white rounded-xl shadow p-2">
            <FullCalendar
              plugins={[dayGridPlugin, interactionPlugin]}
              initialView="dayGridMonth"
              dateClick={handleDateClick}
              validRange={{ start: new Date().toISOString().split('T')[0] }}
              height="auto"
              dayCellClassNames={(arg) =>
                arg.dateStr === selectedDate ? ['!bg-teal-100'] : []
              }
            />
          </div>
        </div>

        <div className="space-y-5">
          {selectedDate && (
            <>
              <div>
                <h2 className="font-semibold text-gray-700 mb-3">Available Slots — {selectedDate}</h2>
                {slots.length === 0 ? (
                  <p className="text-gray-400 text-sm">No slots available on this day.</p>
                ) : (
                  <div className="grid grid-cols-3 gap-2">
                    {slots.map((slot) => (
                      <button key={slot} onClick={() => setSelectedSlot(slot)}
                        className={`py-2 rounded-lg text-sm border ${selectedSlot === slot ? 'bg-teal-600 text-white border-teal-600' : 'border-gray-300 hover:border-teal-400'}`}>
                        {slot}
                      </button>
                    ))}
                  </div>
                )}
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Appointment Type</label>
                <select value={type} onChange={(e) => setType(e.target.value)}
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-teal-500">
                  {APPOINTMENT_TYPES.map((t) => <option key={t} value={t}>{t.replace(/-/g, ' ')}</option>)}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Notes (optional)</label>
                <textarea value={notes} onChange={(e) => setNotes(e.target.value)} rows={3}
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-teal-500" />
              </div>

              <button onClick={handleBook} disabled={!selectedSlot || loading}
                className="w-full bg-teal-600 text-white py-3 rounded-lg font-semibold hover:bg-teal-700 disabled:opacity-50">
                {loading ? 'Booking...' : `Confirm Booking — KES ${doctor.consultationFee?.toLocaleString()}`}
              </button>
            </>
          )}
          {!selectedDate && <p className="text-gray-400 text-sm">Click a date on the calendar to see available slots.</p>}
        </div>
      </div>
    </div>
  );
}

export default function BookPage() {
  return (
    <Suspense fallback={<p className="text-center py-10">Loading...</p>}>
      <BookingForm />
    </Suspense>
  );
}
