
import React from "react";
import { Button } from "@/components/ui/button";
import { ArrowRightIcon, Briefcase, Shield, ChevronDown } from "lucide-react";
import { Mockup, MockupFrame } from "@/components/ui/mockup";
import { Glow } from "@/components/ui/glow";
import Navbar from "@/components/navbar/Navbar";

export default function Hero() {
  const scrollToInterview = () => {
    const interviewSection = document.querySelector('#interview-section');
    interviewSection?.scrollIntoView({ behavior: 'smooth' });
  };

  return <div className="relative min-h-screen flex items-center justify-center overflow-hidden">
      <div className="absolute inset-0 bg-gradient-to-br from-white via-white to-slate-50 pointer-events-none" />
      
      <Navbar />
      
      <div className="container px-4 md:px-6 relative z-10 mt-16">
        <div className="flex flex-col items-center space-y-12">
          <div className="space-y-6 animate-fade-in [--animation-delay:200ms]">
            <h1 className="text-3xl font-bold tracking-tighter sm:text-4xl lg:text-6xl/none leading-relaxed md:text-5xl">
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-violet-500 to-fuchsia-500">Stop Losing Customers</span> to Missed Calls.<br />
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-violet-500 to-fuchsia-500">Take Bookings 24/7</span> with an AI Voicemail Replacement.
            </h1>
            <p className="mx-auto max-w-[700px] text-slate-900 md:text-xl">
              Turn missed calls into <span className="text-violet-600 font-medium">more bookings</span> with an AI Voicemail system that speaks to the caller, takes bookings and handles the call just like you would.
            </p>
          </div>
          
          <div className="animate-fade-in [--animation-delay:400ms] relative z-20">
            <Button size="lg" className="bg-violet-600 hover:bg-violet-700 text-white relative z-20 cursor-pointer" onClick={() => window.open('https://calendar.app.google/PXnpADTRpv79sxG59', '_blank')}>
              Get Started
              <ArrowRightIcon className="ml-2 h-4 w-4" />
            </Button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mt-16 animate-fade-in [--animation-delay:600ms] relative z-30">
            {features.map((feature, index) => <div key={index} className="relative group">
                <div className="absolute inset-0 bg-gradient-to-b from-violet-500/5 to-fuchsia-500/5 rounded-xl blur-xl transition-all group-hover:scale-105" />
                <div className="relative p-6 rounded-xl bg-white shadow-lg border border-violet-100 flex flex-col items-center text-center space-y-4 transition-transform group-hover:scale-105">
                  {feature.isIntegration ? (
                    <div className="flex items-center justify-center space-x-4 mb-2">
                      <img src="/lovable-uploads/015e66ef-02d5-4482-9f52-07936b88f0e6.png" alt="OpenTable" className="h-6 w-auto object-contain" />
                      <img src="/lovable-uploads/3a5059f9-7718-4187-a506-dd90a21f8730.png" alt="Cargowise" className="h-6 w-auto object-contain" />
                      <img src="/lovable-uploads/f8169f81-5efb-4871-b9d8-de2aef806a20.png" alt="Hubspot" className="h-6 w-auto object-contain" />
                    </div>
                  ) : (
                    <div className="p-3 rounded-full bg-violet-50">
                      <feature.icon className="w-6 h-6 text-violet-600" />
                    </div>
                  )}
                  <h3 className="font-semibold text-slate-900">{feature.title}</h3>
                  <p className="text-sm text-slate-700">{feature.description}</p>
                </div>
              </div>)}
          </div>

          <div className="relative w-full max-w-5xl mt-16 z-10">
            <MockupFrame className="animate-appear opacity-0 delay-700">
              <Mockup type="responsive">
                <div className="aspect-video bg-gradient-to-br from-violet-50 to-fuchsia-50 rounded-md" />
              </Mockup>
            </MockupFrame>
            <Glow variant="top" className="animate-appear-zoom opacity-0 delay-1000" />
          </div>

          <button onClick={scrollToInterview} className="group flex flex-col items-center space-y-2 text-slate-600 hover:text-violet-600 transition-colors duration-200 animate-fade-in [--animation-delay:800ms] cursor-pointer">
            <span className="text-sm font-medium">Learn More</span>
            <ChevronDown className="w-5 h-5 animate-bounce" />
          </button>
        </div>
      </div>
    </div>;
}

const features = [
  {
    icon: Briefcase,
    title: "Expert Managed Implementation",
    description: "Professional setup and configuration ensuring your system works perfectly from day one."
  },
  {
    isIntegration: true,
    title: "Integrates with Bookings Systems",
    description: "Seamlessly connects with your existing scheduling software to manage appointments efficiently."
  },
  {
    icon: Shield,
    title: "Anti-Hallucination Conversation Guardrails",
    description: "Advanced AI safety measures ensuring accurate and reliable communication with your customers."
  }
];
