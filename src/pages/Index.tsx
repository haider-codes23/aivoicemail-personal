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

      <section className="flex items-center justify-center w-full py-10 px-4">
        <div className="flex flex-col md:flex-row items-center md:items-center gap-6 border border-[#0089dc] bg-[#F1F9FF] rounded-[150px] px-8 py-10 md:px-12 md:py-12 max-w-4xl shadow-sm w-full">

          {/* Left Icon */}
          <div className="flex-shrink-0 flex items-center justify-center">
            <img
              src="/images/hipaa-logo.png"
              alt="HIPAA Compliance Badge"
              className="object-contain"
            />
          </div>

          {/* Right Content */}
          <div className="flex flex-col justify-center text-center md:text-left">
            <h2 className="flex items-center justify-center md:justify-start gap-2 text-gray-900 font-bold">
              <span className="text-[22px] sm:text-[26px] md:text-[34px]">HIPAA-compliant</span>
              <img
                src="https://api.builder.io/api/v1/image/assets/TEMP/53799644e6603841bc60baaefa6482466855a828?width=208"
                alt="Aani Logo"
                className="w-[45px] h-[45px] md:w-[90px] md:h-[55px] object-contain"
              />
            </h2>
            <p className="mt-1 max-w-lg font-medium text-base md:text-lg">
              keeps every patient conversation and record secure so you can focus on care with total peace of mind.
            </p>
          </div>
        </div>
      </section>


      {/* Interview Aani Yourself Section */}
      <Interview />

      {/* Business Categories Slider Section */}
      <BusinessSlider />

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
