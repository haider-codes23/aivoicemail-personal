
import Navbar from "@/components/navbar/Navbar";
import { Footer } from "@/components/ui/footer";

export default function Terms() {
  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />
      <main className="flex-1 container mx-auto px-4 py-32">
        <div className="max-w-4xl mx-auto prose">
          <h1>Terms of Service</h1>
          <p className="text-lg text-slate-600">Last updated: {new Date().toLocaleDateString()}</p>
          
          <h2>1. Acceptance of Terms</h2>
          <p>
            By accessing and using Cheslin's services, you accept and agree to be bound by the terms
            and provision of this agreement.
          </p>

          <h2>2. Description of Service</h2>
          <p>
            Cheslin provides AI-powered voicemail and booking services for businesses. We reserve the
            right to modify, suspend, or discontinue any part of the service at any time.
          </p>

          <h2>3. User Conduct</h2>
          <p>
            You agree to use the service in compliance with all applicable laws and regulations.
            You are solely responsible for any content you submit or transmit through the service.
          </p>

          <h2>4. Contact</h2>
          <p>
            If you have any questions about these Terms, please contact us at{" "}
            <a href="mailto:legal@cheslin.com" className="text-violet-600 hover:text-violet-700">
              legal@cheslin.com
            </a>
          </p>
        </div>
      </main>
      <Footer />
    </div>
  );
}
