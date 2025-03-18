
import React from "react";
import { motion } from "framer-motion";
import Navbar from "@/components/navbar/Navbar";
import ConfigureAIForm from "@/components/configure-ai/ConfigureAIForm";

export default function ConfigureAI() {
  const handleSuccessfulSubmit = () => {
    console.log("Form submitted successfully");
    // Test call message is now handled within the form component
  };

  return (
    <div className="min-h-screen bg-white">
      <Navbar />
      
      <div className="container mx-auto px-4 py-20">
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="max-w-3xl mx-auto"
        >
          <h1 className="text-3xl font-bold text-center text-slate-900 mb-8">
            Configure and Test an AI Voicemail Replacement for your Business, for Free
          </h1>
          
          <ConfigureAIForm onSuccessfulSubmit={handleSuccessfulSubmit} />
        </motion.div>
      </div>
    </div>
  );
}
