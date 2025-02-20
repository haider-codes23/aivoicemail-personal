
import React from "react";
import { Button } from "@/components/ui/button";
import { ArrowRightIcon, MessageSquare, Phone, Globe, Hotel, Truck, Home } from "lucide-react";
import { Icons } from "@/components/ui/icons";
import { Mockup, MockupFrame } from "@/components/ui/mockup";
import { Glow } from "@/components/ui/glow";

export default function Hero() {
  const playDemoAudio = (businessType: string) => {
    // This will be implemented when the MP4 files are uploaded
    console.log(`Playing demo for ${businessType}`);
  };

  return (
    <div className="relative min-h-screen flex items-center justify-center overflow-hidden">
      <div className="absolute inset-0 bg-gradient-to-br from-white via-white to-slate-50 pointer-events-none" />
      
      <div className="container px-4 md:px-6 relative z-10">
        <div className="flex flex-col items-center space-y-4 text-center">
          <div className="space-y-2 animate-fade-in [--animation-delay:200ms]">
            <h1 className="text-3xl font-bold tracking-tighter sm:text-4xl md:text-5xl lg:text-6xl/none">
              Don't Send Your Customers To <span className="text-transparent bg-clip-text bg-gradient-to-r from-violet-500 to-fuchsia-500">Voicemail</span>.<br />
              Send Them To Your <span className="text-transparent bg-clip-text bg-gradient-to-r from-violet-500 to-fuchsia-500">AI Booking Agent</span> Instead.
            </h1>
            <p className="mx-auto max-w-[700px] text-slate-900 md:text-xl">
              Transform your voicemail system into an <span className="text-violet-600 font-medium">intelligent AI assistant</span> that speaks to the caller, makes bookings, takes messages and answers questions 24/7.
            </p>
          </div>
          
          <div className="space-x-4 animate-fade-in [--animation-delay:400ms]">
            <Button size="lg" className="bg-violet-600 hover:bg-violet-700 text-white">
              Get Started
              <ArrowRightIcon className="ml-2 h-4 w-4" />
            </Button>
            <Button variant="outline" size="lg" className="border-violet-200 text-violet-600 hover:bg-violet-50">
              <Icons.gitHub className="mr-2 h-4 w-4" />
              View Demo
            </Button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mt-16 animate-fade-in [--animation-delay:600ms]">
            {features.map((feature, index) => (
              <div
                key={index}
                className="relative group"
              >
                <div className="absolute inset-0 bg-gradient-to-b from-violet-500/5 to-fuchsia-500/5 rounded-xl blur-xl transition-all group-hover:scale-105" />
                <div className="glass relative p-6 rounded-xl bg-white/80 backdrop-blur-xl border border-violet-100 flex flex-col items-center text-center space-y-4 transition-transform group-hover:scale-105">
                  <div className="p-3 rounded-full bg-violet-50">
                    <feature.icon className="w-6 h-6 text-violet-600" />
                  </div>
                  <h3 className="font-semibold text-slate-900">{feature.title}</h3>
                  <p className="text-sm text-slate-700">{feature.description}</p>
                </div>
              </div>
            ))}
          </div>

          <div className="w-full max-w-4xl mt-16 space-y-8 animate-fade-in [--animation-delay:800ms]">
            <h2 className="text-2xl font-semibold text-slate-900">
              Hear Our AI Assistant in Action
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <Button 
                variant="outline" 
                size="lg"
                onClick={() => playDemoAudio('hospitality')}
                className="w-full h-auto py-6 flex flex-col items-center gap-3 border-violet-200 hover:bg-violet-50"
              >
                <Hotel className="w-8 h-8 text-violet-600" />
                <span className="text-slate-900 font-medium">Hospitality Demo</span>
                <span className="text-sm text-slate-600">Listen to hotel booking demo</span>
              </Button>
              
              <Button 
                variant="outline" 
                size="lg"
                onClick={() => playDemoAudio('freight')}
                className="w-full h-auto py-6 flex flex-col items-center gap-3 border-violet-200 hover:bg-violet-50"
              >
                <Truck className="w-8 h-8 text-violet-600" />
                <span className="text-slate-900 font-medium">Freight Broker Demo</span>
                <span className="text-sm text-slate-600">Hear load booking demo</span>
              </Button>
              
              <Button 
                variant="outline" 
                size="lg"
                onClick={() => playDemoAudio('realestate')}
                className="w-full h-auto py-6 flex flex-col items-center gap-3 border-violet-200 hover:bg-violet-50"
              >
                <Home className="w-8 h-8 text-violet-600" />
                <span className="text-slate-900 font-medium">Real Estate Demo</span>
                <span className="text-sm text-slate-600">Listen to property inquiry demo</span>
              </Button>
            </div>
          </div>

          <div className="relative w-full max-w-5xl mt-16">
            <MockupFrame className="animate-appear opacity-0 delay-700">
              <Mockup type="responsive">
                <div className="aspect-video bg-gradient-to-br from-violet-50 to-fuchsia-50 rounded-md" />
              </Mockup>
            </MockupFrame>
            <Glow variant="top" className="animate-appear-zoom opacity-0 delay-1000" />
          </div>
        </div>
      </div>
    </div>
  );
}

const features = [
  {
    icon: MessageSquare,
    title: "Smart Message Taking",
    description: "AI-powered system that understands context and captures every detail accurately.",
  },
  {
    icon: Phone,
    title: "Intelligent Call Routing",
    description: "Seamlessly forward calls to the right person based on context and availability.",
  },
  {
    icon: Globe,
    title: "24/7 Availability",
    description: "Never miss a business opportunity with round-the-clock call handling.",
  },
];
