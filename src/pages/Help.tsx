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
    question: "How do I configure my AI assistant's voice?",
    answer: "You can configure your AI assistant's voice in the AI Configuration page. Simply select your preferred voice from the dropdown menu in the Voice & Language section."
  },
  {
    question: "Can I customize the AI's greeting message?",
    answer: "Yes! In the AI Configuration page, you can customize the opening greeting message. You can use variables like %COMPANY_NAME% which will be replaced with your actual company name."
  },
  {
    question: "How do I add custom variables?",
    answer: "In the AI Configuration page, scroll to the Custom Variables section. Click 'Add Variable' and enter your variable name and value. These can be used in messages using the %VARIABLE_NAME% format."
  },
  {
    question: "What languages are supported?",
    answer: "Our AI assistant currently supports multiple languages including English, Spanish, French, and German. You can select your preferred language in the AI Configuration page."
  },
  {
    question: "How can I get help with configuration?",
    answer: "You can book a guided reconfiguration session with one of our experts who will help you set up and optimize your AI assistant for your specific needs."
  }
];

export default function Help() {
  return (
    <div className="flex min-h-screen bg-white">
      <Sidebar />
      
      <main className="flex-1 md:ml-64 p-2 md:p-6 mt-14 md:mt-0 bg-white">
        <div className="max-w-3xl mx-auto">
          <div className="mb-4 md:mb-6 px-2">
            <h1 className="text-lg md:text-2xl font-bold text-slate-900">Help Center</h1>
            <p className="text-xs md:text-base text-slate-600">Find answers to common questions or get expert help</p>
          </div>

          <div className="space-y-3 md:space-y-4 px-2">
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
