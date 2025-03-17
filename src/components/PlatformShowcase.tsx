
import { motion } from "framer-motion";

export default function PlatformShowcase() {
  return (
    <section className="py-24 sm:py-32 bg-white overflow-hidden">
      <div className="mx-auto max-w-7xl px-6 lg:px-8">
        <motion.div 
          initial={{ opacity: 0, y: 20 }} 
          whileInView={{ opacity: 1, y: 0 }} 
          transition={{ duration: 0.8 }}
          className="mx-auto max-w-2xl text-center"
        >
          <h2 className="text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
            A Complete Platform for Your AI Voicemail
          </h2>
          <p className="mt-6 text-lg leading-8 text-slate-600">
            Our intuitive dashboard gives you full control over your AI assistant with detailed analytics and real-time transcripts
          </p>
        </motion.div>

        <div className="mx-auto mt-16 grid max-w-5xl grid-cols-1 gap-8 lg:gap-16 sm:mt-20 lg:grid-cols-2">
          <motion.div 
            initial={{ opacity: 0, x: -20 }}
            whileInView={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.8, delay: 0.1 }}
            className="flex flex-col gap-6"
          >
            <div className="glass rounded-2xl p-4 md:p-6 shadow-lg overflow-hidden">
              <img 
                src="/lovable-uploads/5f5ef15f-95b9-4db4-aa69-5e6533b26190.png" 
                alt="AI configuration dashboard" 
                className="w-full h-auto rounded-lg"
              />
            </div>
            <h3 className="text-xl font-semibold text-slate-900 text-center">
              Configure your AI's Capabilities
            </h3>
          </motion.div>

          <motion.div 
            initial={{ opacity: 0, x: 20 }}
            whileInView={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.8, delay: 0.2 }}
            className="flex flex-col gap-6"
          >
            <div className="glass rounded-2xl p-4 md:p-6 shadow-lg overflow-hidden">
              <img 
                src="/lovable-uploads/40b48f1a-4623-47e4-ade6-82e747b82cb4.png" 
                alt="Call transcripts and notifications" 
                className="w-full h-auto rounded-lg"
              />
            </div>
            <h3 className="text-xl font-semibold text-slate-900 text-center">
              Stay in the loop with call transcripts and notifications
            </h3>
          </motion.div>
        </div>

        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.3 }}
          className="mx-auto mt-16 max-w-2xl text-center"
        >
          <p className="text-slate-600">
            Configure your AI to handle specific business needs, receive SMS notifications for new calls, 
            and review detailed call transcripts to stay informed of every customer interaction.
          </p>
        </motion.div>
      </div>
    </section>
  );
}
