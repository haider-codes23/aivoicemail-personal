
import React from "react";
import { Button } from "@/components/ui/button";
import { ArrowRightIcon, Calendar, Briefcase, Shield, ChevronDown } from "lucide-react";
import { Mockup, MockupFrame } from "@/components/ui/mockup";
import { Glow } from "@/components/ui/glow";
import Navbar from "@/components/navbar/Navbar";

export default function Hero() {
  const scrollToInterview = () => {
    const interviewSection = document.querySelector('#interview-section');
    interviewSection?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <div className="relative w-full">
      <div className="absolute inset-0 bg-gradient-to-br from-white via-white to-slate-50 pointer-events-none" />
      
      <Navbar />
      
      <div className="container px-4 md:px-6 relative z-10 py-8 md:py-12 lg:py-20">
        <div className="flex flex-col items-center space-y-8 max-w-6xl mx-auto mt-16 md:mt-0">
          <div className="space-y-6 text-center animate-fade-in [--animation-delay:200ms]">
            <h1 className="text-2xl font-bold tracking-tighter sm:text-3xl md:text-5xl lg:text-6xl/none leading-tight">
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-violet-500 to-fuchsia-500">Stop Losing Customers</span> to Missed Calls.<br />
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-violet-500 to-fuchsia-500">Take Bookings 24/7</span> with an AI Voicemail Replacement.
            </h1>
            <p className="mx-auto max-w-[700px] text-slate-900 text-base md:text-lg lg:text-xl">
              Turn missed calls into <span className="text-violet-600 font-medium">more bookings</span> with an AI Voicemail system that speaks to the caller, takes bookings and handles the call just like you would.
            </p>
          </div>
          
          <div className="animate-fade-in [--animation-delay:400ms] relative z-20">
            <Button 
              size="lg" 
              className="bg-violet-600 hover:bg-violet-700 text-white relative z-20 cursor-pointer px-8 py-6 text-lg"
              onClick={() => window.open('https://calendar.app.google/PXnpADTRpv79sxG59', '_blank')}
            >
              Get Started
              <ArrowRightIcon className="ml-2 h-5 w-5" />
            </Button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 md:gap-8 w-full animate-fade-in [--animation-delay:600ms] relative z-30">
            {features.map((feature, index) => <div key={index} className="relative group">
                <div className="absolute inset-0 bg-gradient-to-b from-violet-500/5 to-fuchsia-500/5 rounded-xl blur-xl transition-all group-hover:scale-105" />
                <div className="relative p-6 rounded-xl bg-white shadow-lg border border-violet-100 flex flex-col items-center text-center space-y-4 transition-transform group-hover:scale-105 h-full">
                  <div className="p-3 rounded-full bg-violet-50">
                    <feature.icon className="w-6 h-6 text-violet-600" />
                  </div>
                  <h3 className="font-semibold text-slate-900">{feature.title}</h3>
                  <p className="text-sm text-slate-700">{feature.description}</p>
                </div>
              </div>)}
          </div>

          <div className="relative w-full max-w-5xl z-10">
            <MockupFrame className="animate-appear opacity-0 delay-700">
              <Mockup type="responsive">
                <div className="aspect-video bg-gradient-to-br from-violet-50 to-fuchsia-50 rounded-md" />
              </Mockup>
            </MockupFrame>
            <Glow variant="top" className="animate-appear-zoom opacity-0 delay-1000" />
          </div>

          <div className="pb-12">
            <button 
              onClick={scrollToInterview} 
              className="group flex flex-col items-center space-y-2 text-slate-600 hover:text-violet-600 transition-colors duration-200 animate-fade-in [--animation-delay:800ms] cursor-pointer py-4"
            >
              <span className="text-sm font-medium">Learn More</span>
              <ChevronDown className="w-5 h-5 animate-bounce" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

const features = [
  {
    icon: Calendar,
    title: "Integrates with Bookings Systems",
    description: "Seamlessly connects with your existing scheduling software to manage appointments efficiently."
  },
  {
    icon: Briefcase,
    title: "Expert Managed Implementation",
    description: "Professional setup and configuration ensuring your system works perfectly from day one."
  },
  {
    icon: Shield,
    title: "Anti-Hallucination Conversation Guardrails",
    description: "Advanced AI safety measures ensuring accurate and reliable communication with your customers."
  }
];
