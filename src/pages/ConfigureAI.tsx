
import React, { useState } from "react";
import { motion } from "framer-motion";
import Navbar from "@/components/navbar/Navbar";
import ConfigureAIForm from "@/components/configure-ai/ConfigureAIForm";
import SuccessMessage from "@/components/configure-ai/SuccessMessage";

export default function ConfigureAI() {
  const [formSubmitted, setFormSubmitted] = useState(false);

  const handleSuccessfulSubmit = () => {
    // We don't want to show the SuccessMessage immediately anymore
    // since we'll be showing the test call message in the form
    // setFormSubmitted(true);
  };

  return (
    <div className="min-h-screen bg-white">
      <Navbar />
      
      <div className="container mx-auto px-4 py-12">
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="max-w-3xl mx-auto"
        >
          <h1 className="text-3xl font-bold text-center text-slate-900 mb-8">
            Configure and Test an AI Voicemail Replacement for your Business, for Free
          </h1>
          
          {formSubmitted ? (
            <SuccessMessage />
          ) : (
            <ConfigureAIForm onSuccessfulSubmit={handleSuccessfulSubmit} />
          )}
        </motion.div>
      </div>
    </div>
  );
}
