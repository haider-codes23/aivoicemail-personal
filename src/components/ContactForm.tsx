
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { motion } from "framer-motion";
import { Phone } from "lucide-react";
import { useState } from "react";
import { useToast } from "@/components/ui/use-toast";
import { supabase } from "@/integrations/supabase/client";

interface Secret {
  id: string;
  name: string;
  value: string;
  created_at: string;
}

export default function ContactForm() {
  const [phone, setPhone] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const { toast } = useToast();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);

    try {
      const { data, error } = await supabase
        .from('secrets')
        .select('*')
        .eq('name', 'BLAND_AI_API_KEY')
        .maybeSingle<Secret>();

      if (error || !data?.value) {
        throw new Error('API key not found');
      }

      const response = await fetch('https://api.bland.ai/v1/calls', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': data.value
        },
        body: JSON.stringify({
          phone_number: phone,
          from: null,
          task: "",
          model: "base",
          language: "en",
          voice: "nat",
          voice_settings: {},
          pathway_id: "b3c7c66d-7888-4882-8889-7b842eaa2aaf",
          local_dialing: false,
          max_duration: 12,
          answered_by_enabled: false,
          wait_for_greeting: true,
          noise_cancellation: true,
          record: false,
          amd: false,
          interruption_threshold: 100,
          voicemail_message: "Hey, Cheslin here. Just making the call you requested. Feel free to dispatch it again.",
          temperature: null,
          transfer_phone_number: null,
          transfer_list: {},
          metadata: null,
          pronunciation_guide: [],
          start_time: null,
          background_track: "cafe",
          request_data: {},
          tools: null,
          dynamic_data: [],
          analysis_preset: null,
          analysis_schema: {},
          webhook: null,
          calendly: {},
          timezone: "Europe/London"
        })
      });

      if (!response.ok) {
        throw new Error('Failed to initiate call');
      }

      toast({
        title: "Success!",
        description: "We'll be calling you shortly.",
      });

      setPhone("");
    } catch (error) {
      console.error('Error:', error);
      toast({
        variant: "destructive",
        title: "Error",
        description: "Failed to initiate call. Please try again later.",
      });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="w-full max-w-md mx-auto">
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="space-y-2">
          <label htmlFor="phone" className="text-sm font-medium text-gray-200">
            Phone Number (with country code)
          </label>
          <Input
            id="phone"
            placeholder="+1 234 567 8900"
            className="bg-white/10 text-white placeholder:text-gray-400"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            disabled={isLoading}
          />
        </div>
        <Button 
          type="submit" 
          className="w-full bg-primary hover:bg-primary/90"
          disabled={isLoading}
        >
          <Phone className="mr-2 h-4 w-4" />
          {isLoading ? "Initiating Call..." : "Get a Demo Call"}
        </Button>
      </form>
    </div>
  );
}
