
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { motion } from "framer-motion";
import { Phone } from "lucide-react";
import { useState } from "react";

export default function ContactForm() {
  const [phone, setPhone] = useState("");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    // Add your form submission logic here
    console.log("Submitted phone:", phone);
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
          />
        </div>
        <Button type="submit" className="w-full bg-primary hover:bg-primary/90">
          <Phone className="mr-2 h-4 w-4" />
          Get a Demo Call
        </Button>
      </form>
    </div>
  );
}
