
import { LampContainer } from "@/components/ui/lamp";
import { motion } from "framer-motion";
import Navbar from "@/components/navbar/Navbar";
import { Footer } from "@/components/ui/footer";

const RestaurantSolution = () => {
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
            Restaurant Bookings Made Simple
          </h1>
          
          <div className="bg-white/10 backdrop-blur-sm rounded-lg p-6 w-full space-y-6 text-slate-300">
            <h2 className="text-2xl font-semibold mb-4">Example Conversation Script</h2>
            <div className="space-y-4">
              <div className="pl-4 border-l-2 border-primary">
                <p className="font-medium text-primary">Caller:</p>
                <p>"Hi, I'd like to make a reservation for dinner tonight."</p>
              </div>
              <div className="pl-4 border-l-2 border-green-400">
                <p className="font-medium text-green-400">Aani:</p>
                <p>"I'd be happy to help you with a dinner reservation. How many people will be dining with us tonight?"</p>
              </div>
              <div className="pl-4 border-l-2 border-primary">
                <p className="font-medium text-primary">Caller:</p>
                <p>"Table for 4, around 7:30 PM if possible."</p>
              </div>
              <div className="pl-4 border-l-2 border-green-400">
                <p className="font-medium text-green-400">Aani:</p>
                <p>"Perfect! I can confirm a table for 4 at 7:30 PM. May I have your name and contact number for the reservation?"</p>
              </div>
            </div>
          </div>

          <div className="bg-white/10 backdrop-blur-sm rounded-lg p-6 w-full">
            <h2 className="text-2xl font-semibold mb-4 text-white">Increase revenue:</h2>
            <p className="text-xl text-slate-300">
              More Restaurant Bookings, Less Missed Calls
            </p>
            <ul className="mt-4 space-y-2 text-slate-300">
              <li className="flex items-center gap-2">
                • Never miss a booking opportunity, even during peak hours
              </li>
              <li className="flex items-center gap-2">
                • Reduce no-shows with automatic confirmation calls
              </li>
              <li className="flex items-center gap-2">
                • Handle multiple booking requests simultaneously
              </li>
            </ul>
          </div>
        </motion.div>
      </LampContainer>
      <Footer />
    </main>
  );
};

export default RestaurantSolution;
