
import { Check } from "lucide-react";
import { Button } from "@/components/ui/button";
import { motion } from "framer-motion";

const plans = [
  {
    name: "Starter",
    price: "$99",
    features: [
      "24/7 AI Call Handling",
      "Basic Call Routing",
      "Simple Message Taking",
      "Email Notifications",
    ],
  },
  {
    name: "Professional",
    price: "$199",
    features: [
      "Everything in Starter",
      "Advanced Call Routing",
      "CRM Integration",
      "Custom Voice Options",
      "Priority Support",
    ],
  },
  {
    name: "Enterprise",
    price: "Custom",
    features: [
      "Everything in Professional",
      "Dedicated Account Manager",
      "Custom AI Training",
      "Advanced Analytics",
      "API Access",
    ],
  },
];

export default function Pricing() {
  return (
    <div className="py-24 sm:py-32">
      <div className="mx-auto max-w-7xl px-6 lg:px-8">
        <div className="mx-auto max-w-2xl sm:text-center">
          <h2 className="text-3xl font-bold tracking-tight text-gray-900 sm:text-4xl">Simple, transparent pricing</h2>
          <p className="mt-6 text-lg leading-8 text-gray-600">
            Choose the perfect plan for your business needs
          </p>
        </div>
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="mx-auto mt-16 grid max-w-lg grid-cols-1 gap-6 sm:mt-20 lg:mx-0 lg:max-w-none lg:grid-cols-3"
        >
          {plans.map((plan) => (
            <div
              key={plan.name}
              className="glass p-8 sm:p-10"
            >
              <h3 className="text-2xl font-bold tracking-tight text-gray-900">{plan.name}</h3>
              <p className="mt-6 flex items-baseline gap-x-1">
                <span className="text-4xl font-bold tracking-tight text-gray-900">{plan.price}</span>
                {plan.price !== "Custom" && <span className="text-sm font-semibold leading-6 text-gray-600">/month</span>}
              </p>
              <Button className="mt-6 w-full bg-primary hover:bg-primary/90">Get started</Button>
              <ul role="list" className="mt-8 space-y-3 text-sm leading-6 text-gray-600">
                {plan.features.map((feature) => (
                  <li key={feature} className="flex gap-x-3">
                    <Check className="h-6 w-5 flex-none text-primary" />
                    {feature}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </motion.div>
      </div>
    </div>
  );
}
