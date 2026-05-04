import Link from 'next/link';
import NewsletterForm from '@/components/NewsletterForm';

export default function Home() {
  return (
    <div>
      {/* Hero */}
      <section className="bg-teal-600 text-white py-20 px-4 text-center">
        <h1 className="text-4xl font-bold mb-4">Expert Dermatology Care</h1>
        <p className="text-lg mb-2 opacity-90">Westlands Specialist Hospital & Luton Hospital</p>
        <p className="text-sm mb-8 opacity-75">Skin consultations, keloid treatments & personalised care</p>
        <div className="flex gap-4 justify-center">
          <Link href="/doctors" className="bg-white text-teal-600 font-semibold px-6 py-3 rounded-lg hover:bg-gray-100">
            Book Appointment
          </Link>
          <Link href="/subscriptions" className="border border-white px-6 py-3 rounded-lg hover:bg-teal-700">
            View Packages
          </Link>
        </div>
      </section>

      {/* Packages highlight */}
      <section className="max-w-5xl mx-auto py-16 px-4">
        <h2 className="text-2xl font-bold text-center text-gray-800 mb-10">Our Subscription Packages</h2>
        <div className="grid md:grid-cols-3 gap-6">
          {[
            { name: 'Q&A Skin Review', desc: '5 visits per month', price: 'KES 8,000', color: 'teal' },
            { name: 'Intralesional Injection', desc: '5 sessions for keloids', price: 'KES 7,000', color: 'indigo' },
            { name: 'Monthly Plan', desc: 'Full monthly access', price: 'KES 2,000', color: 'purple' },
          ].map((pkg) => (
            <div key={pkg.name} className="bg-white rounded-xl shadow p-6 border border-gray-100 text-center">
              <h3 className="font-bold text-lg text-gray-800 mb-2">{pkg.name}</h3>
              <p className="text-gray-500 text-sm mb-4">{pkg.desc}</p>
              <p className="text-2xl font-bold text-teal-600 mb-4">{pkg.price}</p>
              <Link href="/subscriptions" className="bg-teal-600 text-white px-4 py-2 rounded-lg text-sm hover:bg-teal-700">
                Subscribe
              </Link>
            </div>
          ))}
        </div>
      </section>

      {/* Newsletter */}
      <section className="bg-gray-100 py-12 px-4 text-center">
        <h2 className="text-xl font-bold text-gray-800 mb-2">Stay Informed</h2>
        <p className="text-gray-500 text-sm mb-6">Get skin health tips and clinic updates in your inbox</p>
        <NewsletterForm />
      </section>
    </div>
  );
}
