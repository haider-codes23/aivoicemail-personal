
import { LampContainer } from "@/components/ui/lamp";
import { motion } from "framer-motion";
import Navbar from "@/components/navbar/Navbar";
import { Footer } from "@/components/ui/footer";

const GPSurgeries = () => {
  return (
    <main className="min-h-screen">
      <Navbar />
      <LampContainer className="pt-32 pb-12">
        <motion.div
          initial={{ opacity: 0.5, y: 100 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3, duration: 0.8, ease: "easeInOut" }}
          className="flex flex-col items-center space-y-8 max-w-4xl mx-auto px-4"
        >
          <h1 className="text-4xl md:text-6xl font-bold text-center text-white">
            GP Surgeries Appointments Made Easy
          </h1>

          <div className="bg-white/10 backdrop-blur-sm rounded-lg p-6 w-full space-y-6 text-slate-300">
            <h2 className="text-2xl font-semibold mb-4">Example Conversation Script</h2>
            <div className="space-y-4">
              <div className="pl-4 border-l-2 border-green-400">
                <p className="font-medium text-green-400">ääni:</p>
                <p>"This is ääni at Coir Practice—how may I help?"</p>
              </div>
              <div className="pl-4 border-l-2 border-primary">
                <p className="font-medium text-primary">Patient:</p>
                <p>"I’d like to book a follow-up appointment to discuss my blood test results with a GP."</p>
              </div>
              <div className="pl-4 border-l-2 border-green-400">
                <p className="font-medium text-green-400">ääni:</p>
                <p>"Of course—do you have a preferred GP, and would you like phone appointment or in-person?"</p>
              </div>
              <div className="pl-4 border-l-2 border-primary">
                <p className="font-medium text-primary">Patient:</p>
                <p>"Dr Khan, phone please , late morning today or tomorrow."</p>
              </div>
              <div className="pl-4 border-l-2 border-green-400">
                <p className="font-medium text-green-400">ääni:</p>
                <p>"Perfect—I’ll book the first suitable slot; may I confirm your full name, date of birth, and mobile/email for the confirmation?"</p>
              </div>
            </div>
          </div>

          <div className="bg-white/10 backdrop-blur-sm rounded-lg p-6 w-full">
            <h2 className="text-2xl font-semibold mb-4 text-white">
              Improve patient experience:
            </h2>
            <p className="text-xl text-slate-300">
              Reduce bottlenecks, free up staff, and provide inclusive care
            </p>
            <ul className="mt-4 space-y-2 text-slate-300">
              <li className="flex items-center gap-2">
                • End the 8am call queue with 24/7 support
              </li>
              <li className="flex items-center gap-2">
                • Free up reception by automating routine queries
              </li>
              <li className="flex items-center gap-2">
                • Handle FAQs (repeat prescriptions, clinics, opening times) so staff focus on urgent, in-person care
              </li>
              <li className="flex items-center gap-2">
                • Improve access & inclusion with natural conversations in 100+ languages
              </li>
              <li className="flex items-center gap-2">
                • Keep data safe with HIPAA-level security and UK GDPR/DSPT-aligned controls
              </li>
            </ul>
          </div>
        </motion.div>
      </LampContainer>
      <Footer />
    </main>
  );
};

export default GPSurgeries;
