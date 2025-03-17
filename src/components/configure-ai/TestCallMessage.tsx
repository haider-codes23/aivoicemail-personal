import React from "react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Phone, ArrowRight } from "lucide-react";
import { motion } from "framer-motion";
const TestCallMessage: React.FC = () => {
  const navigate = useNavigate();
  return <motion.div initial={{
    opacity: 0,
    y: 20
  }} animate={{
    opacity: 1,
    y: 0
  }} transition={{
    duration: 0.5
  }} className="mt-8 bg-violet-50 border border-violet-200 rounded-lg p-6 text-center">
      <div className="mx-auto w-12 h-12 bg-violet-100 rounded-full flex items-center justify-center mb-4">
        <Phone className="w-6 h-6 text-violet-600" />
      </div>
      <h2 className="text-xl font-semibold text-violet-800 mb-2">
        Sending you a test call from a limited version of your configured AI
      </h2>
      <p className="text-violet-700 mb-4">This demo uses a lightweight version of Cheslin. Go to your dashboard to configure it with production-ready conversational pathways and add booking management system integration.</p>
      <Button onClick={() => navigate("/dashboard")} className="mt-2 bg-violet-600 hover:bg-violet-700 group">
        Go to your dashboard to set up the full version
        <ArrowRight className="ml-2 h-4 w-4 group-hover:translate-x-1 transition-transform" />
      </Button>
    </motion.div>;
};
export default TestCallMessage;