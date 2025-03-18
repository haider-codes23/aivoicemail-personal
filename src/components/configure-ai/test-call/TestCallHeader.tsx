
import React from "react";
import { Phone } from "lucide-react";

const TestCallHeader: React.FC = () => {
  return (
    <>
      <div className="mx-auto w-12 h-12 bg-violet-100 rounded-full flex items-center justify-center mb-4">
        <Phone className="w-6 h-6 text-violet-600" />
      </div>
      <h2 className="text-xl font-semibold text-violet-800 mb-2">Send a test call from a limited version of your configured AI</h2>
      <p className="text-violet-700 mb-4">This demo uses a lightweight version of Cheslin. Go to your dashboard to configure it with production-ready conversational pathways and add booking management system integration.</p>
    </>
  );
};

export default TestCallHeader;
