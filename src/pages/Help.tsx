
import Sidebar from "@/components/dashboard/Sidebar";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";

const faqs = [
  {
    question: "What languages can my AI assistant speak?",
    answer: "Our AI assistant can communicate in most languages when prompted by callers. The AI will automatically detect the caller's language and respond appropriately, making it versatile for businesses with diverse customer bases."
  },
  {
    question: "What information can I provide to my AI assistant to help with customer support?",
    answer: "In the Customer Support section of the AI Configuration page, you can add question-answer pairs that your AI will use when responding to callers. Add common questions and their detailed answers to help your AI provide accurate information about your business."
  },
  {
    question: "How do I set up booking integrations with my AI assistant?",
    answer: "Booking integrations are available on our Advanced AI tier. These integrations connect your AI with your booking management system and must be configured with assistance from our team. To set this up, please use the 'Book a Call with an Expert' button below to schedule a configuration session."
  },
  {
    question: "How do I view my call history and analytics?",
    answer: "You can access your call history and analytics on the Dashboard page. The dashboard displays charts showing your call volume over time and a detailed list of recent calls, including duration, caller information, and call status."
  },
  {
    question: "Can I customize the AI's greeting message?",
    answer: "Yes! In the AI Configuration page under Basic Capabilities, you can customize the opening greeting message. You can use variables like %COMPANY_NAME% that will be automatically replaced with your actual company details."
  },
  {
    question: "How do I get help with setting up my AI assistant?",
    answer: "You can book a guided setup session with one of our experts who will help you configure and optimize your AI assistant for your specific business needs. Use the 'Book a Call with an Expert' button below to schedule a session."
  }
];

export default function Help() {
  return (
    <div className="flex min-h-screen bg-white">
      <Sidebar />
      
      <main className="flex-1 md:ml-64 p-2 md:p-8 mt-14 md:mt-0 bg-white">
        <div className="max-w-4xl mx-auto">
          <div className="mb-4 md:mb-8 px-2">
            <h1 className="text-lg md:text-2xl font-bold text-slate-900">Help Center</h1>
            <p className="text-xs md:text-base text-slate-600">Find answers to common questions or get expert help</p>
          </div>

          <div className="space-y-3 md:space-y-6 px-2">
            <Card>
              <CardHeader className="p-3 md:p-6">
                <CardTitle className="text-base md:text-xl">Frequently Asked Questions</CardTitle>
                <CardDescription className="text-xs md:text-sm">Find quick answers to common questions</CardDescription>
              </CardHeader>
              <CardContent className="p-3 md:p-6">
                <Accordion type="single" collapsible className="w-full">
                  {faqs.map((faq, index) => (
                    <AccordionItem key={index} value={`item-${index}`}>
                      <AccordionTrigger className="text-sm md:text-base py-2 md:py-4">
                        {faq.question}
                      </AccordionTrigger>
                      <AccordionContent className="text-xs md:text-sm">
                        {faq.answer}
                      </AccordionContent>
                    </AccordionItem>
                  ))}
                </Accordion>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="p-3 md:p-6">
                <CardTitle className="text-base md:text-xl">Need More Help?</CardTitle>
                <CardDescription className="text-xs md:text-sm">Schedule a call with one of our experts</CardDescription>
              </CardHeader>
              <CardContent className="p-3 md:p-6">
                <Button
                  className="w-full text-xs md:text-sm h-8 md:h-10"
                  onClick={() => window.open("https://cal.com/cheslin/15min", "_blank")}
                >
                  Book a Call with an Expert
                </Button>
              </CardContent>
            </Card>
          </div>
        </div>
      </main>
    </div>
  );
}
