import React from "react";

export default function Communication() {
    return <section className="py-20 px-4 bg-white">
        <div className="max-w-7xl mx-auto">
            {/* Header */}
            <div className="text-center mb-16 max-w-4xl mx-auto">
                <h2 className="text-2xl lg:text-[36px] font-poppins font-[700] leading-[130%] text-[#171918] mb-6">
                    Seamless Communication & Smart <br></br>Workflow Automation for Businesses
                </h2>
                <p className="text-[#5C5C5C] font-poppins text-[16px] font-[500] leading-[150%] max-w-[635px] mx-auto">
                    Streamline communication, automate tasks, and stay organised with ääni. Ensuring efficiency, professionalism, and seamless workflow management.
                </p>
            </div>

            {/* Feature Cards Grid */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-7">
                {/* Card 1 - Never Miss a Call */}
                {/* Card 1 – Phone Icon */}
                <div className="relative bg-[#F1F9FF] border border-[#A8DEFF] rounded-[81px] h-auto p-6 flex flex-col sm:flex-row items-center text-center sm:text-left">
                    <div className="w-[70px] h-[70px] bg-white border border-[#A8DEFF] rounded-full flex items-center justify-center flex-shrink-0 mr-0 sm:mr-6 mb-4 sm:mb-0">
                        {/* Phone Icon */}
                        <svg width="26" height="26" viewBox="0 0 26 26" fill="none" xmlns="http://www.w3.org/2000/svg">
                            <g clipPath="url(#clip0_216_2407)">
                                <path d="M19.7671 17.1994C18.9177 16.3608 17.8573 16.3608 17.0133 17.1994C16.3694 17.8378 15.7256 18.4763 15.0926 19.1255C14.9194 19.304 14.7734 19.3419 14.5624 19.2229C14.1458 18.9956 13.7021 18.8117 13.3018 18.5628C11.4352 17.3888 9.87159 15.8793 8.48654 14.1804C7.79942 13.3364 7.18805 12.4329 6.76063 11.4157C6.67407 11.2101 6.6903 11.0749 6.85802 10.9072C7.50185 10.285 8.12945 9.64656 8.76246 9.00813C9.64435 8.12084 9.64435 7.08205 8.75705 6.18934C8.25389 5.68077 7.75073 5.18301 7.24756 4.67444C6.72817 4.15505 6.21419 3.63024 5.68938 3.11626C4.83996 2.28847 3.77953 2.28847 2.93551 3.12167C2.28627 3.76009 1.66408 4.41474 1.00402 5.04234C0.392645 5.62125 0.0842548 6.33001 0.0193305 7.15779C-0.0834662 8.50497 0.246565 9.7764 0.711856 11.0154C1.66408 13.5799 3.11405 15.8576 4.87242 17.946C7.24756 20.7702 10.0826 23.0047 13.3991 24.617C14.8924 25.342 16.4398 25.8993 18.1224 25.9912C19.2802 26.0562 20.2865 25.764 21.0927 24.8605C21.6445 24.2437 22.2667 23.681 22.851 23.0913C23.7167 22.2148 23.7221 21.1544 22.8618 20.2887C21.8339 19.2553 20.8005 18.2274 19.7671 17.1994Z" fill="#0089DC" />
                                <path d="M18.734 12.8874L20.7304 12.5465C20.4166 10.7124 19.5509 9.05143 18.2362 7.7313C16.8457 6.34084 15.0874 5.46437 13.1505 5.19385L12.8691 7.20109C14.3678 7.41209 15.7312 8.08839 16.8079 9.16505C17.825 10.1822 18.4905 11.4699 18.734 12.8874Z" fill="#0089DC" />
                                <path d="M21.8558 4.20926C19.551 1.90445 16.6348 0.449059 13.4156 0L13.1343 2.00724C15.9152 2.39679 18.4364 3.6574 20.4274 5.643C22.3156 7.53121 23.5546 9.91718 24.0037 12.5412L26.0001 12.2004C25.4753 9.15973 24.0416 6.40045 21.8558 4.20926Z" fill="#0089DC" />
                            </g>
                            <defs>
                                <clipPath id="clip0_216_2407">
                                    <rect width="26" height="26" fill="white" />
                                </clipPath>
                            </defs>
                        </svg>
                    </div>
                    <div className="flex-1">
                        <h3 className="text-[#0089DC] font-poppins text-[20px] font-[700] leading-[130%] mb-[6px]">
                            Never Miss a Call
                        </h3>
                        <p className="text-[#5C5C5C] font-poppins text-[14px] font-[500] leading-[140%]">
                            ääni ensures every customer's enquiry is handled, even during peak hours.
                        </p>
                    </div>
                </div>

                {/* Card 2 – Clock Icon */}
                <div className="relative bg-[#F1F9FF] border border-[#A8DEFF] rounded-[81px] h-auto p-6 flex flex-col sm:flex-row items-center text-center sm:text-left">
                    <div className="w-[70px] h-[70px] bg-white border border-[#A8DEFF] rounded-full flex items-center justify-center flex-shrink-0 mr-0 sm:mr-6 mb-4 sm:mb-0">
                        {/* Clock Icon */}
                        <svg width="26" height="26" viewBox="0 0 26 26" fill="none" xmlns="http://www.w3.org/2000/svg">
                            <circle cx="13" cy="13" r="11.5" stroke="#0089DC" strokeWidth="3" />
                            <path d="M13 7V13L17 15" stroke="#0089DC" strokeWidth="3" strokeLinecap="round" />
                        </svg>
                    </div>
                    <div className="flex-1">
                        <h3 className="text-[#0089DC] font-poppins text-[20px] font-[700] leading-[130%] mb-[6px]">
                            Save Time
                        </h3>
                        <p className="text-[#5C5C5C] font-poppins text-[14px] font-[500] leading-[140%]">
                            Automate routine tasks like appointment scheduling and FAQs, freeing your staff to focus on customer.
                        </p>
                    </div>
                </div>

                {/* Card 3 – Star Icon */}
                <div className="relative bg-[#F1F9FF] border border-[#A8DEFF] rounded-[81px] h-auto p-6 flex flex-col sm:flex-row items-center text-center sm:text-left">
                    <div className="w-[70px] h-[70px] bg-white border border-[#A8DEFF] rounded-full flex items-center justify-center flex-shrink-0 mr-0 sm:mr-6 mb-4 sm:mb-0">
                        {/* Star Icon */}
                        <svg width="30" height="30" viewBox="0 0 24 24" fill="#0089DC" xmlns="http://www.w3.org/2000/svg">
                            <path d="M12 2L14.65 8.39L21.5 9.27L16.5 14.14L17.9 21.02L12 17.77L6.1 21.02L7.5 14.14L2.5 9.27L9.35 8.39L12 2Z" />
                        </svg>
                    </div>
                    <div className="flex-1">
                        <h3 className="text-[#0089DC] font-poppins text-[20px] font-[700] leading-[130%] mb-[6px]">
                            Enhance Professionalism
                        </h3>
                        <p className="text-[#5C5C5C] font-poppins text-[14px] font-[500] leading-[140%]">
                            Provide a consistent, high-quality experience for every customer interaction.
                        </p>
                    </div>
                </div>

                {/* Card 4 – Organize Icon (Hierarchy) */}
                <div className="relative bg-[#F1F9FF] border border-[#A8DEFF] rounded-[81px] h-auto p-6 flex flex-col sm:flex-row items-center text-center sm:text-left">
                    <div className="w-[70px] h-[70px] bg-white border border-[#A8DEFF] rounded-full flex items-center justify-center flex-shrink-0 mr-0 sm:mr-6 mb-4 sm:mb-0">
                        {/* Hierarchy Icon */}
                        <svg width="28" height="28" viewBox="0 0 24 24" fill="#0089DC" xmlns="http://www.w3.org/2000/svg">
                            <path d="M6 2C4.9 2 4 2.9 4 4C4 5.1 4.9 6 6 6C7.1 6 8 5.1 8 4C8 2.9 7.1 2 6 2ZM18 2C16.9 2 16 2.9 16 4C16 5.1 16.9 6 18 6C19.1 6 20 5.1 20 4C20 2.9 19.1 2 18 2ZM12 10C10.9 10 10 10.9 10 12C10 13.1 10.9 14 12 14C13.1 14 14 13.1 14 12C14 10.9 13.1 10 12 10ZM6 18C4.9 18 4 18.9 4 20C4 21.1 4.9 22 6 22C7.1 22 8 21.1 8 20C8 18.9 7.1 18 6 18ZM18 18C16.9 18 16 18.9 16 20C16 21.1 16.9 22 18 22C19.1 22 20 21.1 20 20C20 18.9 19.1 18 18 18ZM12 16C10.34 16 9 17.34 9 19H15C15 17.34 13.66 16 12 16Z" />
                        </svg>
                    </div>
                    <div className="flex-1">
                        <h3 className="text-[#0089DC] font-poppins text-[20px] font-[700] leading-[130%] mb-[6px]">
                            Stay Organised
                        </h3>
                        <p className="text-[#5C5C5C] font-poppins text-[14px] font-[500] leading-[140%]">
                            Centralise customer details, call summaries, and schedules in one easy-to-use system.
                        </p>
                    </div>
                </div>
            </div>
        </div>
    </section>
}
