import { MenuItem } from "./types";
import { MessageSquare, Phone, Globe, Plug, PhoneCall, Settings, UserCheck, Hotel, Car, Wrench } from "lucide-react";

export const menuItems: MenuItem[] = [{
  title: "Solutions",
  url: "#",
  items: [{
    title: "For Restaurants",
    description: "Never miss a booking opportunity with AI-powered restaurant booking management",
    icon: <MessageSquare className="size-5 shrink-0" />,
    url: "/restaurant-solution"
  }, {
    title: "For Freight Brokers",
    description: "Capture and qualify freight quote requests 24/7",
    icon: <Phone className="size-5 shrink-0" />,
    url: "/freight-solution"
  }, {
    title: "For Real Estate Agencies",
    description: "Schedule property viewings automatically and never miss a lead",
    icon: <Globe className="size-5 shrink-0" />,
    url: "/real-estate-solution"
  }, {
    title: "For Hotels",
    description: "Maximize occupancy and streamline guest bookings 24/7",
    icon: <Hotel className="size-5 shrink-0" />,
    url: "/hotel-solution"
  }, {
    title: "For Car Repair Shops",
    description: "Book more service appointments and qualify leads automatically",
    icon: <Car className="size-5 shrink-0" />,
    url: "/car-repair-solution"
  }, {
    title: "For Tradespeople",
    description: "Book more jobs and qualify leads while you're on the tools",
    icon: <Wrench className="size-5 shrink-0" />,
    url: "/trades-solution"
  }]
}, {
  title: "Features",
  url: "#",
  items: [{
    title: "Integrates with Booking Systems",
    description: "Seamlessly connect with your existing booking and CRM systems",
    icon: <Plug className="size-5 shrink-0" />,
    url: "/features#integrations"
  }, {
    title: "Never Miss a Call",
    description: "24/7 availability ensures every opportunity is captured",
    icon: <PhoneCall className="size-5 shrink-0" />,
    url: "/features#availability"
  }, {
    title: "Configured To Your Business",
    description: "Customized voice, language, and conversation pathways",
    icon: <Settings className="size-5 shrink-0" />,
    url: "/features#configuration"
  }, {
    title: "Expert Managed Implementation",
    description: "Personal guidance through setup and optimization",
    icon: <UserCheck className="size-5 shrink-0" />,
    url: "/features#implementation"
  }]
}, {
  title: "Contact",
  url: "https://cal.com/senna-coirconsulting.com/aani-demo",
  target: "_blank"
}];
