import { useNavigate } from "react-router-dom";

export default function Mobile() {
    const navigate = useNavigate();
    return <section className="py-20 px-4 bg-white">
        <div className="max-w-7xl mx-auto">
            <div className="flex flex-col lg:flex-row justify-between gap-12 lg:gap-16">
                {/* Left Content */}
                <div className="flex-1 max-w-[590px] text-left">
                    <h2 className="text-2xl lg:text-[36px] font-poppins font-[700] leading-[130%] text-[#171918] mb-5">
                        Speak Every Customer's Language - Naturally
                    </h2>
                    <p className="text-[#5C5C5C] font-poppins text-[16px] font-[500] leading-[150%] mb-5 max-w-[529px]">
                        ääni doesn't just answer the phone — it connects. With over 100 languages and regional accents at its core, ääni speaks like your business should: warm, clear, and culturally attuned. Whether it's a brisk London tone, a calm Midlands voice, or fluent Arabic, Polish, or French, ääni adapts its voice and style to suit your caller — building instant trust and delivering a human, high-quality experience every time. It's not just what ääni says - it's how it's said that makes all the difference.
                    </p>
                    <button 
                    onClick={() => navigate('/booking')}
                    className="px-8 py-3 bg-[#0089DC] rounded-[33px] text-white font-poppins text-[16px] font-[600] hover:bg-[#0089DC]/90 transition-colors">
                        Get Started
                    </button>
                </div>

                {/* Right Mobile Mockup */}
                <div className="bg-[#0089DC] rounded-[30px] overflow-hidden">
                    <img src="/images/receptionist-mobile.png" />
                </div>
            </div>
        </div>
    </section>
}
