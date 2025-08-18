import React from "react";
import AudioPlayer from "../AudioPlayer";

export default function AutoRecording() {
    return <section className="py-20 px-4" style={{ background: 'linear-gradient(180deg, #FFF 0%, #E5F4FF 51.44%, #FFF 100%)' }}>
        <div className="max-w-7xl mx-auto">
            {/* Header with Logo */}
            <div className="mb-16">
                <div className="flex items-center gap-4 mb-4">
                    <h2 className="text-2xl lg:text-[36px] font-poppins font-[700] leading-[130%] text-[#171918]">
                        Listen to
                    </h2>
                    <img
                        src="https://api.builder.io/api/v1/image/assets/TEMP/32c0c2af7547da212e59af438745ac0e83d1af24?width=184"
                        alt="Aani Logo"
                        className="w-[70px] h-[45px] lg:w-[92px] lg:h-[59px] object-contain"
                    />
                    <h2 className="text-2xl lg:text-[36px] font-poppins font-[700] leading-[130%] text-[#171918]">
                        answer the phone live
                    </h2>
                </div>
            </div>

            {/* Audio Cards Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                <AudioPlayer
                    businessName="Ocean View Hotel"
                    businessType="Hotel"
                    initials="TS"
                    waveformImage="https://api.builder.io/api/v1/image/assets/TEMP/8708312fa1f5428d3af098fb2c3d5b9f3c49cbe9?width=442"
                    audioSrc="/audio/hotel.wav"
                />
                <AudioPlayer
                    businessName="SwiftLine"
                    businessType="Freight Brokers"
                    initials="DT"
                    waveformImage="https://api.builder.io/api/v1/image/assets/TEMP/e32260b5a2c4862e548e724a33a73c18c258d633?width=442"
                    audioSrc="/audio/freight-broker.wav"
                />
                <AudioPlayer
                    businessName="Horizon"
                    businessType="Real Estate Agencies"
                    initials="HN"
                    waveformImage="https://api.builder.io/api/v1/image/assets/TEMP/e32260b5a2c4862e548e724a33a73c18c258d633?width=442"
                    audioSrc="/audio/real-estate.wav"
                />
                <AudioPlayer
                    businessName="AutoCare Garage"
                    businessType="Car Repair Shops"
                    initials="CR"
                    waveformImage="https://api.builder.io/api/v1/image/assets/TEMP/e32260b5a2c4862e548e724a33a73c18c258d633?width=442"
                    audioSrc="/audio/garage.wav"
                />
            </div>
        </div>
    </section>
}
