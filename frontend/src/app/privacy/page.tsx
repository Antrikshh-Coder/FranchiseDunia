import { Footer } from '@/components/layout/Footer';
import { Navbar } from '@/components/navigation/Navbar';

export default function PrivacyPage() {
  return (
    <div className="flex min-h-screen flex-col bg-ice-50">
      <div className="bg-gradient-to-b from-[#EDF4FD] to-ice-50">
        <Navbar />
      </div>
      <main className="mx-auto max-w-3xl flex-1 px-4 py-14 sm:px-6">
        <h1 className="font-display text-3xl font-bold text-navy-900">Privacy Policy (Draft)</h1>
        <p className="mt-4 text-sm leading-relaxed text-slate-600">
          FranchiseDunia minimizes personal data collection, isolates verification and confidential
          business documents inside private storage buckets, and will publish finalized legal
          privacy notices per target launch jurisdiction before public commercial launch.
        </p>
      </main>
      <Footer />
    </div>
  );
}
