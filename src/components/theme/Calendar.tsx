import { Check, Users, Settings, Zap, Phone, Target } from "lucide-react";

export default function Calendar() {
    return (
        <div className="mt-12 mb-10">
            <div className="max-w-4xl mx-auto text-center mb-8">
                <h1 className="text-3xl md:text-4xl font-bold text-slate-900 mb-4">
                    Have any questions? Book a demo call below
                </h1>
                <p className="text-lg text-slate-600">
                    Our experts are here to show you how ääni can help your business                </p>
            </div>

            <div className="w-full md:aspect-[4/3] aspect-[3/4] max-w-5xl mx-auto rounded-xl overflow-hidden shadow-lg border">
                <iframe
                    src="https://cal.com/senna-coirconsulting.com/aani-demo"
                    width="100%"
                    height="100%"
                    frameBorder="0"
                    className="w-full h-full"
                />
            </div>
        </div>
    );
}
