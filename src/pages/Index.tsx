import { Footer } from "@/components/ui/footer";
import HeroNew from "../components/theme/HeroNew";
import Points from "../components/theme/Points";
import Interview from "../components/theme/Interview";
import BusinessSlider from "../components/BusinessSlider";
import AutoRecording from "../components/theme/AutoRecording";
import Communication from "../components/theme/Communication";
import Mobile from "../components/theme/Mobile";
import ExpertSession from "../components/theme/ExpertSession";
import Calendar from "../components/theme/Calendar";

const Index = () => {
  const playDemoAudio = (businessType: string) => {
    console.log(`Playing demo for ${businessType}`);
  };
  return <main className="min-h-screen">
    <div className="relative z-10 bg-white">
      <HeroNew />

      <section>
        <div className="flex justify-center" >
          <img src="/images/sound_waves.png" alt="Decorative frame" />
        </div>
      </section>

      <Points />

      {/* Interview Aani Yourself Section */}
      <Interview />

      {/* Business Categories Slider Section */}
      <BusinessSlider />

      {/* Aani Receptionist Section */}
      <section className="py-20 px-4 bg-white">
        <div className="max-w-5xl mx-auto">
          <div className="flex flex-col gap-4 md:gap-6 text-center">
            {/* First Line: ääni + receptionist with gradient */}
            <div className="flex flex-col md:flex-row items-center gap-4 md:gap-6 md:ml-[65px]">
              <img
                src="https://api.builder.io/api/v1/image/assets/TEMP/4a348075281d233ce4c106c0a561938c16a8158a?width=258"
                alt="Aani Logo"
                className="w-[80px] h-[52px] md:w-[129px] md:h-[83px] object-contain mx-auto md:mx-0"
              />
              <h1 className="text-4xl md:text-5xl lg:text-[64px] font-bold bg-gradient-to-r from-[#A347DD] via-[#EC407A] to-[#FF9800] text-transparent bg-clip-text">
                Ai Concierge Please
              </h1>
            </div>

            {/* Second Line: "will get you" */}
            <h2 className="text-4xl md:text-5xl lg:text-[64px] font-poppins font-bold leading-[130%] text-[#171918]">
              will get you
            </h2>

            {/* Third Line: "more customers" */}
            <h2 className="text-4xl md:text-5xl lg:text-[64px] font-poppins font-bold leading-[130%] text-[#171918] md:text-end md:mr-6">
              more customers
            </h2>
          </div>
        </div>
      </section>

      {/* Language/Mobile Section */}
      <Mobile />

      {/* Audio Recording Section */}
      <AutoRecording />

      {/* Seamless Communication Section */}
      <Communication />

      <ExpertSession />

      <Calendar />
    </div>

    {/* <div className="relative">
      <LampContainer>
        <motion.div id="interview-section" initial={{
          opacity: 0.5,
          y: 100
        }} whileInView={{
          opacity: 1,
          y: 0
        }} transition={{
          delay: 0.3,
          duration: 0.8,
          ease: "easeInOut"
        }} className="flex flex-col items-center space-y-8 py-4 md:py-8">
          <h2 className="text-white text-center text-4xl font-medium tracking-tight md:text-7xl">
            Interview ääni Yourself:
          </h2>
          <div className="w-full max-w-md mx-auto">
            <ContactForm />
          </div>
          <p className="text-slate-300 text-lg italic">
            Don't send your customers to voicemail. Send them to your AI booking agent instead.
          </p>

          <div className="w-full max-w-6xl space-y-8">
            <h2 className="text-2xl font-semibold text-slate-300 text-center">
              Get an agent configured to your business
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 px-[15px]">
              <Button
                variant="outline"
                size="lg"
                onClick={() => playDemoAudio('restaurants')}
                className="border-[#5d4fa4] w-full h-auto py-6 flex flex-col items-center gap-3 hover:bg-cyan-50/10 bg-transparent text-slate-300"
              >
                <Hotel className="w-8 h-8 text-[#5d4fa4]" />
                <span className="font-medium">For Restaurants</span>
                <span className="text-sm opacity-80">Never miss a booking opportunity</span>
              </Button>

              <Button variant="outline" size="lg" onClick={() => playDemoAudio('freight')} className="border-[#5d4fa4] w-full h-auto py-6 flex flex-col items-center gap-3 hover:bg-cyan-50/10 bg-transparent text-slate-300">
                <Truck className="w-8 h-8 text-[#5d4fa4]" />
                <span className="font-medium">For Freight Brokers</span>
                <span className="text-sm opacity-80">Receive more carrier quotes</span>
              </Button>

              <Button variant="outline" size="lg" onClick={() => playDemoAudio('realestate')} className="border-[#5d4fa4] w-full h-auto py-6 flex flex-col items-center gap-3 hover:bg-cyan-50/10 bg-transparent text-slate-300">
                <Home className="w-8 h-8 text-[#5d4fa4]" />
                <span className="font-medium">For Real Estate Agencies</span>
                <span className="text-sm opacity-80">Find more tenants</span>
              </Button>

              <Button variant="outline" size="lg" onClick={() => playDemoAudio('hotels')} className="border-[#5d4fa4] w-full h-auto py-6 flex flex-col items-center gap-3 hover:bg-cyan-50/10 bg-transparent text-slate-300">
                <Hotel className="w-8 h-8 text-[#5d4fa4]" />
                <span className="font-medium">For Hotels</span>
                <span className="text-sm opacity-80">Maximize occupancy rates</span>
              </Button>

              <Button variant="outline" size="lg" onClick={() => playDemoAudio('carrepair')} className="border-[#5d4fa4] w-full h-auto py-6 flex flex-col items-center gap-3 hover:bg-cyan-50/10 bg-transparent text-slate-300">
                <Car className="w-8 h-8 text-[#5d4fa4]" />
                <span className="font-medium">For Car Repair Shops</span>
                <span className="text-sm opacity-80">Book more service appointments</span>
              </Button>

              <Button variant="outline" size="lg" onClick={() => playDemoAudio('trades')} className="border-[#5d4fa4] w-full h-auto py-6 flex flex-col items-center gap-3 hover:bg-cyan-50/10 bg-transparent text-slate-300">
                <Wrench className="w-8 h-8 text-[#5d4fa4]" />
                <span className="font-medium">For Tradespeople</span>
                <span className="text-sm opacity-80">Book more jobs</span>
              </Button>
            </div>
          </div>
        </motion.div>
      </LampContainer>
    </div>

    <PlatformShowcase />

    <Integration />

    <section className="py-24 bg-slate-50">
      <div className="container mx-auto px-4">
        <motion.div initial={{
          opacity: 0,
          y: 20
        }} whileInView={{
          opacity: 1,
          y: 0
        }} transition={{
          duration: 0.8
        }} className="text-center mb-12">
          <h2 className="text-3xl md:text-4xl font-bold text-slate-900 mb-4">
            Have any questions? Book a demo call below
          </h2>
          <p className="text-lg text-slate-600">
            Our experts are here to show you how Aani can help your business
          </p>
        </motion.div>

        <div className="w-full md:aspect-[4/3] aspect-[3/4] max-w-5xl mx-auto rounded-xl overflow-hidden shadow-lg border">
          <iframe src="https://cal.com/senna-coirconsulting.com/aani-demo" width="100%" height="100%" frameBorder="0" className="w-full h-full" />
        </div>
      </div>
    </section> */}

    <Footer />
  </main>;
};
export default Index;
