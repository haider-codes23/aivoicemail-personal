import React from "react";
import { Button } from "@/components/ui/button";
import { ArrowRightIcon, Calendar, Briefcase, Shield, ChevronDown } from "lucide-react";
import { Mockup, MockupFrame } from "@/components/ui/mockup";
import { Glow } from "@/components/ui/glow";
import Navbar from "@/components/navbar/Navbar";
import { useNavigate } from "react-router-dom";
import BusinessSlider from "./BusinessSlider";
import HeroNew from "./theme/HeroNew";
import Points from "./theme/Points";
import Interview from "./theme/Interview";
import Mobile from "./theme/Mobile";
import AutoRecording from "./theme/AutoRecording";
import Communication from "./theme/Communication";

export default function Hero() {
  const navigate = useNavigate();

  const scrollToInterview = () => {
    const interviewSection = document.querySelector('#interview-section');
    interviewSection?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <div className="min-h-screen">
      <Navbar />
      <HeroNew />

      <section>
        <div className="flex justify-center" >
          <img src="/images/sound_waves.png" alt="Decorative frame" />
        </div>
      </section>

      <Points />

      {/* Interview Aani Yourself Section */}
      <Interview />

      {/* Business Categories Slider Section */}
      <BusinessSlider />

      {/* Aani Receptionist Section */}
      <section className="py-20 px-4 bg-white">
        <div className="max-w-5xl mx-auto">
          <div className="flex flex-col gap-4 md:gap-6">
            {/* First Line: ääni + receptionist with gradient */}
            <div className="flex items-center gap-4 md:gap-6 ml-[65px]">
              <img
                src="https://api.builder.io/api/v1/image/assets/TEMP/4a348075281d233ce4c106c0a561938c16a8158a?width=258"
                alt="Aani Logo"
                className="w-[80px] h-[52px] md:w-[129px] md:h-[83px] object-contain"
              />
              <h1 className="text-4xl md:text-5xl lg:text-[64px] font-bold bg-gradient-to-r from-[#A347DD] via-[#EC407A] to-[#FF9800] text-transparent bg-clip-text">
                receptionist
              </h1>
            </div>

            {/* Second Line: "will get you" */}
            <h2 className="text-4xl md:text-5xl lg:text-[64px] font-poppins font-bold leading-[130%] text-[#171918] text-center">
              will get you
            </h2>

            {/* Third Line: "more customers" */}
            <h2 className="text-4xl md:text-5xl lg:text-[64px] font-poppins font-bold leading-[130%] text-[#171918] text-end mr-6">
              more customers
            </h2>
          </div>
        </div>
      </section>


      {/* Language/Mobile Section */}
      <Mobile />

      {/* Audio Recording Section */}
      <AutoRecording />

      {/* Seamless Communication Section */}
      <Communication />

      {/* Features Preview */}
      {/* <section className="py-16 px-4 bg-white/50">
        <div className="max-w-7xl mx-auto">
          <div className="grid md:grid-cols-3 gap-8">
            <div className="text-center p-8 bg-white rounded-xl shadow-sm border border-gray-100 hover:shadow-lg transition-shadow">
              <div className="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-6">
                <svg className="w-8 h-8 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                </svg>
              </div>
              <h3 className="text-xl font-semibold text-gray-900 mb-4">Powerful Solutions</h3>
              <p className="text-gray-600">
                Access cutting-edge solutions designed to meet your specific needs and drive results.
              </p>
            </div>

            <div className="text-center p-8 bg-white rounded-xl shadow-sm border border-gray-100 hover:shadow-lg transition-shadow">
              <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-6">
                <svg className="w-8 h-8 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              </div>
              <h3 className="text-xl font-semibold text-gray-900 mb-4">Advanced Features</h3>
              <p className="text-gray-600">
                Explore innovative features that enhance productivity and streamline your workflow.
              </p>
            </div>

            <div className="text-center p-8 bg-white rounded-xl shadow-sm border border-gray-100 hover:shadow-lg transition-shadow">
              <div className="w-16 h-16 bg-purple-100 rounded-full flex items-center justify-center mx-auto mb-6">
                <svg className="w-8 h-8 text-purple-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M18.364 5.636l-3.536 3.536m0 5.656l3.536 3.536M9.172 9.172L5.636 5.636m3.536 9.192L5.636 18.364M12 2.25a9.75 9.75 0 109.75 9.75A9.75 9.75 0 0012 2.25z" />
                </svg>
              </div>
              <h3 className="text-xl font-semibold text-gray-900 mb-4">24/7 Support</h3>
              <p className="text-gray-600">
                Get assistance whenever you need it with our dedicated support team always ready to help.
              </p>
            </div>
          </div>
        </div>
      </section> */}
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
