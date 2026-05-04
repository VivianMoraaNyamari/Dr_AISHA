'use client';
import { useState } from 'react';
import api from '@/lib/api';

export default function NewsletterForm() {
  const [email, setEmail] = useState('');
  const [status, setStatus] = useState<'idle' | 'success' | 'error'>('idle');

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await api.post('/newsletter/subscribe', { email });
      setStatus('success');
      setEmail('');
    } catch {
      setStatus('error');
    }
  };

  return (
    <form onSubmit={submit} className="flex gap-2 justify-center max-w-md mx-auto">
      <input
        type="email"
        value={email}
        onChange={(e) => setEmail(e.target.value)}
        placeholder="your@email.com"
        required
        className="flex-1 border border-gray-300 rounded-lg px-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-teal-500"
      />
      <button type="submit" className="bg-teal-600 text-white px-5 py-2 rounded-lg text-sm hover:bg-teal-700">
        Subscribe
      </button>
      {status === 'success' && <p className="text-green-600 text-sm mt-2">Subscribed!</p>}
      {status === 'error' && <p className="text-red-500 text-sm mt-2">Try again.</p>}
    </form>
  );
}
