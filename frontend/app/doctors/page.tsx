'use client';
import { useEffect, useState } from 'react';
import api from '@/lib/api';
import Link from 'next/link';

const HOSPITALS = ['Westlands Specialist Hospital', 'Luton Hospital'];

export default function DoctorsPage() {
  const [doctors, setDoctors] = useState<any[]>([]);
  const [specialty, setSpecialty] = useState('');
  const [hospital, setHospital] = useState('');

  useEffect(() => {
    const params: any = {};
    if (specialty) params.specialty = specialty;
    if (hospital) params.hospital = hospital;
    api.get('/doctors', { params }).then((r) => setDoctors(r.data));
  }, [specialty, hospital]);

  return (
    <div className="max-w-5xl mx-auto py-10 px-4">
      <h1 className="text-2xl font-bold text-gray-800 mb-6">Find a Doctor</h1>

      <div className="flex gap-4 mb-8 flex-wrap">
        <input placeholder="Filter by specialty..." value={specialty}
          onChange={(e) => setSpecialty(e.target.value)}
          className="border border-gray-300 rounded-lg px-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-teal-500" />
        <select value={hospital} onChange={(e) => setHospital(e.target.value)}
          className="border border-gray-300 rounded-lg px-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-teal-500">
          <option value="">All Hospitals</option>
          {HOSPITALS.map((h) => <option key={h}>{h}</option>)}
        </select>
      </div>

      <div className="grid md:grid-cols-2 gap-6">
        {doctors.map((doc) => (
          <div key={doc._id} className="bg-white rounded-xl shadow p-6 border border-gray-100">
            <div className="flex items-center gap-4 mb-3">
              <div className="w-12 h-12 rounded-full bg-teal-100 flex items-center justify-center text-teal-600 font-bold text-lg">
                {doc.user?.name?.[0]}
              </div>
              <div>
                <h3 className="font-bold text-gray-800">Dr. {doc.user?.name}</h3>
                <p className="text-sm text-teal-600">{doc.specialty}</p>
              </div>
            </div>
            <p className="text-sm text-gray-500 mb-1">{doc.affiliatedHospitals?.join(', ')}</p>
            <p className="text-sm text-gray-600 mb-4 line-clamp-2">{doc.bio}</p>
            <div className="flex items-center justify-between">
              <span className="font-semibold text-gray-800">KES {doc.consultationFee?.toLocaleString()}</span>
              <Link href={`/appointments/book?doctor=${doc._id}`}
                className="bg-teal-600 text-white px-4 py-2 rounded-lg text-sm hover:bg-teal-700">
                Book Now
              </Link>
            </div>
          </div>
        ))}
        {doctors.length === 0 && (
          <p className="text-gray-400 col-span-2 text-center py-10">No doctors found.</p>
        )}
      </div>
    </div>
  );
}
