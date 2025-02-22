
import Navbar from "@/components/navbar/Navbar";

export default function TradesSolution() {
  return (
    <div className="min-h-screen bg-white">
      <Navbar />
      <main className="container mx-auto px-4 pt-32 pb-16">
        <div className="max-w-4xl mx-auto">
          <h1 className="text-4xl md:text-5xl font-bold text-slate-900 mb-6">
            AI Assistant for Tradespeople
          </h1>
          <p className="text-xl text-slate-600 mb-8">
            Book more jobs and qualify leads while you're on the tools
          </p>
          
          <div className="space-y-12">
            <section>
              <h2 className="text-2xl font-semibold text-slate-800 mb-4">
                Never Miss a Job Opportunity
              </h2>
              <p className="text-slate-600">
                Your AI assistant handles incoming calls, qualifies leads, and schedules appointments while you're busy working.
              </p>
            </section>

            <section>
              <h2 className="text-2xl font-semibold text-slate-800 mb-4">
                Key Benefits
              </h2>
              <ul className="space-y-4 text-slate-600">
                <li className="flex items-start gap-3">
                  <span className="font-semibold">Lead Qualification</span> - Screen and prioritize jobs
                </li>
                <li className="flex items-start gap-3">
                  <span className="font-semibold">Automated Scheduling</span> - Fill your calendar efficiently
                </li>
                <li className="flex items-start gap-3">
                  <span className="font-semibold">Emergency Response</span> - Handle urgent requests 24/7
                </li>
              </ul>
            </section>
          </div>
        </div>
      </main>
    </div>
  );
}
