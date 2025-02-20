
import Navbar from "@/components/navbar/Navbar";
import { motion } from "framer-motion";
import { PhoneCall, Settings, UserCheck } from "lucide-react";

export default function Features() {
  const features = [
    {
      id: "integrations",
      icon: null,
      title: "Integrates with Booking Systems",
      description: "Seamlessly connect your AI assistant with your existing booking systems and CRM platforms. We support integration with major platforms like OpenTable, HubSpot, and CargoWise, ensuring your business processes remain streamlined.",
      details: [
        "Direct integration with major booking platforms",
        "Real-time synchronization with your CRM",
        "Automated appointment scheduling",
        "Secure data handling and transfer"
      ],
      customContent: (
        <div className="grid grid-cols-2 gap-4">
          <motion.div 
            whileHover={{ scale: 1.05 }}
            className="glass flex items-center justify-center p-4 rounded-xl"
          >
            <img
              src="/lovable-uploads/3a5059f9-7718-4187-a506-dd90a21f8730.png"
              alt="OpenTable Logo"
              className="h-10 w-auto object-contain"
            />
          </motion.div>
          <motion.div 
            whileHover={{ scale: 1.05 }}
            className="glass flex items-center justify-center p-4 rounded-xl"
          >
            <img
              src="/lovable-uploads/015e66ef-02d5-4482-9f52-07936b88f0e6.png"
              alt="HubSpot Logo"
              className="h-10 w-auto object-contain"
            />
          </motion.div>
          <motion.div 
            whileHover={{ scale: 1.05 }}
            className="glass flex items-center justify-center p-4 rounded-xl"
          >
            <img
              src="/lovable-uploads/cae02891-984b-4cb9-b369-63f2fd26cadf.png"
              alt="CargoWise Logo"
              className="h-16 w-auto object-contain"
            />
          </motion.div>
          <motion.div 
            whileHover={{ scale: 1.05 }}
            className="glass flex items-center justify-center p-4 rounded-xl bg-slate-50"
          >
            <span className="text-sm text-slate-600">and many more...</span>
          </motion.div>
        </div>
      )
    },
    {
      id: "availability",
      icon: <PhoneCall className="size-8" />,
      title: "Never Miss a Call",
      description: "Ensure 24/7 availability for your customers with our AI assistant. Every inquiry is handled promptly, qualifying leads and capturing opportunities around the clock.",
      details: [
        "24/7 response capability",
        "Instant lead qualification",
        "Multiple language support",
        "Seamless handoff to human agents when needed"
      ],
      customContent: (
        <div className="overflow-hidden rounded-xl">
          <img
            src="/lovable-uploads/15379b12-f6c9-40b7-bc9e-18b0869453b8.png"
            alt="Professional handling multiple calls"
            className="w-full h-full object-cover"
          />
        </div>
      )
    },
    {
      id: "configuration",
      icon: <Settings className="size-8" />,
      title: "Configured To Your Business",
      description: "Your AI assistant is meticulously configured to match your business needs. From voice and language selection to custom conversation pathways, we ensure your virtual agent represents your brand perfectly.",
      details: [
        "Customized voice and personality",
        "Industry-specific conversation flows",
        "Branded communication style",
        "Tailored response patterns"
      ]
    },
    {
      id: "implementation",
      icon: <UserCheck className="size-8" />,
      title: "Expert Managed Implementation",
      description: "Work directly with our implementation experts who guide you through the entire setup process. From initial configuration to ongoing optimization, we ensure your AI assistant performs at its best.",
      details: [
        "Dedicated implementation specialist",
        "Comprehensive onboarding process",
        "Performance monitoring and optimization",
        "Ongoing support and updates"
      ]
    }
  ];

  return (
    <div className="min-h-screen">
      <Navbar />
      <div className="pt-28 pb-16">
        <div className="container">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="max-w-3xl mx-auto text-center mb-16"
          >
            <h1 className="text-4xl font-bold tracking-tight text-gray-900 sm:text-5xl">
              Drive Revenue By Turning Missed Calls into Bookings
            </h1>
            <p className="mt-6 text-lg leading-8 text-gray-600">
              Discover how our AI assistant transforms your business operations with these powerful features
            </p>
          </motion.div>

          <div className="space-y-32">
            {features.map((feature, index) => (
              <motion.section
                key={feature.id}
                id={feature.id}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5 }}
                viewport={{ once: true }}
                className="scroll-mt-28"
              >
                <div className={`grid gap-8 items-center ${index % 2 === 0 ? 'lg:grid-cols-[2fr,1fr]' : 'lg:grid-cols-[1fr,2fr]'}`}>
                  <div className={index % 2 === 0 ? 'order-1' : 'order-1 lg:order-2'}>
                    <div className="flex items-center gap-4 mb-4">
                      <div className="p-2 rounded-lg bg-violet-100 text-violet-600">
                        {feature.icon}
                      </div>
                      <h2 className="text-2xl font-bold tracking-tight text-gray-900 sm:text-3xl">
                        {feature.title}
                      </h2>
                    </div>
                    <p className="mt-6 text-lg leading-8 text-gray-600">
                      {feature.description}
                    </p>
                    <ul className="mt-8 space-y-3">
                      {feature.details.map((detail, i) => (
                        <li key={i} className="flex gap-3 items-center text-gray-600">
                          <svg className="h-5 w-5 flex-none text-violet-600" fill="none" viewBox="0 0 24 24" strokeWidth="1.5" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" d="M4.5 12.75l6 6 9-13.5" />
                          </svg>
                          {detail}
                        </li>
                      ))}
                    </ul>
                  </div>
                  <div className={`glass rounded-2xl p-8 ${index % 2 === 0 ? 'order-2' : 'order-2 lg:order-1'}`}>
                    {feature.customContent ? (
                      feature.customContent
                    ) : (
                      <div className="aspect-square rounded-xl bg-gradient-to-br from-violet-50 to-violet-100 flex items-center justify-center">
                        <div className="text-violet-600 size-24">
                          {feature.icon}
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              </motion.section>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
