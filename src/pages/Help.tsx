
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
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ArrowRight, BookOpen, HelpCircle, PlayCircle, Phone } from "lucide-react";
import { Separator } from "@/components/ui/separator";

const faqs = [
  {
    question: "What languages can my AI assistant speak?",
    answer: "Our AI assistant can communicate in most languages when prompted by callers. The AI will automatically detect the caller's language and respond appropriately, making it versatile for businesses with diverse customer bases."
  },
  {
    question: "What information can I provide to my AI assistant to help with customer support?",
    answer: "In the Customer Support section of the AI Configuration page, you can add question-answer pairs that your AI will use when responding to callers. Add common questions and their detailed answers to help your AI provide accurate information about your business. The AI will draw from this information when answering caller questions."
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
    answer: "Yes! You can change the greeting message on both the voicemail and standard AI settings in the settings page and update it immediately."
  },
  {
    question: "How do I get help with setting up my AI assistant?",
    answer: "You can book a guided setup session with one of our experts who will help you configure and optimize your AI assistant for your specific business needs. Use the 'Book a Call with an Expert' button below to schedule a session."
  },
  {
    question: "What are the different types of AI assistants available?",
    answer: "We offer three types of AI assistants: Standard AI (handles calls intelligently, answers questions, and takes messages), Normal Voicemail (traditional voicemail functionality), and Advanced AI (complex multi-step conversations with branching logic). Each is configurable in the Settings section."
  },
  {
    question: "How do I configure the Advanced AI pathway?",
    answer: "In the Settings page, select the Advanced AI tab. You can create complex conversation flows with branches, decision points, and specialized responses. For detailed assistance, we recommend scheduling a call with one of our experts who can help you design an effective conversation pathway."
  },
  {
    question: "How are usage minutes calculated and billed?",
    answer: "Usage is tracked per minute of conversation time, not per call. Each minute of conversation between your AI assistant and a caller counts toward your usage. You can view your current usage in the Account section, and detailed billing information is available in your Billing settings."
  },
  {
    question: "How do I set up SMS or email notifications for calls?",
    answer: "In the Settings page under the Notifications tab, you can enter a phone number for SMS notifications and/or an email address for email notifications. Toggle the respective switches to enable or disable each notification type. You'll receive notifications for new calls, voicemails, and important events."
  },
  {
    question: "How do I switch between different AI types?",
    answer: "You can switch between Standard AI, Normal Voicemail, and Advanced AI in the Settings page by selecting the corresponding tab and clicking the 'Activate' button. Note that you can only have one type active at a time, and if you're using Advanced AI, you'll need to deactivate it before switching to another type."
  },
  {
    question: "How do I set up conditional call forwarding to my AI assistant?",
    answer: "To set up conditional call forwarding when you can't answer your phone: For iPhone users, go to Settings > Phone > Call Forwarding > Call Forwarding or No Answer, then enter your Aani voicemail number. For Android users, open the Phone app > Settings > Calls > Call Forwarding > When Unanswered, then enter your Aani voicemail number. For carrier-specific instructions, contact your mobile service provider."
  }
];

const quickStartGuides = [
  {
    title: "Setting Up Your Standard AI Assistant",
    description: "Learn how to quickly configure your AI assistant to handle basic calls",
    steps: [
      "Navigate to the Settings page",
      "Select the Standard AI tab",
      "Customize your greeting message",
      "Add common questions and answers in the Customer Support section",
      "Click 'Update Details' to save your changes",
      "Test your AI by calling your Aani number"
    ]
  },
  {
    title: "Building an Effective Knowledge Base",
    description: "Create a comprehensive knowledge base for your AI assistant",
    steps: [
      "Identify the most common questions your business receives",
      "Write clear, concise answers for each question",
      "Add question-answer pairs in the Customer Support section",
      "Upload relevant documents that contain detailed information",
      "Organize information by topics for better AI understanding",
      "Update your knowledge base regularly as information changes"
    ]
  },
  {
    title: "Setting Up Call Forwarding",
    description: "Configure your phone to forward unanswered calls to your AI assistant",
    steps: [
      "Make note of your Aani voicemail number (found in Account settings)",
      "For iPhone: Go to Settings > Phone > Call Forwarding > When Unanswered",
      "For Android: Open Phone app > Settings > Calls > Call Forwarding > When Unanswered",
      "Enter your Aani voicemail number as the forwarding destination",
      "Save your settings and test by letting a call go unanswered",
      "Confirm your AI assistant picks up the forwarded call"
    ]
  }
];

