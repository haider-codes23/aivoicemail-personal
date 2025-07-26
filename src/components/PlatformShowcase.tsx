import { motion } from "framer-motion";
export default function PlatformShowcase() {
  return <section className="py-24 sm:py-32 bg-white overflow-hidden">
    <div className="mx-auto max-w-7xl px-6 lg:px-8">
      <motion.div initial={{
        opacity: 0,
        y: 20
      }} whileInView={{
        opacity: 1,
        y: 0
      }} transition={{
        duration: 0.8
      }} className="mx-auto max-w-2xl text-center">
        <h2 className="text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">So Much Better Than Voicemail</h2>
        <p className="mt-6 text-lg leading-8 text-slate-600">Build an AI that picks up the call when you miss it.</p>
      </motion.div>

      <div className="mx-auto mt-16 max-w-6xl space-y-24">
        <motion.div initial={{
          opacity: 0,
          y: 30
        }} whileInView={{
          opacity: 1,
          y: 0
        }} transition={{
          duration: 0.8,
          delay: 0.1
        }} className="flex flex-col gap-6">
          <img src="/lovable-uploads/5f5ef15f-95b9-4db4-aa69-5e6533b26190.png" alt="AI configuration dashboard" className="w-full h-auto rounded-2xl shadow-xl" />
          <h3 className="text-xl font-semibold text-slate-900 text-center">
            Configure your AI's Capabilities
          </h3>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.2 }}
          className="flex flex-col items-center gap-6"
        >
          <img
            src="/images/image1.png"
            alt="Call transcripts and notifications"
            className="rounded-2xl shadow-xl w-[75%] mx-auto"
          />
          <img
            src="/images/Screenshot_2.png"
            alt="Call transcripts and notifications"
            className="rounded-2xl shadow-xl w-[75%] mx-auto"
          />
        </motion.div>

      </div>
      <div>

      </div>

      <motion.div initial={{
        opacity: 0,
        y: 20
      }} whileInView={{
        opacity: 1,
        y: 0
      }} transition={{
        duration: 0.8,
        delay: 0.3
      }} className="mx-auto mt-16 max-w-2xl text-center">
        <div className="mb-5">
          <h3 className="text-xl font-semibold text-slate-900 text-center">
            Stay in the loop with call transcripts and notifications
          </h3>
        </div>
        <p className="text-slate-600">
          Configure your AI to handle specific business needs, receive SMS notifications for new calls,
          and review detailed call transcripts to stay informed of every customer interaction.
        </p>
      </motion.div>
    </div>
  </section>;
}