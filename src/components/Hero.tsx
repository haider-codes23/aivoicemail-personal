
import { Button } from "@/components/ui/button";
import { ArrowRightIcon, MessageSquare, Phone, Globe } from "lucide-react";
import { Icons } from "@/components/ui/icons";
import { Mockup, MockupFrame } from "@/components/ui/mockup";
import { Glow } from "@/components/ui/glow";

export default function Hero() {
  return (
    <div className="relative min-h-screen flex items-center justify-center overflow-hidden">
      <div className="absolute inset-0 bg-gradient-to-br from-slate-900/10 via-slate-800/10 to-slate-900/5 pointer-events-none" />
      
      <div className="container px-4 md:px-6 relative z-10">
        <div className="flex flex-col items-center space-y-4 text-center">
          <div className="space-y-2 animate-fade-in [--animation-delay:200ms]">
            <h1 className="text-3xl font-bold tracking-tighter sm:text-4xl md:text-5xl lg:text-6xl/none bg-gradient-to-br from-slate-200 to-slate-400 bg-clip-text text-transparent">
              Never Miss Another Call
            </h1>
            <p className="mx-auto max-w-[700px] text-slate-400 md:text-xl">
              Transform your message bank into an intelligent AI assistant that handles calls, books appointments, and answers questions 24/7.
            </p>
          </div>
          
          <div className="space-x-4 animate-fade-in [--animation-delay:400ms]">
            <Button size="lg" className="bg-slate-200 hover:bg-slate-300 text-slate-900">
              Get Started
              <ArrowRightIcon className="ml-2 h-4 w-4" />
            </Button>
            <Button variant="outline" size="lg" className="border-slate-700 text-slate-300 hover:bg-slate-800/50">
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
                <div className="absolute inset-0 bg-gradient-to-b from-slate-800/50 to-slate-900/50 rounded-xl blur-xl transition-all group-hover:scale-105" />
                <div className="glass relative p-6 rounded-xl bg-slate-900/40 backdrop-blur-xl border border-slate-700/50 flex flex-col items-center text-center space-y-4 transition-transform group-hover:scale-105">
                  <div className="p-3 rounded-full bg-slate-800">
                    {React.cloneElement(feature.icon, { className: "w-6 h-6 text-slate-200" })}
                  </div>
                  <h3 className="font-semibold text-slate-200">{feature.title}</h3>
                  <p className="text-sm text-slate-400">{feature.description}</p>
                </div>
              </div>
            ))}
          </div>

          <div className="relative w-full max-w-5xl mt-16">
            <MockupFrame className="animate-appear opacity-0 delay-700">
              <Mockup type="responsive">
                <div className="aspect-video bg-gradient-to-br from-slate-800/30 to-slate-900/30 rounded-md" />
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
    icon: <MessageSquare className="w-6 h-6" />,
    title: "Smart Message Taking",
    description: "AI-powered system that understands context and captures every detail accurately.",
  },
  {
    icon: <Phone className="w-6 h-6" />,
    title: "Intelligent Call Routing",
    description: "Seamlessly forward calls to the right person based on context and availability.",
  },
  {
    icon: <Globe className="w-6 h-6" />,
    title: "24/7 Availability",
    description: "Never miss a business opportunity with round-the-clock call handling.",
  },
];
