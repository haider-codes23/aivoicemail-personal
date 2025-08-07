
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Phone } from "lucide-react";
import { useState } from "react";
import { useToast } from "@/components/ui/use-toast";
import { supabase } from "@/integrations/supabase/client";

export default function ContactForm() {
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

  return (
    <div className="w-full max-w-md mx-auto relative z-50">
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="space-y-2">
          <label htmlFor="phone" className="block text-sm font-medium text-gray-200">
            Phone Number (with country code)
          </label>
          <Input
            type="tel"
            id="phone"
            placeholder="+1 234 567 8900"
            className="bg-white/10 text-white placeholder:text-gray-400 focus:bg-white/20 relative z-50"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            disabled={isLoading}
            required
            pattern="^\+?[1-9]\d{1,14}$"
            title="Please enter a valid phone number with country code (e.g., +12345678900)"
            style={{ pointerEvents: 'auto' }}
          />
        </div>
        <Button 
          type="submit" 
          className="w-full bg-primary hover:bg-teal-600 text-white"
          disabled={isLoading}
        >
          <Phone className="mr-2 h-4 w-4" />
          {isLoading ? "Initiating Call..." : "Get a Demo Call"}
        </Button>
      </form>
    </div>
  );
}