export default function Help() {
  return (
    <div className="flex-1 p-2 md:p-8 bg-white">
      <div className="max-w-5xl mx-auto">
        <div className="mb-4 md:mb-8 px-2">
          <h1 className="text-xl md:text-3xl font-bold text-slate-900">Help Center</h1>
          <p className="text-sm md:text-base text-slate-600 mt-1">Find answers, guides, and expert help for your AI assistant</p>
        </div>

        <Tabs defaultValue="faq" className="w-full">
          <TabsList className="grid w-full grid-cols-3 mb-6">
            <TabsTrigger value="faq" className="flex items-center gap-2">
              <HelpCircle className="h-4 w-4" />
              <span className="hidden sm:inline">FAQs</span>
            </TabsTrigger>
            <TabsTrigger value="guides" className="flex items-center gap-2">
              <BookOpen className="h-4 w-4" />
              <span className="hidden sm:inline">Quick Start Guides</span>
            </TabsTrigger>
            <TabsTrigger value="videos" className="flex items-center gap-2">
              <PlayCircle className="h-4 w-4" />
              <span className="hidden sm:inline">Video Tutorials</span>
            </TabsTrigger>
          </TabsList>
          
          <TabsContent value="faq" className="space-y-4">
            <Card className="border-0 shadow-md">
              <CardHeader className="bg-slate-50 rounded-t-lg p-4 md:p-6">
                <CardTitle className="text-base md:text-xl flex items-center">
                  <HelpCircle className="h-5 w-5 mr-2 text-primary" />
                  Frequently Asked Questions
                </CardTitle>
                <CardDescription className="text-xs md:text-sm">
                  Find quick answers to common questions about your AI assistant
                </CardDescription>
              </CardHeader>
              <CardContent className="p-4 md:p-6">
                <Accordion type="single" collapsible className="w-full">
                  {faqs.map((faq, index) => (
                    <AccordionItem key={index} value={`item-${index}`} className="border-b border-slate-200">
                      <AccordionTrigger className="text-sm md:text-base py-3 md:py-4 hover:text-primary font-medium">
                        {faq.question}
                      </AccordionTrigger>
                      <AccordionContent className="text-xs md:text-sm text-slate-700 pb-4 leading-relaxed">
                        {faq.answer}
                      </AccordionContent>
                    </AccordionItem>
                  ))}
                </Accordion>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="guides" className="space-y-4">
            <Card className="border-0 shadow-md">
              <CardHeader className="bg-slate-50 rounded-t-lg p-4 md:p-6">
                <CardTitle className="text-base md:text-xl flex items-center">
                  <BookOpen className="h-5 w-5 mr-2 text-primary" />
                  Quick Start Guides
                </CardTitle>
                <CardDescription className="text-xs md:text-sm">
                  Step-by-step instructions to help you get started quickly
                </CardDescription>
              </CardHeader>
              <CardContent className="p-4 md:p-6">
                {quickStartGuides.map((guide, index) => (
                  <div key={index} className="mb-8 last:mb-0">
                    <h3 className="text-base md:text-lg font-semibold text-slate-800">{guide.title}</h3>
                    <p className="text-xs md:text-sm text-slate-600 mt-1 mb-3">{guide.description}</p>
                    <div className="bg-slate-50 p-3 md:p-4 rounded-lg">
                      <ol className="list-decimal list-inside space-y-2">
                        {guide.steps.map((step, stepIndex) => (
                          <li key={stepIndex} className="text-xs md:text-sm text-slate-700">{step}</li>
                        ))}
                      </ol>
                    </div>
                    {index < quickStartGuides.length - 1 && <Separator className="my-6" />}
                  </div>
                ))}
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="videos" className="space-y-4">
            <Card className="border-0 shadow-md">
              <CardHeader className="bg-slate-50 rounded-t-lg p-4 md:p-6">
                <CardTitle className="text-base md:text-xl flex items-center">
                  <PlayCircle className="h-5 w-5 mr-2 text-primary" />
                  Video Tutorials
                </CardTitle>
                <CardDescription className="text-xs md:text-sm">
                  Watch step-by-step video guides for visual learners
                </CardDescription>
              </CardHeader>
              <CardContent className="p-4 md:p-6">
                <div className="flex flex-col items-center justify-center text-center p-6 bg-slate-50 rounded-lg">
                  <PlayCircle className="h-12 w-12 text-slate-300 mb-3" />
                  <h3 className="text-base font-medium text-slate-700">Video Tutorials Coming Soon</h3>
                  <p className="text-sm text-slate-500 mt-1 mb-4">We're currently producing high-quality video tutorials to help you get the most out of your AI assistant.</p>
                  <Button 
                    variant="outline" 
                    className="text-xs md:text-sm"
                    onClick={() => window.open("https://cal.com/senna-coirconsulting.com/aani-demo", "_blank")}
                  >
                    Request a Live Demo Instead
                  </Button>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>

        <div className="mt-8">
          <Card className="bg-primary/5 border-primary/20 shadow-sm">
            <CardHeader className="p-4 md:p-6">
              <CardTitle className="text-base md:text-lg flex items-center">
                <Phone className="h-5 w-5 mr-2 text-primary" />
                Need More Help?
              </CardTitle>
              <CardDescription className="text-xs md:text-sm">
                Schedule a personalized call with one of our experts
              </CardDescription>
            </CardHeader>
            <CardContent className="p-4 md:p-6 pt-0">
              <Button
                className="w-full flex items-center text-white justify-center gap-2 text-xs md:text-sm h-9 md:h-10"
                onClick={() => window.open("https://cal.com/senna-coirconsulting.com/aani-demo", "_blank")}
              >
                Book a Call with an Expert
                <ArrowRight className="h-4 w-4" />
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
