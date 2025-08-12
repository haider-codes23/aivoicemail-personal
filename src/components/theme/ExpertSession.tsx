import { Check, Users, Settings, Zap, Phone, Target } from "lucide-react";

export default function ExpertSession() {
    return (
        <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 py-16 px-4">
            <div className="max-w-6xl mx-auto">
                {/* Header Section */}
                <div className="text-center mb-16">
                    <h1 className="text-4xl md:text-5xl font-bold text-slate-800 mb-4">
                        Expert Setup & Integration
                    </h1>
                    <p className="text-lg text-slate-600 max-w-3xl mx-auto leading-relaxed">
                        Our dedicated experts handle everything - from configuring your AI assistant
                        to seamlessly integrating with your existing CRM systems.
                    </p>
                </div>

                {/* Feature Cards */}
                <div className="grid md:grid-cols-2 gap-8 mb-16">
                    {/* Personalized Configuration */}
                    <div className="bg-white rounded-2xl p-8 transition-shadow border-[#A8DEFF] border-2">
                        <h2 className="text-2xl font-semibold text-[#0089DC] mb-6 flex items-center gap-3">
                            Personalized Configuration
                        </h2>
                        <div className="space-y-4">
                            <div className="flex items-start gap-3">
                                <img src="/images/checkbox.png" alt="Checkbox" className="w-5 h-5" />
                                <span className="text-slate-700">Customized conversation flows</span>
                            </div>
                            <div className="flex items-start gap-3">
                                <img src="/images/checkbox.png" alt="Checkbox" className="w-5 h-5" />
                                <span className="text-slate-700">Industry-specific training</span>
                            </div>
                            <div className="flex items-start gap-3">
                                <img src="/images/checkbox.png" alt="Checkbox" className="w-5 h-5" />
                                <span className="text-slate-700">Voice and personality matching</span>
                            </div>
                        </div>
                    </div>

                    {/* Dedicated Support */}
                    <div className="bg-white rounded-2xl p-8 transition-shadow border-[#A8DEFF] border-2">
                        <h2 className="text-2xl font-semibold text-[#0089DC] mb-6 flex items-center gap-3">
                            Dedicated Support
                        </h2>
                        <div className="space-y-4">
                            <div className="flex items-start gap-3">
                                <img src="/images/checkbox.png" alt="Checkbox" className="w-5 h-5" />
                                <span className="text-slate-700">Personal implementation expert</span>
                            </div>
                            <div className="flex items-start gap-3">
                                <img src="/images/checkbox.png" alt="Checkbox" className="w-5 h-5" />
                                <span className="text-slate-700">End-to-end setup assistance</span>
                            </div>
                            <div className="flex items-start gap-3">
                                <img src="/images/checkbox.png" alt="Checkbox" className="w-5 h-5" />
                                <span className="text-slate-700">Ongoing optimization</span>
                            </div>
                        </div>
                    </div>
                </div>

                {/* CRM Integrations Section */}
                <div className="bg-white rounded-2xl transition-shadow border-[#A8DEFF] border-2">
                    <div className="relative z-10 text-start p-8">
                        <h2 className="text-2xl font-semibold text-[#0089DC] mb-4">CRM Integrations</h2>
                        <p className="text-slate-600 max-w-2xl">
                            Seamlessly connect with your existing systems. We support all major CRMs and can adapt to your specific needs.
                        </p>
                    </div>

                    {/* Integration Visual */}
                    <div className="pb-6">
                        <video
                            src="/video/aani-video.mp4"
                            autoPlay
                            loop
                            muted
                            playsInline
                            className="w-full"
                        >
                            Your browser does not support the video tag.
                        </video>
                    </div>
                </div>
            </div>
        </div>
    );
}
