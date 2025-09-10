import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Lightbulb, Wrench, BookOpen, Target, Compass, Crown, ArrowRight, Star } from 'lucide-react';
import QuickAccessTile from '../components/QuickAccessTile';
import { SectionBackground, BackgroundParticles, ElegantDivider, OrganicShape, FlowingLine } from '../components/DecorativeElements';

const Home: React.FC = () => {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-warm-white">
      {/* Hero Section */}
      <SectionBackground pattern="organic">
        <section className="relative min-h-screen overflow-hidden">
          <BackgroundParticles className="opacity-40" />
          
          {/* Large decorative elements */}
          <OrganicShape className="top-20 left-10 w-64 h-64 opacity-20" variant={1} />
          <OrganicShape className="bottom-20 right-10 w-48 h-48 opacity-15" variant={3} />
          <FlowingLine className="top-1/3 right-1/4 opacity-30" direction="left" />
          
          <div className="relative z-10 max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 text-center pt-12">
            {/* Tagline */}
            <div className="mb-6 animate-fade-in">
              <div className="inline-flex items-center px-6 py-3 rounded-full bg-sage/20 backdrop-blur-sm border border-warm-beige/30">
                <Star className="h-4 w-4 text-gold-accent mr-2" />
                <span className="text-sm font-medium text-charcoal tracking-luxury">
                  Clarity that fuels courage. Bold moves that create lasting impact.
                </span>
              </div>
            </div>

            {/* Main heading */}
            <h1 className="text-6xl md:text-8xl font-serif font-bold text-charcoal mb-8 leading-none animate-slide-up">
              <span className="block">YOUR</span>
              <span className="block text-emerald relative">
                JOURNEY
                <div className="absolute -bottom-4 left-1/2 transform -translate-x-1/2 w-24 h-1 bg-gold-gradient rounded-full"></div>
              </span>
            </h1>

            {/* Subtitle */}
            <div className="max-w-3xl mx-auto mb-12 animate-fade-in" style={{ animationDelay: '0.3s' }}>
              <p className="text-xl md:text-2xl text-soft-taupe leading-relaxed font-light mb-6">
                Begin Your Transformation
              </p>
              <p className="text-lg text-charcoal/70 leading-relaxed max-w-2xl mx-auto">
                Discover your authentic self through science-backed coaching tools, 
                personalized insights, and a community dedicated to meaningful growth
              </p>
            </div>

            {/* CTA Button */}
            <div className="animate-fade-in" style={{ animationDelay: '0.6s' }}>
              <button
                onClick={() => navigate('/journey')}
                className="group relative inline-flex items-center px-12 py-4 bg-emerald-gradient text-warm-white font-semibold rounded-2xl shadow-luxury hover:shadow-luxury-lg transform hover:-translate-y-1 transition-all duration-300 overflow-hidden"
              >
                <div className="absolute inset-0 bg-gradient-to-r from-white/0 via-white/20 to-white/0 transform -skew-x-12 -translate-x-full group-hover:translate-x-full transition-transform duration-1000"></div>
                <span className="relative z-10 mr-2 tracking-wide">Begin Your Journey</span>
                <ArrowRight className="h-5 w-5 relative z-10 group-hover:translate-x-1 transition-transform duration-300" />
              </button>
            </div>

            {/* Scroll indicator */}
            <div className="absolute bottom-12 left-1/2 transform -translate-x-1/2 animate-gentle-bounce">
              <div className="w-6 h-10 border-2 border-warm-beige rounded-full flex justify-center">
                <div className="w-1 h-3 bg-emerald rounded-full mt-2 animate-pulse"></div>
              </div>
            </div>
          </div>
        </section>
      </SectionBackground>

      {/* Quick Access Tiles */}
      <SectionBackground>
        <section className="py-24 relative">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            {/* Section header */}
            <div className="text-center mb-16 animate-fade-in">
              <h2 className="text-4xl font-serif font-bold text-charcoal mb-6">
                Daily Wisdom & Inspiration
              </h2>
              <p className="text-lg text-soft-taupe max-w-2xl mx-auto leading-relaxed">
                Three powerful gateways to transformation, each designed to meet you where you are
              </p>
              <ElegantDivider className="mt-8" />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-20">
              <QuickAccessTile
                title="Curiosity"
                description="Daily inspiration, thought-provoking questions, and insights to spark your growth journey"
                icon={Lightbulb}
                onClick={() => navigate('/curiosity')}
                variant="warm"
              />
              <QuickAccessTile
                title="Science-Backed Practices"
                description="Proven tools for stress management, decision-making, and unlocking peak performance"
                icon={Wrench}
                onClick={() => navigate('/tools')}
                variant="sage"
              />
              <QuickAccessTile
                title="Curated Wisdom Library"
                description="Handpicked books, articles, and resources from the world's leading minds"
                icon={BookOpen}
                onClick={() => navigate('/library')}
                variant="default"
              />
            </div>

            {/* Secondary Anchor Tiles */}
            <div className="text-center mb-12">
              <h3 className="text-2xl font-serif font-semibold text-charcoal mb-4">
                Core Foundations
              </h3>
              <p className="text-soft-taupe">
                Essential building blocks for authentic leadership and personal mastery
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              <QuickAccessTile
                title="Values & Standards"
                description="Define your unshakeable core principles"
                icon={Target}
                size="small"
                onClick={() => navigate('/journey')}
                variant="sage"
              />
              <QuickAccessTile
                title="Strengths Discovery"
                description="Uncover your unique talents and gifts"
                icon={Compass}
                size="small"
                onClick={() => navigate('/journey')}
                variant="warm"
              />
              <QuickAccessTile
                title="Leadership Essence"
                description="Understand your natural influence style"
                icon={Crown}
                size="small"
                onClick={() => navigate('/journey')}
                variant="default"
              />
            </div>
          </div>
        </section>
      </SectionBackground>

      {/* Transformative Promise Section */}
      <SectionBackground pattern="dots">
        <section className="py-24 relative">
          <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center">
              <div className="relative inline-block mb-8">
                <h2 className="text-5xl font-serif font-bold text-charcoal leading-tight">
                  Your Most
                  <span className="text-emerald block">Authentic Self</span>
                  <span className="block">Awaits</span>
                </h2>
                <OrganicShape className="-top-4 -right-8 w-20 h-20 opacity-40" variant={2} />
              </div>
              
              <p className="text-xl text-soft-taupe mb-12 leading-relaxed max-w-3xl mx-auto font-light">
                This isn't about quick fixes or surface-level changes. This is about uncovering 
                the leader, the innovator, the changemaker that already exists within you—and 
                giving them permission to emerge.
              </p>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-12">
                {[
                  { number: "13", label: "Transformative Modules", desc: "Deep-dive exercises for authentic growth" },
                  { number: "7", label: "Science-Backed Tools", desc: "Proven techniques for peak performance" },
                  { number: "∞", label: "Possibilities", desc: "When you align with your true self" }
                ].map((stat, index) => (
                  <div key={index} className="text-center">
                    <div className="text-4xl font-serif font-bold text-emerald mb-2">{stat.number}</div>
                    <div className="text-lg font-semibold text-charcoal mb-1">{stat.label}</div>
                    <div className="text-soft-taupe text-sm">{stat.desc}</div>
                  </div>
                ))}
              </div>

              <div className="relative">
                <button
                  onClick={() => navigate('/journey')}
                  className="group relative inline-flex items-center px-16 py-6 bg-warm-white border-2 border-emerald text-emerald font-bold text-lg rounded-3xl shadow-luxury hover:shadow-luxury-lg hover:bg-emerald hover:text-warm-white transform hover:-translate-y-2 transition-all duration-300 overflow-hidden"
                >
                  <div className="absolute inset-0 bg-emerald scale-0 group-hover:scale-100 transition-transform duration-300 rounded-3xl"></div>
                  <span className="relative z-10 mr-3 tracking-wide">Start Your Transformation</span>
                  <ArrowRight className="h-6 w-6 relative z-10 group-hover:translate-x-2 transition-transform duration-300" />
                </button>
              </div>
            </div>
          </div>
        </section>
      </SectionBackground>
    </div>
  );
};

export default Home;