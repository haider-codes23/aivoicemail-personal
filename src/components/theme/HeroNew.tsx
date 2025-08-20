import React from "react";
import Navbar from "../navbar/Navbar";

export default function HeroNew() {
  {/* Hero Section */ }
  return (
    <div>
      <Navbar />
      <section className="relative h-[602px] overflow-hidden">
        {/* Background Image */}
        <img
          src="https://api.builder.io/api/v1/image/assets/TEMP/b4badf913347d35b7cf79d99f2ff0213ce542880?width=2880"
          alt="Starry night sky background"
          className="absolute inset-0 w-full h-full object-cover opacity-40"
          style={{ mixBlendMode: 'difference' }}
        />

        {/* Left Decorative SVG */}
        {/* Left SVG Decorative Element */}
        <div className="absolute left-4 lg:left-[76px] top-1/2 transform -translate-y-1/2">
          <svg
            width="80" height="85" // <-- Mobile sizes
            viewBox="0 0 149 159"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            className="w-[80px] h-[85px] lg:w-[149px] lg:h-[159px]" // Tailwind responsive control
          >
            <g clipPath="url(#clip0_216_2634)">
              <path d="M0 -0.00012207L29.4708 159.012L61.4224 85.7942L0 -0.00012207Z" fill="url(#paint0_linear_216_2634)" />
              <path d="M61.4224 85.7942L149 72.9418L0 -0.00012207L61.4224 85.7942Z" fill="url(#paint1_radial_216_2634)" />
              <path d="M29.4707 159.012L149 72.9418L61.4223 85.7942L29.4707 159.012Z" fill="url(#paint2_linear_216_2634)" />
            </g>
            <defs>
              <linearGradient id="paint0_linear_216_2634" x1="-3.59744" y1="87.5947" x2="50.6144" y2="62.8163" gradientUnits="userSpaceOnUse">
                <stop stopColor="#00429D" />
                <stop offset="1" stopColor="#64A5FF" />
              </linearGradient>
              <radialGradient id="paint1_radial_216_2634" cx="0" cy="0" r="1" gradientUnits="userSpaceOnUse" gradientTransform="translate(74.0603 36.0587) rotate(-24.8892) scale(67.2405 54.8209)">
                <stop stopColor="#EEF5FF" />
                <stop offset="0.25" stopColor="#EAF3FF" />
                <stop offset="0.51" stopColor="#DDEBFF" />
                <stop offset="0.77" stopColor="#C8DFFF" />
                <stop offset="1" stopColor="#B0D1FF" />
              </radialGradient>
              <linearGradient id="paint2_linear_216_2634" x1="18.0038" y1="134.856" x2="149.703" y2="74.6604" gradientUnits="userSpaceOnUse">
                <stop stopColor="#64A5FF" />
                <stop offset="1" stopColor="#B0D1FF" />
              </linearGradient>
              <clipPath id="clip0_216_2634">
                <rect width="149" height="159" fill="white" />
              </clipPath>
            </defs>
          </svg>
        </div>

        {/* Right Decorative Image */}
        <div className="absolute right-4 lg:right-[33px] top-1/2 transform -translate-y-1/2">
          <img
            src="https://api.builder.io/api/v1/image/assets/TEMP/677cb1437390c882105c2b0ad5fc01c3231a9738?width=508"
            alt="Decorative frame"
            className="w-[140px] h-[200px] lg:w-[254px] lg:h-[374px] object-contain"
          />
        </div>


        {/* Main Content */}
        <div className="relative z-10 flex flex-col items-center justify-center h-full px-4">
          <div className="max-w-[987px] flex flex-col items-center gap-5 text-center">
            {/* Main Headline */}
            <h1 className="text-center mb-5 text-l sm:text-3xl md:text-4xl lg:text-[46px] font-poppins font-[700] leading-tight text-[#171918] px-4">
              <div>Stop Losing Customers to Missed Calls.</div>
              <div className="text-[#0089DC] mt-5">
                Take Bookings 24/7 with a Virtual AI
              </div>
              <div className="text-[#0089DC] mt-5 tracking-normal">
                Concierge.
              </div>
            </h1>

            {/* Subtitle */}
            <p className="max-w-[635px] text-sm md:text-[16px] font-poppins font-[500] leading-[150%] text-[#5C5C5C] px-4 mb-3">
              Redirect missed calls to an AI that speaks to the caller, takes bookings and handles the call just like you would. Fully Configurable and Observable.
            </p>

            {/* CTA Button */}
            <a href="/booking" className="px-8 py-3 bg-[#0089DC] rounded-[33px] text-white font-poppins text-[16px] font-[600] hover:bg-[#0089DC]/90 transition-colors">
              Get a Demo Call
            </a>
          </div>
        </div>
      </section>
    </div>
  );
}