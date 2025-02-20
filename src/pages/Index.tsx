
import Hero from "@/components/Hero";
import { LampContainer } from "@/components/ui/lamp";
import ContactForm from "@/components/ContactForm";
import Pricing from "@/components/Pricing";
import { motion } from "framer-motion";

const Index = () => {
  return (
    <main className="min-h-screen">
      <Hero />
      
      <LampContainer>
        <motion.div
          initial={{ opacity: 0.5, y: 100 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{
            delay: 0.3,
            duration: 0.8,
            ease: "easeInOut",
          }}
          className="flex flex-col items-center space-y-8"
        >
          <h2 className="bg-gradient-to-br from-slate-300 to-slate-500 py-4 bg-clip-text text-center text-4xl font-medium tracking-tight text-transparent md:text-7xl">
            Try Our AI Assistant Today
          </h2>
          <ContactForm />
        </motion.div>
      </LampContainer>

      <Pricing />
    </main>
  );
};

export default Index;
