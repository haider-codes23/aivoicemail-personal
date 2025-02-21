
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { motion } from "framer-motion";
import { Phone } from "lucide-react";
import { useState } from "react";
import { useToast } from "@/components/ui/use-toast";
import { supabase } from "@/integrations/supabase/client";

export default function ContactForm() {
  const [phone, setPhone] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const { toast } = useToast();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);

    try {
      const { data, error } = await supabase.functions.invoke('bland-ai-call', {
        body: { phoneNumber: phone }
      });

      if (error) {
        throw error;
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
            style={{ pointerEvents: 'auto' }}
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
