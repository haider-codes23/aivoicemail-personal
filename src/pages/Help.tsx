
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
    <div className="flex min-h-screen bg-slate-50">
      <Sidebar />
      
      <main className="flex-1 ml-64 p-8">
        <div className="max-w-4xl">
          <div className="mb-8">
            <h1 className="text-2xl font-bold text-slate-900">Help Center</h1>
            <p className="text-slate-600">Find answers to common questions or get expert help</p>
          </div>

          <div className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Frequently Asked Questions</CardTitle>
                <CardDescription>Find quick answers to common questions</CardDescription>
              </CardHeader>
              <CardContent>
                <Accordion type="single" collapsible className="w-full">
                  {faqs.map((faq, index) => (
                    <AccordionItem key={index} value={`item-${index}`}>
                      <AccordionTrigger>{faq.question}</AccordionTrigger>
                      <AccordionContent>{faq.answer}</AccordionContent>
                    </AccordionItem>
                  ))}
                </Accordion>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Need More Help?</CardTitle>
                <CardDescription>Schedule a call with one of our experts</CardDescription>
              </CardHeader>
              <CardContent>
                <Button
                  className="w-full"
                  onClick={() => window.open("https://cal.com/tom-bizzell/15min", "_blank")}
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
