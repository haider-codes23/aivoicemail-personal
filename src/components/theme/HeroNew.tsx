import React from "react";
import Navbar from "../navbar/Navbar";
import { useState } from "react";
import { useToast } from "@/components/ui/use-toast";
import { supabase } from "@/integrations/supabase/client";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Phone } from "lucide-react";

export default function HeroNew() {
  const [phone, setPhone] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const { toast } = useToast();

  const formatPhoneNumber = (phoneNumber: string) => {
    // Remove all non-digit characters except +
    const cleaned = phoneNumber.replace(/[^\d+]/g, '');

    // Ensure number starts with +
    if (!cleaned.startsWith('+')) {
      return '+' + cleaned;
    }
    return cleaned;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);

    try {
      const formattedPhone = formatPhoneNumber(phone);
      console.log('Formatted phone number:', formattedPhone);

      // First insert into demo_calls table with simplified data
      const insertPayload = {
        phone_number: formattedPhone,
        user_agent: navigator.userAgent
      };

      console.log('Inserting payload:', insertPayload);

      const { data: insertData, error: insertError } = await supabase
        .from('demo_calls')
        .insert(insertPayload)
        .select();

      console.log('Insert response:', { data: insertData, error: insertError });

      if (insertError) {
        console.error('Database insertion failed:', insertError);
        throw new Error(`Database error: ${insertError.message}`);
      }

      // Only proceed with call if database insert was successful
      console.log('Successfully recorded phone number, now initiating call...');

      // Call the edge function to initiate the phone call
      const { data, error } = await supabase.functions.invoke('bland-ai-call', {
        body: { phoneNumber: formattedPhone }
      });

      console.log('Edge function response:', { data, error });

      if (error) {
        console.error('Edge function error:', error);
        throw new Error(`Call failed: ${error.message}`);
      }

      if (!data?.success) {
        console.error('API returned error:', data);
        throw new Error(data?.error || 'Call service unavailable');
      }

      // Update the record to mark as successful
      const { error: updateError } = await supabase
        .from('demo_calls')
        .update({ successful: true })
        .eq('phone_number', formattedPhone);

      if (updateError) {
        console.error('Update record error:', updateError);
        // Continue even if update fails - this is non-critical
      }

      console.log('Call process completed successfully');

      toast({
        title: "Success!",
        description: "We'll be calling you shortly.",
      });

      setPhone("");
    } catch (error: any) {
      console.error('Form submission error:', error);
      toast({
        variant: "destructive",
        title: "Error",
        description: error.message || "Failed to process your request. Please try again later.",
      });
    } finally {
      setIsLoading(false);
    }
  }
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
            <div
              className="relative z-20 flex flex-col items-center justify-center h-full px-4 bg-cover bg-center bg-no-repeat">
              {/* Title with Logo */}
              <div className="flex flex-col md:flex-row items-center justify-center gap-4 md:gap-[18px] text-center md:text-left">
                {/* Mobile: Interview + image, Desktop: inline */}
                <div className="flex items-center justify-center gap-[10px] md:gap-[18px]">
                  <h2 className="text-3xl lg:text-[48px] font-poppins font-[700] leading-[130%] text-[#171918]">
                    Interview
                  </h2>
                  <img
                    src="https://api.builder.io/api/v1/image/assets/TEMP/53799644e6603841bc60baaefa6482466855a828?width=208"
                    alt="Aani Logo"
                    className="w-[78px] h-[50px] lg:w-[104px] lg:h-[67px] object-contain"
                  />
                </div>

                {/* Mobile: on next line, Desktop: inline */}
                <h2 className="text-3xl lg:text-[48px] font-poppins font-[700] leading-[130%] text-[#171918] md:ml-[18px]">
                  Yourself
                </h2>
              </div>

              {/* Form Container */}
              <form onSubmit={handleSubmit} className="w-full max-w-[460px] flex flex-col items-center gap-3 mt-5">
                {/* Phone Input */}
                <div className="w-full">
                  <label className="block text-[#535353] font-poppins text-[14px] font-[500] mb-[6px]">
                    Phone Number (with country code)
                  </label>
                  <div className="relative">
                    <Input
                      type="tel"
                      id="phone"
                      placeholder="+1 234 567 8900"
                      className="w-full h-12 px-5 rounded-full border border-[#C8C8C8] bg-white text-[#DFDFDF] font-poppins text-[16px] font-[500] placeholder:text-[#DFDFDF] focus:outline-none focus:border-[#0089DC] focus:text-[#171918]"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      disabled={isLoading}
                      required
                      pattern="^\+?[1-9]\d{1,14}$"
                      title="Please enter a valid phone number with country code (e.g., +12345678900)"
                      style={{ pointerEvents: 'auto' }}
                    />
                  </div>
                </div>

                {/* CTA Button */}
                <Button
                  type="submit"
                  className="w-full h-12 bg-[#0089DC] rounded-full flex items-center justify-center text-white font-poppins text-[16px] font-[600] hover:bg-[#0089DC]/90 transition-colors"
                  disabled={isLoading}
                >
                  <Phone className="mr-2 h-4 w-4" />
                  {isLoading ? "Initiating Call..." : "Try ääni for yourself"}
                </Button>
              </form>
              {/* Description Text */}
              <p className="text-center text-[#5C5C5C] font-poppins text-[14px] font-[500] leading-[150%] max-w-[356px] mt-2">
                Don't send your customers to voicemail. Send them to your AI concierge instead.
              </p>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}