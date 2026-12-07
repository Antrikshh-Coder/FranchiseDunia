import { Footer } from '@/components/layout/Footer';
import { Navbar } from '@/components/navigation/Navbar';

export default function TermsPage() {
  return (
    <div className="flex min-h-screen flex-col bg-ice-50">
      <div className="bg-gradient-to-b from-[#EDF4FD] to-ice-50">
        <Navbar />
      </div>
      <main className="mx-auto max-w-3xl flex-1 px-4 py-14 sm:px-6">
        <h1 className="font-display text-3xl font-bold text-navy-900">
          Terms & Conditions (Draft)
        </h1>
        <p className="mt-4 text-sm leading-relaxed text-slate-600">
          FranchiseDunia operates strictly as an informational discovery and networking venue. It
          does not act as a licensed business broker, investment advisor, or securities exchange,
          and does not guarantee financial outcomes or listing accuracy.
        </p>
      </main>
      <Footer />
    </div>
  );
}
