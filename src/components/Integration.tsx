
import { motion } from "framer-motion";

export default function Integration() {
  return (
    <section className="py-24 sm:py-32 overflow-hidden">
      <div className="mx-auto max-w-7xl px-6 lg:px-8">
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
          className="mx-auto max-w-2xl text-center"
        >
          <h2 className="text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">Expert Setup & Integration</h2>
          <p className="mt-6 text-lg leading-8 text-slate-600">
            Our dedicated experts handle everything - from configuring your AI assistant to seamlessly integrating with your existing CRM systems.
          </p>
        </motion.div>

        <div className="mx-auto mt-16 max-w-5xl sm:mt-20">
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.2 }}
            className="grid grid-cols-1 gap-16 lg:grid-cols-2"
          >
            <div className="flex flex-col gap-6">
              <div className="glass rounded-2xl p-8">
                <h3 className="text-xl font-semibold text-slate-900 mb-4">Personalized Configuration</h3>
                <ul className="space-y-4 text-slate-600">
                  <li className="flex items-start gap-3">
                    <svg className="h-6 w-6 flex-none text-violet-600" fill="none" viewBox="0 0 24 24" strokeWidth="1.5" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" d="M4.5 12.75l6 6 9-13.5" />
                    </svg>
                    Customized conversation flows
                  </li>
                  <li className="flex items-start gap-3">
                    <svg className="h-6 w-6 flex-none text-violet-600" fill="none" viewBox="0 0 24 24" strokeWidth="1.5" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" d="M4.5 12.75l6 6 9-13.5" />
                    </svg>
                    Industry-specific training
                  </li>
                  <li className="flex items-start gap-3">
                    <svg className="h-6 w-6 flex-none text-violet-600" fill="none" viewBox="0 0 24 24" strokeWidth="1.5" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" d="M4.5 12.75l6 6 9-13.5" />
                    </svg>
                    Voice and personality matching
                  </li>
                </ul>
              </div>

              <div className="glass rounded-2xl p-8">
                <h3 className="text-xl font-semibold text-slate-900 mb-4">Dedicated Support</h3>
                <ul className="space-y-4 text-slate-600">
                  <li className="flex items-start gap-3">
                    <svg className="h-6 w-6 flex-none text-violet-600" fill="none" viewBox="0 0 24 24" strokeWidth="1.5" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" d="M4.5 12.75l6 6 9-13.5" />
                    </svg>
                    Personal implementation expert
                  </li>
                  <li className="flex items-start gap-3">
                    <svg className="h-6 w-6 flex-none text-violet-600" fill="none" viewBox="0 0 24 24" strokeWidth="1.5" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" d="M4.5 12.75l6 6 9-13.5" />
                    </svg>
                    End-to-end setup assistance
                  </li>
                  <li className="flex items-start gap-3">
                    <svg className="h-6 w-6 flex-none text-violet-600" fill="none" viewBox="0 0 24 24" strokeWidth="1.5" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" d="M4.5 12.75l6 6 9-13.5" />
                    </svg>
                    Ongoing optimization
                  </li>
                </ul>
              </div>
            </div>

            <div className="space-y-8">
              <h3 className="text-xl font-semibold text-slate-900">CRM Integrations</h3>
              <p className="text-slate-600">
                Seamlessly connect with your existing systems. We support all major CRMs and can adapt to your specific needs.
              </p>
              
              <div className="grid grid-cols-2 gap-8">
                <motion.div 
                  whileHover={{ scale: 1.05 }}
                  className="glass flex items-center justify-center p-6 rounded-xl"
                >
                  <img
                    src="https://images.unsplash.com/photo-1487058792275-0ad4aaf24ca7"
                    alt="OpenTable Logo"
                    className="h-12 w-auto object-contain grayscale hover:grayscale-0 transition-all"
                  />
                </motion.div>
                <motion.div 
                  whileHover={{ scale: 1.05 }}
                  className="glass flex items-center justify-center p-6 rounded-xl"
                >
                  <img
                    src="https://images.unsplash.com/photo-1486312338219-ce68d2c6f44d"
                    alt="HubSpot Logo"
                    className="h-12 w-auto object-contain grayscale hover:grayscale-0 transition-all"
                  />
                </motion.div>
                <motion.div 
                  whileHover={{ scale: 1.05 }}
                  className="glass flex items-center justify-center p-6 rounded-xl"
                >
                  <img
                    src="https://images.unsplash.com/photo-1519389950473-47ba0277781c"
                    alt="CargoWise Logo"
                    className="h-12 w-auto object-contain grayscale hover:grayscale-0 transition-all"
                  />
                </motion.div>
                <motion.div 
                  whileHover={{ scale: 1.05 }}
                  className="glass flex items-center justify-center p-6 rounded-xl"
                >
                  <img
                    src="https://images.unsplash.com/photo-1486312338219-ce68d2c6f44d"
                    alt="Uber Freight Logo"
                    className="h-12 w-auto object-contain grayscale hover:grayscale-0 transition-all"
                  />
                </motion.div>
              </div>

              <p className="text-sm text-slate-500 text-center mt-8">
                And many more - we can integrate with virtually any CRM system
              </p>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
