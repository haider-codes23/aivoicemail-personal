
import Hero from "@/components/Hero";
import { LampContainer } from "@/components/ui/lamp";
import ContactForm from "@/components/ContactForm";
import Integration from "@/components/Integration";
import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Hotel, Truck, Home } from "lucide-react";

const Index = () => {
  const playDemoAudio = (businessType: string) => {
    // This will be implemented when the MP4 files are uploaded
    console.log(`Playing demo for ${businessType}`);
  };

  return (
    <main className="min-h-screen">
      <div className="relative z-10 bg-white">
        <Hero />
      </div>
      
      <div className="relative z-0">
        <LampContainer>
          <motion.div 
            id="interview-section"
            initial={{
              opacity: 0.5,
              y: 100
            }} 
            whileInView={{
              opacity: 1,
              y: 0
            }} 
            transition={{
              delay: 0.3,
              duration: 0.8,
              ease: "easeInOut"
            }} 
            className="flex flex-col items-center space-y-8 py-4 md:py-8"
            style={{ pointerEvents: 'none' }}
          >
            <h2 className="text-white text-center text-4xl font-medium tracking-tight md:text-7xl">
              Interview Cheslin Yourself:
            </h2>
            <div style={{ pointerEvents: 'auto' }}>
              <ContactForm />
            </div>
            <p className="text-slate-300 text-lg italic">
              Don't send your customers to voicemail. Send them to your AI booking agent instead.
            </p>

            <div className="w-full max-w-4xl space-y-8" style={{ pointerEvents: 'auto' }}>
              <h2 className="text-2xl font-semibold text-slate-300 text-center">
                Recordings of Your New AI Assistant in Action
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <Button 
                  variant="outline" 
                  size="lg"
                  onClick={() => playDemoAudio('hospitality')}
                  className="w-full h-auto py-6 flex flex-col items-center gap-3 border-violet-200 hover:bg-violet-50/10 bg-transparent text-slate-300"
                >
                  <Hotel className="w-8 h-8 text-violet-400" />
                  <span className="font-medium">For Restaurants</span>
                  <span className="text-sm opacity-80">Listen to hotel booking demo</span>
                </Button>
                
                <Button 
                  variant="outline" 
                  size="lg"
                  onClick={() => playDemoAudio('freight')}
                  className="w-full h-auto py-6 flex flex-col items-center gap-3 border-violet-200 hover:bg-violet-50/10 bg-transparent text-slate-300"
                >
                  <Truck className="w-8 h-8 text-violet-400" />
                  <span className="font-medium">For Freight Brokers</span>
                  <span className="text-sm opacity-80">Hear load booking demo</span>
                </Button>
                
                <Button 
                  variant="outline" 
                  size="lg"
                  onClick={() => playDemoAudio('realestate')}
                  className="w-full h-auto py-6 flex flex-col items-center gap-3 border-violet-200 hover:bg-violet-50/10 bg-transparent text-slate-300"
                >
                  <Home className="w-8 h-8 text-violet-400" />
                  <span className="font-medium">For Real Estate Agencies</span>
                  <span className="text-sm opacity-80">Listen to property inquiry demo</span>
                </Button>
              </div>
            </div>
          </motion.div>
        </LampContainer>
      </div>

      <Integration />
    </main>
  );
};

export default Index;
