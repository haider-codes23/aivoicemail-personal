
import Navbar from "@/components/navbar/Navbar";
import { Footer } from "@/components/ui/footer";

export default function Privacy() {
  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />
      <main className="flex-1 container mx-auto px-4 py-32">
        <div className="max-w-4xl mx-auto prose">
          <h1>Privacy Policy</h1>
          <p className="text-lg text-slate-600">Last updated: {new Date().toLocaleDateString()}</p>
          
          <h2>1. Information We Collect</h2>
          <p>
            We collect information that you provide directly to us, including when you:
          </p>
          <ul>
            <li>Create an account</li>
            <li>Use our services</li>
            <li>Contact us for support</li>
          </ul>

          <h2>2. How We Use Your Information</h2>
          <p>
            We use the information we collect to provide and improve our services, communicate with you,
            and for other purposes described in this policy.
          </p>

          <h2>3. Contact Us</h2>
          <p>
            If you have any questions about this Privacy Policy, please contact us at{" "}
            <a href="mailto:privacy@cheslin.com" className="text-violet-600 hover:text-violet-700">
              privacy@cheslin.com
            </a>
          </p>
        </div>
      </main>
      <Footer />
    </div>
  );
}
