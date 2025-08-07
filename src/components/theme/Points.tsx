import React from "react";

export default function Points() {
    return <section className="relative py-20 px-4" style={{ background: 'linear-gradient(180deg, #FFF 0%, #E5F4FF 51.44%, #FFF 100%)' }
    }>
        <div className="max-w-4xl mx-auto">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 lg:gap-8 mb-8">
                {/* Card 1 - Integrates with Booking Systems */}
                <div className="flex flex-col md:flex-row items-center md:items-start bg-white rounded-full shadow-[0_4px_0_0_rgba(0,137,220,0.30)] p-4 md:h-[84px] gap-2 text-center md:text-left">
                    <div className="flex-shrink-0 w-[42px] h-[42px] md:mr-4 mb-2 md:mb-0">
                        <div className="relative w-full h-full">
                            <svg width="42" height="42" viewBox="0 0 42 42" fill="none" xmlns="http://www.w3.org/2000/svg">
                                <circle cx="21" cy="21" r="21" fill="#0089DC" />
                            </svg>
                            <svg className="absolute top-[11px] left-[12px]" width="19" height="19" viewBox="0 0 19 19" fill="none" xmlns="http://www.w3.org/2000/svg">
                                <path d="M16.9616 5.65388V3.95772C16.9616 3.50787 16.7829 3.07645 16.4648 2.75836C16.1467 2.44027 15.7153 2.26157 15.2655 2.26157H13.0039V1.69618C13.0039 1.54623 12.9444 1.40243 12.8383 1.2964C12.7323 1.19037 12.5885 1.1308 12.4386 1.1308C12.2886 1.1308 12.1448 1.19037 12.0388 1.2964C11.9327 1.40243 11.8732 1.54623 11.8732 1.69618V2.26157H6.21932V1.69618C6.21932 1.54623 6.15975 1.40243 6.05372 1.2964C5.94769 1.19037 5.80389 1.1308 5.65394 1.1308C5.50399 1.1308 5.36018 1.19037 5.25415 1.2964C5.14812 1.40243 5.08855 1.54623 5.08855 1.69618V2.26157H2.82701C2.37717 2.26157 1.94574 2.44027 1.62765 2.75836C1.30956 3.07645 1.13086 3.50787 1.13086 3.95772V5.65388H16.9616Z" fill="white" />
                                <path d="M1.13086 6.78461V15.2654C1.13086 15.7152 1.30956 16.1466 1.62765 16.4647C1.94574 16.7828 2.37717 16.9615 2.82701 16.9615H15.2655C15.7153 16.9615 16.1467 16.7828 16.4648 16.4647C16.7829 16.1466 16.9616 15.7152 16.9616 15.2654V6.78461H1.13086ZM12.2407 10.0407L8.28297 13.433C8.1748 13.5255 8.03571 13.5737 7.89349 13.5682C7.75127 13.5626 7.61638 13.5036 7.51575 13.403L5.81959 11.7068C5.7166 11.6002 5.65962 11.4574 5.6609 11.3092C5.66219 11.1609 5.72165 11.0191 5.82648 10.9143C5.93131 10.8095 6.07311 10.75 6.22136 10.7487C6.3696 10.7474 6.51241 10.8044 6.61905 10.9074L7.94544 12.2338L11.5074 9.18071C11.5634 9.13018 11.629 9.09139 11.7003 9.06661C11.7716 9.04184 11.8471 9.03159 11.9224 9.03647C11.9978 9.04135 12.0713 9.06126 12.1388 9.09502C12.2063 9.12878 12.2664 9.17571 12.3154 9.23305C12.3645 9.29039 12.4016 9.35697 12.4245 9.42887C12.4475 9.50078 12.4558 9.57654 12.449 9.6517C12.4422 9.72686 12.4204 9.7999 12.3849 9.86651C12.3494 9.93312 12.3009 9.99194 12.2424 10.0395L12.2407 10.0407Z" fill="white" />
                            </svg>
                        </div>
                    </div>
                    <div className="flex-1 min-w-0">
                        <h3 className="text-[#0089DC] font-poppins text-[14px] font-[700] leading-[140%] mb-1">
                            Integrates with Bookings Systems
                        </h3>
                        <p className="text-[#5C5C5C] font-poppins text-[10px] font-[500] leading-[150%] tracking-[0.2px]">
                            Seamlessly connects with your existing scheduling software to manage appointments efficiently.
                        </p>
                    </div>
                </div>

                {/* Card 2 - Expert Managed Implementation */}
                <div className="flex flex-col md:flex-row items-center md:items-start bg-white rounded-full shadow-[0_4px_0_0_rgba(0,137,220,0.30)] p-4 md:h-[84px] gap-2 text-center md:text-left">
                    <div className="flex-shrink-0 w-[42px] h-[42px] md:mr-4 mb-2 md:mb-0">
                        <div className="relative w-full h-full">
                            <svg width="42" height="42" viewBox="0 0 42 42" fill="none" xmlns="http://www.w3.org/2000/svg">
                                <circle cx="21" cy="21" r="21" fill="#0089DC" />
                            </svg>
                            <svg className="absolute top-[11px] left-[12px]" width="18" height="18" viewBox="0 0 18 18" fill="none" xmlns="http://www.w3.org/2000/svg">
                                <path d="M11.25 4.875C10.836 4.875 10.5 4.539 10.5 4.125V3H7.5V4.125C7.5 4.539 7.164 4.875 6.75 4.875C6.336 4.875 6 4.539 6 4.125V3C6 2.17275 6.67275 1.5 7.5 1.5H10.5C11.3273 1.5 12 2.17275 12 3V4.125C12 4.539 11.664 4.875 11.25 4.875Z" fill="white" />
                                <path d="M9.5325 11.535C9.3975 11.5875 9.2025 11.625 9 11.625C8.7975 11.625 8.6025 11.5875 8.4225 11.52L0 8.71503V14.4375C0 15.5775 0.9225 16.5 2.0625 16.5H15.9375C17.0775 16.5 18 15.5775 18 14.4375V8.71503L9.5325 11.535Z" fill="white" />
                                <path d="M18 5.8125V7.53L9.18 10.47C9.12 10.4925 9.06 10.5 9 10.5C8.94 10.5 8.88 10.4925 8.82 10.47L0 7.53V5.8125C0 4.6725 0.9225 3.75 2.0625 3.75H15.9375C17.0775 3.75 18 4.6725 18 5.8125Z" fill="white" />
                            </svg>
                        </div>
                    </div>
                    <div className="flex-1 min-w-0">
                        <h3 className="text-[#0089DC] font-poppins text-[14px] font-[700] leading-[140%] mb-1">
                            Expert Managed Implementation
                        </h3>
                        <p className="text-[#5C5C5C] font-poppins text-[10px] font-[500] leading-[150%] tracking-[0.2px]">
                            Professional setup and configuration ensuring your system works perfectly from day one.
                        </p>
                    </div>
                </div>
            </div>

            {/* Card 3 - Anti-Hallucination */}
            <div className="flex justify-center">
                <div className="flex flex-col md:flex-row items-center md:items-start bg-white rounded-full shadow-[0_4px_0_0_rgba(0,137,220,0.30)] p-4 md:h-[84px] gap-2 text-center md:text-left max-w-[425px] w-full">
                    <div className="flex-shrink-0 w-[42px] h-[42px] md:mr-4 mb-2 md:mb-0">
                        <div className="relative w-full h-full">
                            <svg width="42" height="42" viewBox="0 0 42 42" fill="none" xmlns="http://www.w3.org/2000/svg">
                                <circle cx="21" cy="21" r="21" fill="#0089DC" />
                            </svg>
                            <svg className="absolute top-[12px] left-[12px]" width="18" height="18" viewBox="0 0 18 18" fill="none" xmlns="http://www.w3.org/2000/svg">
                                <path d="M16.5553 4.63318C16.5338 4.15964 16.5338 3.70762 16.5338 3.25561C16.5338 2.88969 16.254 2.60987 15.888 2.60987C13.1975 2.60987 11.1526 1.83498 9.45216 0.177578C9.19387 -0.0591928 8.80642 -0.0591928 8.54813 0.177578C6.84768 1.83498 4.80283 2.60987 2.11225 2.60987C1.74633 2.60987 1.46651 2.88969 1.46651 3.25561C1.46651 3.70762 1.46651 4.15964 1.44499 4.63318C1.35889 9.15336 1.22974 15.3525 8.7849 17.957L9.00014 18L9.21539 17.957C16.749 15.3525 16.6414 9.17489 16.5553 4.63318ZM8.48355 10.8969C8.3544 11.0045 8.20373 11.0691 8.03153 11.0691H8.01001C7.83781 11.0691 7.66562 10.983 7.55799 10.8538L5.5562 8.63677L6.52481 7.77578L8.09611 9.51928L11.5831 6.20448L12.4656 7.15157L8.48355 10.8969Z" fill="white" />
                            </svg>
                        </div>
                    </div>
                    <div className="flex-1 min-w-0">
                        <h3 className="text-[#0089DC] font-poppins text-[14px] font-[700] leading-[140%] mb-1">
                            Anti-Hallucination Conversation Guardrails
                        </h3>
                        <p className="text-[#5C5C5C] font-poppins text-[10px] font-[500] leading-[150%] tracking-[0.2px]">
                            Advanced AI safety measures ensuring accurate and reliable communication with your customers.
                        </p>
                    </div>
                </div>
            </div>
        </div>
    </section>
}
