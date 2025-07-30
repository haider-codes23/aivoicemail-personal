
import Navbar from "@/components/navbar/Navbar";
import { Footer } from "@/components/ui/footer";

export default function BookingPage() {
  return (
    <div className="min-h-screen bg-white">
      <Navbar />
      <main className="container mx-auto px-4 pt-32 pb-16">
        <div className="max-w-4xl mx-auto text-center mb-8">
          <h1 className="text-3xl md:text-4xl font-bold text-slate-900 mb-4">
            Book your free discovery and implementation call
          </h1>
          <p className="text-lg text-slate-600">
            See how Aani drives additional revenue for businesses like yours
          </p>
        </div>
        
        <div className="w-full md:aspect-[4/3] aspect-[3/4] max-w-5xl mx-auto rounded-xl overflow-hidden shadow-lg border">
          <iframe
            src="https://cal.com/senna-coirconsulting.com/aani-demo"
            width="100%"
            height="100%"
            frameBorder="0"
            className="w-full h-full"
          />
        </div>
      </main>

      <Footer />
    </div>
  );
}
