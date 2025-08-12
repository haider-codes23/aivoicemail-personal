import React from "react";

export default function Interview() {
    return <section className="relative h-[338px] overflow-hidden bg-white">
        {/* Left Background Image with Gradient Mask */}
        <div className="absolute left-0 top-0 w-[476px] h-full hidden lg:block">
            <div className="relative w-full h-full">
                <img
                    src="https://api.builder.io/api/v1/image/assets/TEMP/c558f194f561dd88f0867fc10450302d485d4edf?width=2560"
                    alt=""
                    className="absolute left-0 top-[-27px] w-[1280px] h-[391px] object-cover"
                />
                <div
                    className="absolute inset-0 z-10"
                    style={{ background: 'linear-gradient(270deg, rgba(255, 255, 255, 0.00) 0%, #FFF 100%)' }}
                ></div>
            </div>
        </div>

        {/* Main Content */}
        <div className="relative z-20 flex flex-col items-center justify-center h-full px-4">
            {/* Title with Logo */}
            <div className="flex flex-col md:flex-row items-center justify-center gap-4 md:gap-[18px] lg:mb-12 sm:mb-8 text-center md:text-left">
                {/* Mobile: Interview + image, Desktop: inline */}
                <div className="flex items-center justify-center gap-[10px] md:gap-[18px]">
                    <h2 className="text-3xl lg:text-[48px] font-poppins font-[700] leading-[130%] text-[#171918]">
                        Interview
                    </h2>
                    <img
                        src="https://api.builder.io/api/v1/image/assets/TEMP/53799644e6603841bc60baaefa6482466855a828?width=208"
                        alt="Aani Logo"
                        className="w-[78px] h-[50px] lg:w-[104px] lg:h-[67px] object-contain"
                    />
                </div>

                {/* Mobile: on next line, Desktop: inline */}
                <h2 className="text-3xl lg:text-[48px] font-poppins font-[700] leading-[130%] text-[#171918] md:ml-[18px]">
                    Yourself
                </h2>
            </div>

            {/* Form Container */}
            <div className="w-full max-w-[460px] flex flex-col items-center gap-3 mt-5">
                {/* Phone Input */}
                <div className="w-full">
                    <label className="block text-[#535353] font-poppins text-[14px] font-[500] mb-[6px]">
                        Phone Number (with country code)
                    </label>
                    <div className="relative">
                        <input
                            type="tel"
                            placeholder="+1 234 567 8900"
                            className="w-full h-12 px-5 rounded-full border border-[#C8C8C8] bg-white text-[#DFDFDF] font-poppins text-[16px] font-[500] placeholder:text-[#DFDFDF] focus:outline-none focus:border-[#0089DC] focus:text-[#171918]"
                        />
                    </div>
                </div>

                {/* CTA Button */}
                <button className="w-full h-12 bg-[#0089DC] rounded-full text-white font-poppins text-[16px] font-[600] hover:bg-[#0089DC]/90 transition-colors">
                    Book a Demo Call
                </button>

                {/* Description Text */}
                <p className="text-center text-[#5C5C5C] font-poppins text-[14px] font-[500] leading-[150%] max-w-[356px] mt-2">
                    Don't send your customers to voicemail. Send them to your AI booking agent instead.
                </p>
            </div>
        </div>

        {/* Right Background Image with Gradient Mask */}
        <div className="absolute right-0 top-0 w-[476px] h-full hidden lg:block">
            <div className="relative w-full h-full">
                <img
                    src="https://api.builder.io/api/v1/image/assets/TEMP/32c964d0096d7b0d93aabc6160fd49b5e8ec1696?width=2560"
                    alt=""
                    className="absolute top-[-27px] w-[1280px] h-[391px] object-cover"
                />
                <div
                    className="absolute inset-0 z-10"
                    style={{ background: 'linear-gradient(90deg, rgba(255, 255, 255, 0.00) 0%, #FFF 100%)' }}
                ></div>
            </div>
        </div>
    </section>
}
