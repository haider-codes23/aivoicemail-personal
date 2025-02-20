
import { MenuItem } from "./types";
import { MessageSquare, Phone, Globe } from "lucide-react";

export const menuItems: MenuItem[] = [{
  title: "Solutions",
  url: "#",
  items: [{
    title: "For Restaurants",
    description: "Never miss a booking opportunity with AI-powered restaurant booking management",
    icon: <MessageSquare className="size-5 shrink-0" />,
    url: "/solutions/restaurants"
  }, {
    title: "For Freight Brokers",
    description: "Capture and qualify freight quote requests 24/7",
    icon: <Phone className="size-5 shrink-0" />,
    url: "/solutions/freight"
  }, {
    title: "For Real Estate Agencies",
    description: "Schedule property viewings automatically and never miss a lead",
    icon: <Globe className="size-5 shrink-0" />,
    url: "/solutions/real-estate"
  }]
}, {
  title: "Pricing",
  url: "#pricing"
}, {
  title: "Contact",
  url: "https://cal.com/tom-bizzell/15min",
  target: "_blank"
}];
