'use client';
import Link from 'next/link';
import { useAuth } from '@/lib/auth';
import { useRouter } from 'next/navigation';

export default function Navbar() {
  const { user, logout } = useAuth();
  const router = useRouter();

  const handleLogout = () => { logout(); router.push('/'); };

  return (
    <nav className="bg-white shadow-sm border-b border-gray-200">
      <div className="max-w-6xl mx-auto px-4 py-3 flex items-center justify-between">
        <Link href="/" className="text-xl font-bold text-teal-600">Dr. Aisha Clinic</Link>
        <div className="flex gap-6 text-sm font-medium text-gray-600">
          <Link href="/doctors" className="hover:text-teal-600">Doctors</Link>
          <Link href="/subscriptions" className="hover:text-teal-600">Packages</Link>
          <Link href="/blog" className="hover:text-teal-600">Blog</Link>
          {user ? (
            <>
              <Link href="/dashboard" className="hover:text-teal-600">Dashboard</Link>
              <button onClick={handleLogout} className="hover:text-red-500">Logout</button>
            </>
          ) : (
            <>
              <Link href="/login" className="hover:text-teal-600">Login</Link>
              <Link href="/register" className="bg-teal-600 text-white px-3 py-1 rounded hover:bg-teal-700">Register</Link>
            </>
          )}
        </div>
      </div>
    </nav>
  );
}
