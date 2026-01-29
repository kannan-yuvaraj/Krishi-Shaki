import React, { useRef } from 'react';
import { motion, Variants } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { Button } from '../ui/Common';
import { Camera, Store, Map, MessageSquare, ArrowRight } from 'lucide-react';

// --- Reusable Animated Component ---
const AnimatedDiv: React.FC<{ children: React.ReactNode; className?: string; stagger?: number }> = ({ children, className, stagger = 0.1 }) => (
  <motion.div
    initial="hidden"
    whileInView="visible"
    viewport={{ once: true, amount: 0.3 }}
    transition={{ staggerChildren: stagger }}
    className={className}
  >
    {children}
  </motion.div>
);

// By explicitly typing with `Variants`, TypeScript can correctly infer
// the literal type for `ease` and resolve the type mismatch.
const fadeInSlideUp: Variants = {
  hidden: { opacity: 0, y: 20 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.6, ease: 'easeOut' } },
};


// --- Landing Page Sections ---

const Header: React.FC = () => {
  const navigate = useNavigate();
  return (
    <header className="fixed top-0 left-0 right-0 z-50 bg-white/80 backdrop-blur-md">
      <div className="container mx-auto px-6 py-4 flex justify-between items-center">
        <div className="flex items-center gap-2 cursor-pointer" onClick={() => navigate('/')}>
          <span className="bg-fresh text-white p-2 rounded-lg font-bold text-lg leading-none">KS</span>
          <span className="text-xl font-bold text-primary">Krishi Sakhi</span>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline" size="sm" onClick={() => navigate('/login')}>Login</Button>
          <Button variant="primary" size="sm" onClick={() => navigate('/onboarding')}>Sign Up</Button>
        </div>
      </div>
    </header>
  );
};

const Hero: React.FC = () => {
  const navigate = useNavigate();
  return (
    <section className="relative bg-gradient-to-b from-soft to-white pt-32 pb-20 text-center overflow-hidden">
      <div className="absolute -top-40 -left-40 w-96 h-96 bg-primary/5 rounded-full blur-3xl" />
      <div className="absolute -bottom-40 -right-40 w-96 h-96 bg-fresh/5 rounded-full blur-3xl" />
      <div className="container mx-auto px-6 relative">
        <AnimatedDiv>
          <motion.h1 variants={fadeInSlideUp} className="text-4xl md:text-6xl font-extrabold text-primary leading-tight">
            Cultivating Tomorrow's Harvest<br />with AI Precision
          </motion.h1>
          <motion.p variants={fadeInSlideUp} className="mt-6 max-w-2xl mx-auto text-lg text-gray-600">
            Krishi Sakhi is a national-scale AgriTech platform empowering Indian farmers with data-driven insights, AI-powered diagnostics, and a transparent marketplace.
          </motion.p>
          <motion.div variants={fadeInSlideUp} className="mt-10 flex justify-center items-center gap-4">
            <Button size="lg" className="shadow-lg shadow-primary/20" onClick={() => navigate('/onboarding')}>
              Get Started for Free <ArrowRight size={20} className="ml-2" />
            </Button>
            <Button size="lg" variant="ghost" onClick={() => navigate('/app/market-insights')}>
              View Market Prices
            </Button>
          </motion.div>
        </AnimatedDiv>
      </div>
    </section>
  );
};

