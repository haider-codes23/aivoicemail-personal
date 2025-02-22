
import Navbar from "@/components/navbar/Navbar";

export default function HotelSolution() {
  return (
    <div className="min-h-screen bg-white">
      <Navbar />
      <main className="container mx-auto px-4 pt-32 pb-16">
        <div className="max-w-4xl mx-auto">
          <h1 className="text-4xl md:text-5xl font-bold text-slate-900 mb-6">
            AI Assistant for Hotels
          </h1>
          <p className="text-xl text-slate-600 mb-8">
            Maximize occupancy and streamline guest bookings 24/7
          </p>
          
          <div className="space-y-12">
            <section>
              <h2 className="text-2xl font-semibold text-slate-800 mb-4">
                Never Miss a Booking Opportunity
              </h2>
              <p className="text-slate-600">
                Your AI assistant handles room inquiries, availability checks, and reservations around the clock, ensuring you capture every potential booking.
              </p>
            </section>

            <section>
              <h2 className="text-2xl font-semibold text-slate-800 mb-4">
                Key Benefits
              </h2>
              <ul className="space-y-4 text-slate-600">
                <li className="flex items-start gap-3">
                  <span className="font-semibold">24/7 Availability</span> - Handle inquiries and bookings at any time
                </li>
                <li className="flex items-start gap-3">
                  <span className="font-semibold">Multi-language Support</span> - Communicate with international guests
                </li>
                <li className="flex items-start gap-3">
                  <span className="font-semibold">Integration Ready</span> - Works with your existing booking system
                </li>
              </ul>
            </section>
          </div>
        </div>
      </main>
    </div>
  );
}
