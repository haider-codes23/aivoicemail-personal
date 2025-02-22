
import Navbar from "@/components/navbar/Navbar";

export default function CarRepairSolution() {
  return (
    <div className="min-h-screen bg-white">
      <Navbar />
      <main className="container mx-auto px-4 pt-32 pb-16">
        <div className="max-w-4xl mx-auto">
          <h1 className="text-4xl md:text-5xl font-bold text-slate-900 mb-6">
            AI Assistant for Car Repair Shops
          </h1>
          <p className="text-xl text-slate-600 mb-8">
            Book more service appointments and qualify leads automatically
          </p>
          
          <div className="space-y-12">
            <section>
              <h2 className="text-2xl font-semibold text-slate-800 mb-4">
                Streamline Service Scheduling
              </h2>
              <p className="text-slate-600">
                Let your AI assistant handle appointment scheduling, initial diagnostics, and service inquiries while you focus on repairs.
              </p>
            </section>

            <section>
              <h2 className="text-2xl font-semibold text-slate-800 mb-4">
                Key Benefits
              </h2>
              <ul className="space-y-4 text-slate-600">
                <li className="flex items-start gap-3">
                  <span className="font-semibold">Automated Scheduling</span> - Fill your service bays efficiently
                </li>
                <li className="flex items-start gap-3">
                  <span className="font-semibold">Pre-qualification</span> - Gather vehicle information before appointments
                </li>
                <li className="flex items-start gap-3">
                  <span className="font-semibold">24/7 Availability</span> - Never miss an urgent repair request
                </li>
              </ul>
            </section>
          </div>
        </div>
      </main>
    </div>
  );
}
