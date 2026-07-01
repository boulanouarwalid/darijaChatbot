import React, { useState, useEffect } from 'react';
import { 
  MessageSquare, 
  MapPin, 
  Languages, 
  Mic, 
  ChevronRight, 
  ArrowRight, 
  Star,
  Quote,
  ShieldCheck,
  Sparkles
} from 'lucide-react';
import { ZelligeCornerOrnament, ZelligeTileOverlay } from './ZelligePattern';

export default function LandingPage({ onNavigateToChat }) {
  const [activeTestimonial, setActiveTestimonial] = useState(0);

  const testimonials = [
    {
      name: "Yassine Mansouri",
      role: "Sidi Maarouf, Casablanca",
      quote: "طوب بزاف! عاوني بزاف باش نتواصل ونتبع السلعة ديالي بكل سهولة وبالدارجة المغربية. كيهضر بحالي تماماً!",
      rating: 5,
      avatarBg: "from-amber-400 to-orange-500",
      avatarText: "YM"
    },
    {
      name: "Salma El Fassi",
      role: "Fes Medina",
      quote: "You can use it to review who order is for. Translation is fast and accurate. Best local recommendations for traditional Moroccan items!",
      rating: 5,
      avatarBg: "from-rose-400 to-red-500",
      avatarText: "SF"
    },
    {
      name: "Reda Bennani",
      role: "Agdal, Rabat",
      quote: "We want to check shipping and translation. Highly recommended. C'est magique, il comprend parfaitement notre darija marocaine.",
      rating: 5,
      avatarBg: "from-teal-400 to-emerald-500",
      avatarText: "RB"
    }
  ];

  // Auto slide testimonials
  useEffect(() => {
    const timer = setInterval(() => {
      setActiveTestimonial(prev => (prev + 1) % testimonials.length);
    }, 4500);
    return () => clearInterval(timer);
  }, [testimonials.length]);

  const features = [
    {
      icon: <MessageSquare className="w-6 h-6 text-[#B85C38]" />,
      title: "Seamless Darija Chat",
      desc: "Chat effortlessly, translate, get local information, in your native dialect."
    },
    {
      icon: <MapPin className="w-6 h-6 text-[#B85C38]" />,
      title: "Local Recommendations",
      desc: "Chat effortlessly, translate, get local information and more in your districts."
    },
    {
      icon: <Languages className="w-6 h-6 text-[#B85C38]" />,
      title: "Real-time Translation",
      desc: "Real-time translation, studies and information, and communications."
    },
    {
      icon: <Mic className="w-6 h-6 text-[#B85C38]" />,
      title: "Voice Recognition",
      desc: "Voice recognition and response, voice and your native dialect."
    }
  ];

  const steps = [
    {
      num: "01",
      title: "Seamless Chat",
      desc: "Chat effortlessly, translate, get local information in your native dialect."
    },
    {
      num: "02",
      title: "Step it Works",
      desc: "Translation process order and local recommendations."
    },
    {
      num: "03",
      title: "How it Works",
      desc: "Translates communication and performance updates."
    }
  ];

  return (
    <div className="relative min-h-screen bg-[#FAF8F5] overflow-hidden pt-20">
      <ZelligeTileOverlay />
      
      {/* Corner Ornaments */}
      <ZelligeCornerOrnament className="absolute top-16 left-0 w-32 h-32 opacity-80" />
      <ZelligeCornerOrnament className="absolute bottom-0 right-0 w-36 h-36 rotate-180 opacity-80" />

      {/* Hero Section */}
      <section className="container mx-auto px-6 py-12 md:py-20 relative z-10">
        <div className="flex flex-col lg:flex-row items-center justify-between gap-12">
          
          {/* Left Text */}
          <div className="flex-1 text-left max-w-xl animate-fade-in">
            <div className="inline-flex items-center gap-2 bg-[#FAF0EB] text-[#B85C38] px-3 py-1.5 rounded-full text-xs font-semibold uppercase tracking-wider mb-6 border border-[#F4E2D8] shadow-sm">
              <Sparkles className="w-3.5 h-3.5" />
              Moroccan-First Conversational AI
            </div>
            
            <h1 className="text-4xl md:text-5xl lg:text-6xl font-extrabold text-[#2D3142] leading-tight tracking-tight mb-6">
              Marhaba! Discover <span className="text-[#B85C38]">DarijaBot</span>, Your AI Assistant for Moroccan Darija
            </h1>
            
            <p className="text-base md:text-lg text-[#6C7A89] leading-relaxed mb-8">
              Chat effortlessly, translate, get local information, and more, all in your native dialect. The first platform dedicated to understanding Moroccan Darija.
            </p>
            
            <button
              onClick={onNavigateToChat}
              className="inline-flex items-center gap-3 bg-[#E59500] hover:bg-[#C98200] text-white font-semibold px-8 py-4 rounded-full text-base transition-all duration-300 transform hover:-translate-y-1 shadow-lg hover:shadow-xl active:translate-y-0"
              style={{ fontFamily: 'var(--font-heading)' }}
            >
              Try DarijaBot Now
              <ChevronRight className="w-5 h-5" />
            </button>
          </div>

          {/* Right Phone Mockup - High Fidelity Representation */}
          <div className="flex-1 flex justify-center relative animate-float">
            
            {/* Background geometric zellige glow */}
            <div className="absolute w-72 h-72 rounded-full bg-[#FAF0EB] blur-3xl opacity-60 -z-10 top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2"></div>
            
            {/* Phone Container */}
            <div className="w-[310px] h-[600px] bg-[#2D3142] rounded-[40px] p-3 shadow-2xl border-4 border-[#2D3142] relative overflow-hidden flex flex-col">
              
              {/* Speaker & Camera notch */}
              <div className="absolute top-0 left-1/2 transform -translate-x-1/2 h-5 w-32 bg-[#2D3142] rounded-b-xl z-20 flex justify-center items-center">
                <div className="w-12 h-1 bg-[#4B5563] rounded-full mb-1"></div>
              </div>
              
              {/* Phone Inner Screen */}
              <div className="flex-1 bg-[#FAF8F5] rounded-[32px] overflow-hidden flex flex-col relative pt-4">
                
                {/* App Header inside phone */}
                <div className="bg-[#1E3A5F] text-white p-3 pt-4 flex items-center justify-between shadow-md">
                  <div className="flex items-center gap-2">
                    <div className="w-7 h-7 rounded-full bg-white flex items-center justify-center p-0.5 shadow-sm">
                      {/* Logo mockup */}
                      <svg viewBox="0 0 100 100" fill="none" className="w-full h-full">
                        <circle cx="50" cy="50" r="45" fill="#B85C38"/>
                        <path d="M50 20 L58 40 L78 45 L58 50 L50 70 L42 50 L22 45 L42 40 Z" fill="#E59500"/>
                      </svg>
                    </div>
                    <div>
                      <h4 className="text-[12px] font-bold tracking-wide">DarijaBot</h4>
                      <p className="text-[7px] text-[#A3E635] flex items-center gap-0.5 font-medium">
                        <span className="w-1.5 h-1.5 rounded-full bg-[#A3E635] inline-block"></span> Online
                      </p>
                    </div>
                  </div>
                  <div className="w-4 h-4 rounded-full bg-[#FAF8F5]/10 flex items-center justify-center">
                    <span className="text-[8px]">⋮</span>
                  </div>
                </div>

                {/* Messages Body */}
                <div className="flex-1 p-3 overflow-y-auto space-y-3 flex flex-col justify-start text-[10px]">
                  
                  {/* Robot message */}
                  <div className="flex items-start gap-2 max-w-[85%] animate-fade-in">
                    <div className="w-5 h-5 rounded-full bg-[#B85C38] text-white flex items-center justify-center text-[7px] font-bold mt-0.5">
                      🤖
                    </div>
                    <div className="bg-[#F3EFEB] text-[#2D3142] p-2.5 rounded-2xl rounded-tl-none shadow-sm font-medium">
                      Labass? Chno khbark?
                    </div>
                  </div>
                  
                  {/* User message */}
                  <div className="flex items-start gap-2 max-w-[85%] self-end animate-fade-in delay-200">
                    <div className="bg-[#B85C38] text-white p-2.5 rounded-2xl rounded-tr-none shadow-sm ml-auto">
                      Labass, baghi nttbe' order diali ORD-3990
                    </div>
                  </div>

                  {/* Robot message with map */}
                  <div className="flex items-start gap-2 max-w-[85%] animate-fade-in delay-500">
                    <div className="w-5 h-5 rounded-full bg-[#B85C38] text-white flex items-center justify-center text-[7px] font-bold mt-0.5">
                      🤖
                    </div>
                    <div className="bg-[#F3EFEB] text-[#2D3142] p-2.5 rounded-2xl rounded-tl-none shadow-sm space-y-2">
                      <p>Tbe'i mm hnaya, order dialek ra jayi f triq!</p>
                      
                      {/* Map Mockup */}
                      <div className="w-40 h-20 rounded-lg overflow-hidden border border-gray-300 relative shadow-inner bg-[#E2E8F0]">
                        {/* Fake map drawing */}
                        <div className="absolute inset-0 bg-[#E2E8F0] opacity-40"></div>
                        <div className="absolute w-2 h-16 bg-white rotate-12 left-10 top-0 shadow-sm"></div>
                        <div className="absolute h-2 w-36 bg-white -rotate-12 left-0 top-10 shadow-sm"></div>
                        
                        {/* Truck and Pin */}
                        <div className="absolute left-16 top-6 text-[14px]">🚚</div>
                        <div className="absolute left-24 top-10 text-[10px] text-[#D9383A]">📍</div>
                      </div>
                      <p className="text-[7.5px] text-[#B85C38] font-bold">Chouf r'map dialek...</p>
                    </div>
                  </div>

                  {/* User message */}
                  <div className="flex items-start gap-2 max-w-[85%] self-end animate-fade-in delay-750">
                    <div className="bg-[#B85C38] text-white p-2.5 rounded-2xl rounded-tr-none shadow-sm ml-auto">
                      Chokran bzaf!
                    </div>
                  </div>
                </div>

                {/* Input box */}
                <div className="p-2 border-t border-[#E6E1DC] bg-white flex items-center gap-2 rounded-b-[32px]">
                  <div className="flex-1 bg-[#F4EFEB] rounded-full px-3 py-1.5 text-[8.5px] text-gray-400 flex items-center justify-between">
                    <span>Type a message...</span>
                    <span>🎤</span>
                  </div>
                  <div className="w-5 h-5 rounded-full bg-[#1E3A5F] flex items-center justify-center text-white text-[7px] shadow-sm">
                    ➔
                  </div>
                </div>
              </div>

              {/* Bot Mascot Sticker on the side */}
              <div className="absolute bottom-[80px] right-[-10px] w-24 h-24 pointer-events-none drop-shadow-lg z-30 transition-all duration-300 hover:scale-105">
                <svg viewBox="0 0 100 100" className="w-full h-full">
                  {/* Tarboosh/Fez Hat */}
                  <path d="M42 20 L58 20 L62 30 L38 30 Z" fill="#D9383A"/>
                  <line x1="50" y1="20" x2="65" y2="28" stroke="#1E1E1E" strokeWidth="2"/>
                  <circle cx="65" cy="28" r="3" fill="#E59500"/>
                  
                  {/* Robot Head */}
                  <rect x="30" y="30" width="40" height="34" rx="14" fill="#E2E8F0" stroke="#2D3142" strokeWidth="3"/>
                  
                  {/* Face Screen */}
                  <rect x="36" y="36" width="28" height="18" rx="6" fill="#1E3A5F"/>
                  
                  {/* Eyes */}
                  <ellipse cx="44" cy="45" rx="3" ry="1.5" fill="#58C4DC"/>
                  <ellipse cx="56" cy="45" rx="3" ry="1.5" fill="#58C4DC"/>
                  
                  {/* Smile */}
                  <path d="M46 50 Q50 53 54 50" stroke="#58C4DC" strokeWidth="1.5" fill="none"/>
                  
                  {/* Robot Body */}
                  <path d="M35 64 L65 64 L72 85 L28 85 Z" fill="#E2E8F0" stroke="#2D3142" strokeWidth="3"/>
                  
                  {/* Chest Screen */}
                  <circle cx="50" cy="74" r="5" fill="#E59500"/>
                </svg>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="bg-white py-16 md:py-24 border-t border-b border-[#E6E1DC] relative z-10">
        <div className="container mx-auto px-6">
          <div className="text-center max-w-2xl mx-auto mb-16 animate-fade-in">
            <h2 className="text-3xl md:text-4xl font-extrabold text-[#2D3142] mb-4">
              What DarijaBot Can Do for You
            </h2>
            <p className="text-[#6C7A89] text-sm md:text-base">
              Explore custom conversational features optimized explicitly for Moroccan dialect, logistics, and culture.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            {features.map((feat, index) => (
              <div 
                key={index} 
                className="bg-[#FAF8F5] p-8 rounded-3xl border border-[#E6E1DC] shadow-premium shadow-premium-hover transition-all-custom text-left group"
              >
                <div className="w-12 h-12 rounded-2xl bg-[#FAF0EB] flex items-center justify-center mb-6 group-hover:bg-[#B85C38]/10 transition-all-custom">
                  {feat.icon}
                </div>
                <h3 className="text-lg font-bold text-[#2D3142] mb-3 group-hover:text-[#B85C38] transition-all-custom">
                  {feat.title}
                </h3>
                <p className="text-sm text-[#6C7A89] leading-relaxed">
                  {feat.desc}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* How it Works Section */}
      <section className="py-16 md:py-24 relative z-10">
        <div className="container mx-auto px-6">
          <div className="text-center max-w-2xl mx-auto mb-16">
            <h2 className="text-3xl md:text-4xl font-extrabold text-[#2D3142] mb-4">
              How it Works
            </h2>
            <p className="text-[#6C7A89] text-sm md:text-base">
              Chat virtual assistant chatbot for Moroccan speakers. Streamlined integration in three simple steps.
            </p>
          </div>

          <div className="flex flex-col lg:flex-row items-center justify-center gap-8 lg:gap-4 max-w-5xl mx-auto">
            {steps.map((step, index) => (
              <React.Fragment key={index}>
                <div className="flex-1 bg-white p-8 rounded-3xl border border-[#E6E1DC] shadow-premium text-center relative w-full">
                  <div className="absolute top-4 right-6 text-3xl font-extrabold text-[#B85C38]/10 select-none">
                    {step.num}
                  </div>
                  <div className="w-14 h-14 rounded-full bg-[#FEF6E5] text-[#E59500] flex items-center justify-center mx-auto mb-6 text-xl font-bold">
                    {index === 0 && <MessageSquare className="w-6 h-6" />}
                    {index === 1 && <Sparkles className="w-6 h-6" />}
                    {index === 2 && <ShieldCheck className="w-6 h-6" />}
                  </div>
                  <h3 className="text-lg font-bold text-[#2D3142] mb-3">
                    {step.title}
                  </h3>
                  <p className="text-xs md:text-sm text-[#6C7A89] leading-relaxed">
                    {step.desc}
                  </p>
                </div>
                {index < 2 && (
                  <div className="hidden lg:flex items-center text-[#FAF0EB]">
                    <ArrowRight className="w-6 h-6 text-[#E59500]" />
                  </div>
                )}
              </React.Fragment>
            ))}
          </div>
        </div>
      </section>

      {/* Testimonials Slider */}
      <section className="bg-white py-16 md:py-24 border-t border-[#E6E1DC] relative z-10">
        <div className="container mx-auto px-6">
          <div className="text-center max-w-2xl mx-auto mb-12">
            <h2 className="text-3xl md:text-4xl font-extrabold text-[#2D3142] mb-4">
              Testimonial
            </h2>
            <p className="text-[#6C7A89] text-sm md:text-base">
              Satisfied feedback from Moroccan users using DarijaBot daily.
            </p>
          </div>

          <div className="max-w-2xl mx-auto">
            {/* Card wrapper */}
            <div className="bg-[#FAF8F5] p-8 md:p-10 rounded-[32px] border border-[#E6E1DC] shadow-premium relative min-h-[220px] flex flex-col justify-between transition-all duration-500 transform scale-100">
              <Quote className="absolute top-6 right-8 w-12 h-12 text-[#FAF0EB] z-0" />
              
              <div className="relative z-10">
                <div className="flex items-center gap-1 mb-4 text-[#E59500]">
                  {[...Array(testimonials[activeTestimonial].rating)].map((_, i) => (
                    <Star key={i} className="w-4 h-4 fill-current" />
                  ))}
                </div>
                <p className="text-base md:text-lg text-[#2D3142] italic font-medium leading-relaxed mb-6">
                  "{testimonials[activeTestimonial].quote}"
                </p>
              </div>

              <div className="flex items-center gap-4 relative z-10 border-t border-[#E6E1DC] pt-4">
                <div className={`w-12 h-12 rounded-full bg-gradient-to-tr ${testimonials[activeTestimonial].avatarBg} flex items-center justify-center text-white font-bold text-sm shadow-sm`}>
                  {testimonials[activeTestimonial].avatarText}
                </div>
                <div className="text-left">
                  <h4 className="font-bold text-[#2D3142]">{testimonials[activeTestimonial].name}</h4>
                  <p className="text-xs text-[#6C7A89]">{testimonials[activeTestimonial].role}</p>
                </div>
              </div>
            </div>

            {/* Slider Dots */}
            <div className="flex justify-center gap-2.5 mt-8">
              {testimonials.map((_, idx) => (
                <button
                  key={idx}
                  onClick={() => setActiveTestimonial(idx)}
                  className={`w-2.5 h-2.5 rounded-full transition-all duration-300 ${
                    idx === activeTestimonial ? 'w-8 bg-[#B85C38]' : 'bg-[#E6E1DC]'
                  }`}
                  aria-label={`Go to slide ${idx + 1}`}
                />
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Floating CTA Widget (Bottom Right Chat Now) */}
      <div 
        onClick={onNavigateToChat}
        className="fixed bottom-6 right-6 z-50 bg-[#1E3A5F] hover:bg-[#2A5A88] text-white px-5 py-3 rounded-full flex items-center gap-3 cursor-pointer shadow-2xl hover:shadow-xl transition-all-custom transform hover:-translate-y-1 active:translate-y-0"
      >
        <div className="w-7 h-7 rounded-full bg-white/20 flex items-center justify-center">
          <MessageSquare className="w-4 h-4" />
        </div>
        <span className="font-semibold text-xs tracking-wider uppercase">Chat Now</span>
      </div>
    </div>
  );
}
