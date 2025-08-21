import React from "react";
import { useState } from "react";
import { useToast } from "@/components/ui/use-toast";
import { supabase } from "@/integrations/supabase/client";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Phone } from "lucide-react";

export default function Interview() {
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
    };
    return <section className="relative h-[338px] overflow-hidden bg-white my-16">

        {/* Main Content */}
        <div
            className="relative z-10 flex flex-col items-center justify-center h-full px-4 bg-cover bg-center bg-no-repeat"
            style={{
                backgroundImage: "url('/images/interview-bg.png')",
            }}
        >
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
                Book A Demo
            </a>
            {/* Description Text */}
            <p className="text-center text-[#5C5C5C] font-poppins text-[14px] font-[500] leading-[150%] max-w-[356px] mt-2">
                Don't send your customers to voicemail. Send them to your AI concierge instead.
            </p>
        </div>
    </section>
}
