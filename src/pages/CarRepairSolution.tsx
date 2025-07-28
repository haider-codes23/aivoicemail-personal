
import { LampContainer } from "@/components/ui/lamp";
import { motion } from "framer-motion";
import Navbar from "@/components/navbar/Navbar";
import { Footer } from "@/components/ui/footer";

const CarRepairSolution = () => {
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
            Car Repair Bookings Made Simple
          </h1>
          
          <div className="bg-white/10 backdrop-blur-sm rounded-lg p-6 w-full space-y-6 text-slate-300">
            <h2 className="text-2xl font-semibold mb-4">Example Conversation Script</h2>
            <div className="space-y-4">
              <div className="pl-4 border-l-2 border-primary">
                <p className="font-medium text-primary">Caller:</p>
                <p>"My car's making a weird noise. I need to get it checked out."</p>
              </div>
              <div className="pl-4 border-l-2 border-green-400">
                <p className="font-medium text-green-400">Aani:</p>
                <p>"I can help you schedule a diagnostic appointment. Can you tell me more about the noise and when it occurs?"</p>
              </div>
              <div className="pl-4 border-l-2 border-primary">
                <p className="font-medium text-primary">Caller:</p>
                <p>"It's a squealing sound when I brake. Getting worse lately."</p>
              </div>
              <div className="pl-4 border-l-2 border-green-400">
                <p className="font-medium text-green-400">Aani:</p>
                <p>"I understand. That could be related to your brake pads. When would you like to bring your car in?"</p>
              </div>
            </div>
          </div>

          <div className="bg-white/10 backdrop-blur-sm rounded-lg p-6 w-full">
            <h2 className="text-2xl font-semibold mb-4 text-white">Increase revenue:</h2>
            <p className="text-xl text-slate-300">
              More Service Appointments, Less Missed Calls
            </p>
            <ul className="mt-4 space-y-2 text-slate-300">
              <li className="flex items-center gap-2">
                • Never miss a service request, even during busy hours
              </li>
              <li className="flex items-center gap-2">
                • Reduce no-shows with automatic confirmation calls
              </li>
              <li className="flex items-center gap-2">
                • Pre-qualify repairs and gather vehicle information
              </li>
            </ul>
          </div>
        </motion.div>
      </LampContainer>
      <Footer />
    </main>
  );
};

export default CarRepairSolution;
