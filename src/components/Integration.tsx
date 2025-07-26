import { motion } from "framer-motion";
export default function Integration() {
  return <section className="py-24 sm:py-32 overflow-hidden">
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
        <h2 className="text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">Expert Setup & Integration</h2>
        <p className="mt-6 text-lg leading-8 text-slate-600">
          Our dedicated experts handle everything - from configuring your AI assistant to seamlessly integrating with your existing CRM systems.
        </p>
      </motion.div>

      <div className="mx-auto mt-16 max-w-5xl sm:mt-20">
        <motion.div initial={{
          opacity: 0,
          y: 20
        }} whileInView={{
          opacity: 1,
          y: 0
        }} transition={{
          duration: 0.8,
          delay: 0.2
        }} className="grid grid-cols-1 gap-16 lg:grid-cols-2">
          <div className="flex flex-col gap-6">
            <div className="glass rounded-2xl p-8">
              <h3 className="text-xl font-semibold text-slate-900 mb-4">Personalized Configuration</h3>
              <ul className="space-y-4 text-slate-600">
                <li className="flex items-start gap-3">
                  <svg
                    className="h-6 w-6 flex-none text-[#0089dc]"
                    fill="none"
                    viewBox="0 0 24 24"
                    strokeWidth="1.5"
                    stroke="currentColor"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      d="M4.5 12.75l6 6 9-13.5"
                    />
                  </svg>

                  Customized conversation flows
                </li>
                <li className="flex items-start gap-3">
                  <svg
                    className="h-6 w-6 flex-none text-[#0089dc]"
                    fill="none"
                    viewBox="0 0 24 24"
                    strokeWidth="1.5"
                    stroke="currentColor"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      d="M4.5 12.75l6 6 9-13.5"
                    />
                  </svg>

                  Industry-specific training
                </li>
                <li className="flex items-start gap-3">
                  <svg
                    className="h-6 w-6 flex-none text-[#0089dc]"
                    fill="none"
                    viewBox="0 0 24 24"
                    strokeWidth="1.5"
                    stroke="currentColor"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      d="M4.5 12.75l6 6 9-13.5"
                    />
                  </svg>

                  Voice and personality matching
                </li>
              </ul>
            </div>

            <div className="glass rounded-2xl p-8">
              <h3 className="text-xl font-semibold text-slate-900 mb-4">Dedicated Support</h3>
              <ul className="space-y-4 text-slate-600">
                <li className="flex items-start gap-3">
                  <svg
                    className="h-6 w-6 flex-none text-[#0089dc]"
                    fill="none"
                    viewBox="0 0 24 24"
                    strokeWidth="1.5"
                    stroke="currentColor"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      d="M4.5 12.75l6 6 9-13.5"
                    />
                  </svg>

                  Personal implementation expert
                </li>
                <li className="flex items-start gap-3">
                  <svg
                    className="h-6 w-6 flex-none text-[#0089dc]"
                    fill="none"
                    viewBox="0 0 24 24"
                    strokeWidth="1.5"
                    stroke="currentColor"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      d="M4.5 12.75l6 6 9-13.5"
                    />
                  </svg>

                  End-to-end setup assistance
                </li>
                <li className="flex items-start gap-3">
                  <svg
                    className="h-6 w-6 flex-none text-[#0089dc]"
                    fill="none"
                    viewBox="0 0 24 24"
                    strokeWidth="1.5"
                    stroke="currentColor"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      d="M4.5 12.75l6 6 9-13.5"
                    />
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
              <a href="https://www.opentable.com/" target="_blank" rel="noopener noreferrer">
                <motion.div
                  whileHover={{ scale: 1.05 }}
                  className="glass flex items-center justify-center p-3 rounded-xl"
                >
                  <img
                    src="/lovable-uploads/3a5059f9-7718-4187-a506-dd90a21f8730.png"
                    alt="OpenTable Logo"
                    className="w-auto object-contain"
                  />
                </motion.div>
              </a>
              <a href="https://www.hubspot.com/" target="_blank" rel="noopener noreferrer">
                <motion.div whileHover={{
                  scale: 1.05
                }} className="glass flex items-center justify-center p-3 rounded-xl">
                  <img src="/lovable-uploads/015e66ef-02d5-4482-9f52-07936b88f0e6.png" alt="HubSpot Logo" className="w-auto object-contain" />
                </motion.div>
              </a>
              <a href="https://www.cargowise.com/" target="_blank" rel="noopener noreferrer">
                <motion.div whileHover={{
                  scale: 1.05
                }} className="glass flex items-center justify-center p-3 rounded-xl">
                  <img src="/images/cargowise.png" alt="CargoWise Logo" className="w-auto object-contain" />
                </motion.div>
              </a>
              <a href="https://www.notion.com/" target="_blank" rel="noopener noreferrer">
                <motion.div whileHover={{
                  scale: 1.05
                }} className="glass flex items-center justify-center p-6 rounded-xl bg-slate-50">
                  <img src="/images/notion-logo.png" alt="Notion Logo" className="w-auto object-contain" />
                </motion.div>
              </a>
            </div>

            <p className="text-sm text-slate-500 text-center mt-8">Have an internal system? We'll build a custom integration.</p>
          </div>
        </motion.div>
      </div>
    </div>
  </section>;
}