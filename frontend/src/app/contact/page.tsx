import { Mail } from 'lucide-react';
import { Footer } from '@/components/layout/Footer';
import { Navbar } from '@/components/navigation/Navbar';

export default function ContactPage() {
  return (
    <div className="flex min-h-screen flex-col bg-ice-50">
      <div className="bg-gradient-to-b from-[#EDF4FD] to-ice-50">
        <Navbar />
      </div>
      <main className="mx-auto max-w-3xl flex-1 px-4 py-14 sm:px-6">
        <span className="inline-flex h-11 w-11 items-center justify-center rounded-2xl bg-ice-100 text-royal-600">
          <Mail className="h-5 w-5" aria-hidden="true" />
        </span>
        <h1 className="mt-4 font-display text-3xl font-bold text-navy-900">
          Contact FranchiseDunia
        </h1>
        <p className="mt-3 text-sm leading-relaxed text-slate-600">
          This build represents the initial platform foundation and landing experience. Support and
          partnership inquiry channels will be wired to authenticated backend ticketing in an
          upcoming release phase.
        </p>
      </main>
      <Footer />
    </div>
  );
}
