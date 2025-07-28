
import { LampContainer } from "@/components/ui/lamp";
import { motion } from "framer-motion";
import Navbar from "@/components/navbar/Navbar";
import { Footer } from "@/components/ui/footer";

const FreightSolution = () => {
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
            Streamline Freight Quote Requests
          </h1>
          
          <div className="bg-white/10 backdrop-blur-sm rounded-lg p-6 w-full space-y-6 text-slate-300">
            <h2 className="text-2xl font-semibold mb-4">Example Conversation Script</h2>
            <div className="space-y-4">
              <div className="pl-4 border-l-2 border-primary">
                <p className="font-medium text-primary">Caller:</p>
                <p>"I need a quote for shipping some machinery from LA to Chicago."</p>
              </div>
              <div className="pl-4 border-l-2 border-green-400">
                <p className="font-medium text-green-400">Aani:</p>
                <p>"I can help you with that quote. What's the approximate weight and dimensions of the machinery?"</p>
              </div>
              <div className="pl-4 border-l-2 border-primary">
                <p className="font-medium text-primary">Caller:</p>
                <p>"It's about 2000 lbs, and roughly 8x6x6 feet."</p>
              </div>
              <div className="pl-4 border-l-2 border-green-400">
                <p className="font-medium text-green-400">Aani:</p>
                <p>"Got it. When do you need this shipped? I'll also need your contact information to send you a detailed quote."</p>
              </div>
            </div>
          </div>

          <div className="bg-white/10 backdrop-blur-sm rounded-lg p-6 w-full">
            <h2 className="text-2xl font-semibold mb-4 text-white">Increase revenue:</h2>
            <p className="text-xl text-slate-300">
              More Quote Requests Captured, Higher Conversion
            </p>
            <ul className="mt-4 space-y-2 text-slate-300">
              <li className="flex items-center gap-2">
                • Capture every quote request, even after hours
              </li>
              <li className="flex items-center gap-2">
                • Collect all necessary details the first time
              </li>
              <li className="flex items-center gap-2">
                • Faster response times to customer inquiries
              </li>
            </ul>
          </div>
        </motion.div>
      </LampContainer>
      <Footer />
    </main>
  );
};

export default FreightSolution;
