
import Hero from "@/components/Hero";
import { LampContainer } from "@/components/ui/lamp";
import ContactForm from "@/components/ContactForm";
import Integration from "@/components/Integration";
import { motion } from "framer-motion";

const Index = () => {
  return <main className="min-h-screen">
      <Hero />
      
      <LampContainer>
        <motion.div initial={{
        opacity: 0.5,
        y: 100
      }} whileInView={{
        opacity: 1,
        y: 0
      }} transition={{
        delay: 0.3,
        duration: 0.8,
        ease: "easeInOut"
      }} className="flex flex-col items-center space-y-8">
          <h2 className="bg-gradient-to-br from-slate-300 to-slate-500 py-4 bg-clip-text text-center text-4xl font-medium tracking-tight text-transparent md:text-7xl">Interview Cheslin Yourself:</h2>
          <ContactForm />
          <p className="text-slate-300 text-lg italic">Don't send your customers to voicemail. Send them to your AI receptionist instead.</p>
        </motion.div>
      </LampContainer>

      <Integration />
    </main>;
};

export default Index;