const FeatureCard: React.FC<{ icon: React.ReactNode; title: string; description: string }> = ({ icon, title, description }) => {
  const cardRef = useRef<HTMLDivElement>(null);

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const card = cardRef.current;
    if (!card) return;
    const { left, top, width, height } = card.getBoundingClientRect();
    const x = (e.clientX - left - width / 2) / (width / 2);
    const y = (e.clientY - top - height / 2) / (height / 2);
    card.style.transform = `perspective(1000px) rotateY(${x * 8}deg) rotateX(${-y * 8}deg) scale3d(1.05, 1.05, 1.05)`;
    card.style.boxShadow = '0 30px 50px -20px rgba(0, 0, 0, 0.2)';
  };

  const handleMouseLeave = () => {
    const card = cardRef.current;
    if (!card) return;
    card.style.transform = 'perspective(1000px) rotateY(0) rotateX(0) scale3d(1, 1, 1)';
    card.style.boxShadow = '0 10px 15px -3px rgba(0, 0, 0, 0.05)';
  };

  return (
    <motion.div
      ref={cardRef}
      variants={fadeInSlideUp}
      className="bg-white p-8 rounded-2xl shadow-md hover:shadow-2xl transition-all duration-300 ease-out border"
      style={{ transformStyle: 'preserve-3d' }}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
    >
      <div className="bg-soft text-primary p-4 rounded-full inline-block mb-4" style={{ transform: 'translateZ(40px)' }}>
        {icon}
      </div>
      <h3 className="text-xl font-bold text-gray-800 mb-2" style={{ transform: 'translateZ(30px)' }}>{title}</h3>
      <p className="text-gray-600" style={{ transform: 'translateZ(20px)' }}>{description}</p>
    </motion.div>
  );
};

const Features: React.FC = () => {
  const features = [
    { icon: <Camera size={28} />, title: "AI Crop Diagnostics", description: "Instantly detect pests and diseases with 95% accuracy by uploading a photo." },
    { icon: <Store size={28} />, title: "Smart Marketplace", description: "Connect directly with buyers and get fair prices for your AI-verified, high-quality produce." },
    { icon: <Map size={28} />, title: "Community Pest Alerts", description: "Receive real-time warnings about pest outbreaks in your area from fellow farmers." },
    { icon: <MessageSquare size={28} />, title: "Personalized Advisory", description: "Get 24/7 advice on weather, fertilizers, and government schemes from our AI assistant." },
  ];
  return (
    <section className="py-20 bg-gray-50">
      <div className="container mx-auto px-6">
        <AnimatedDiv className="text-center">
          <motion.h2 variants={fadeInSlideUp} className="text-3xl md:text-4xl font-bold text-gray-800">
            One Platform, Complete Farming Intelligence
          </motion.h2>
          <motion.p variants={fadeInSlideUp} className="mt-4 max-w-2xl mx-auto text-gray-600">
            From sowing to selling, Krishi Sakhi provides the tools you need to make smarter decisions and increase your profitability.
          </motion.p>
        </AnimatedDiv>
        <AnimatedDiv className="mt-12 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
          {features.map(feature => <FeatureCard key={feature.title} {...feature} />)}
        </AnimatedDiv>
      </div>
    </section>
  );
};

const CTA: React.FC = () => {
    const navigate = useNavigate();
    return (
        <section className="bg-soft py-20">
            <div className="container mx-auto px-6 text-center">
                <AnimatedDiv>
                    <motion.h2 variants={fadeInSlideUp} className="text-3xl md:text-4xl font-bold text-primary">
                        Ready to Transform Your Farm?
                    </motion.h2>
                    <motion.p variants={fadeInSlideUp} className="mt-4 max-w-xl mx-auto text-gray-600">
                        Join thousands of farmers who are building a more profitable and sustainable future with Krishi Sakhi.
                    </motion.p>
                    <motion.div variants={fadeInSlideUp} className="mt-8">
                        <Button size="lg" className="shadow-lg shadow-primary/20" onClick={() => navigate('/onboarding')}>
                            Sign Up and Start Today
                        </Button>
                    </motion.div>
                </AnimatedDiv>
            </div>
        </section>
    );
}

const Footer: React.FC = () => (
    <footer className="bg-primary text-white">
        <div className="container mx-auto px-6 py-8 text-center text-green-200">
            <p>&copy; {new Date().getFullYear()} Krishi Sakhi. All Rights Reserved.</p>
            <div className="mt-4 flex justify-center gap-6">
                <a href="#" className="hover:text-white transition">About Us</a>
                <a href="#" className="hover:text-white transition">Contact</a>
                <a href="#" className="hover:text-white transition">Privacy Policy</a>
            </div>
        </div>
    </footer>
);


export const LandingPage: React.FC = () => {
  return (
    <div className="bg-white">
      <Header />
      <main>
        <Hero />
        <Features />
        <CTA />
      </main>
      <Footer />
    </div>
  );
};
