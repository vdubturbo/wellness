import React from 'react';

// Organic shapes and decorative elements
export const OrganicShape: React.FC<{ className?: string; variant?: 1 | 2 | 3 }> = ({ 
  className = '', 
  variant = 1 
}) => {
  const shapes = {
    1: (
      <svg viewBox="0 0 200 200" className={`absolute ${className}`}>
        <defs>
          <linearGradient id="organic1" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#D4AF37" stopOpacity="0.1" />
            <stop offset="100%" stopColor="#2D7D6B" stopOpacity="0.05" />
          </linearGradient>
        </defs>
        <path 
          d="M50,20 C80,10 120,30 150,60 C170,90 160,130 130,150 C100,170 60,160 30,130 C10,100 20,60 50,20Z" 
          fill="url(#organic1)"
        />
      </svg>
    ),
    2: (
      <svg viewBox="0 0 180 180" className={`absolute ${className}`}>
        <defs>
          <linearGradient id="organic2" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#F0EBE3" stopOpacity="0.8" />
            <stop offset="100%" stopColor="#E8E2D4" stopOpacity="0.4" />
          </linearGradient>
        </defs>
        <path 
          d="M40,30 C70,15 110,25 140,50 C160,75 155,105 135,125 C115,145 85,140 65,120 C45,100 20,70 25,45 C30,35 35,32 40,30Z" 
          fill="url(#organic2)"
        />
      </svg>
    ),
    3: (
      <svg viewBox="0 0 160 160" className={`absolute ${className}`}>
        <defs>
          <radialGradient id="organic3">
            <stop offset="0%" stopColor="#D4C5B0" stopOpacity="0.2" />
            <stop offset="100%" stopColor="#B8A690" stopOpacity="0.1" />
          </radialGradient>
        </defs>
        <ellipse cx="80" cy="80" rx="60" ry="40" fill="url(#organic3)" transform="rotate(25 80 80)" />
      </svg>
    )
  };

  return shapes[variant];
};

// Decorative dots pattern
export const DecorativeDots: React.FC<{ className?: string }> = ({ className = '' }) => {
  return (
    <div className={`absolute ${className}`}>
      <svg width="100" height="100" viewBox="0 0 100 100">
        {[...Array(9)].map((_, i) => (
          <circle
            key={i}
            cx={20 + (i % 3) * 30}
            cy={20 + Math.floor(i / 3) * 30}
            r="2"
            fill="#D4C5B0"
            opacity="0.4"
          />
        ))}
      </svg>
    </div>
  );
};

// Elegant divider
export const ElegantDivider: React.FC<{ className?: string }> = ({ className = '' }) => {
  return (
    <div className={`flex items-center justify-center ${className}`}>
      <div className="flex items-center space-x-4">
        <div className="w-12 h-0.5 bg-gradient-to-r from-transparent to-gold-accent"></div>
        <div className="w-2 h-2 rounded-full bg-gold-accent opacity-60"></div>
        <div className="w-12 h-0.5 bg-gradient-to-l from-transparent to-gold-accent"></div>
      </div>
    </div>
  );
};

// Flowing line decoration
export const FlowingLine: React.FC<{ className?: string; direction?: 'left' | 'right' }> = ({ 
  className = '', 
  direction = 'right' 
}) => {
  return (
    <div className={`absolute ${className}`}>
      <svg width="120" height="40" viewBox="0 0 120 40">
        <path
          d={direction === 'right' ? 'M0,20 Q30,5 60,20 T120,20' : 'M120,20 Q90,5 60,20 T0,20'}
          stroke="#D4C5B0"
          strokeWidth="2"
          fill="none"
          opacity="0.6"
        />
      </svg>
    </div>
  );
};

// Corner flourish
export const CornerFlourish: React.FC<{ 
  className?: string; 
  position?: 'top-left' | 'top-right' | 'bottom-left' | 'bottom-right' 
}> = ({ className = '', position = 'top-left' }) => {
  const transforms = {
    'top-left': '',
    'top-right': 'scale(-1, 1)',
    'bottom-left': 'scale(1, -1)',
    'bottom-right': 'scale(-1, -1)'
  };

  return (
    <div className={`absolute ${className}`}>
      <svg width="30" height="30" viewBox="0 0 30 30" style={{ transform: transforms[position] }}>
        <path
          d="M5,5 Q15,5 25,15 Q25,25 15,25"
          stroke="#D4AF37"
          strokeWidth="1.5"
          fill="none"
          opacity="0.4"
        />
        <circle cx="5" cy="5" r="2" fill="#D4AF37" opacity="0.3" />
      </svg>
    </div>
  );
};

// Luxury card background
export const LuxuryCardBackground: React.FC<{ 
  children: React.ReactNode; 
  className?: string;
  variant?: 'default' | 'warm' | 'sage' | 'emerald';
  hasAccent?: boolean;
}> = ({ children, className = '', variant = 'default', hasAccent = false }) => {
  const variants = {
    default: 'bg-warm-white',
    warm: 'bg-gradient-to-br from-cream to-warm-stone',
    sage: 'bg-gradient-to-br from-sage/60 to-warm-beige/80',
    emerald: 'bg-gradient-to-br from-emerald to-emerald'
  };

  return (
    <div className={`relative ${variants[variant]} ${className}`}>
      {hasAccent && (
        <div className="absolute left-0 top-0 bottom-0 w-1 bg-gold-gradient rounded-r-full"></div>
      )}
      <div className="relative z-10">
        {children}
      </div>
    </div>
  );
};

// Animated background particles
export const BackgroundParticles: React.FC<{ className?: string }> = ({ className = '' }) => {
  return (
    <div className={`absolute inset-0 overflow-hidden ${className}`}>
      {[...Array(6)].map((_, i) => (
        <div
          key={i}
          className="absolute w-2 h-2 bg-gold-accent rounded-full opacity-20 animate-float"
          style={{
            left: `${15 + i * 15}%`,
            top: `${20 + (i % 3) * 25}%`,
            animationDelay: `${i * 0.5}s`,
            animationDuration: `${4 + i}s`,
          }}
        />
      ))}
    </div>
  );
};

// Section background with pattern
export const SectionBackground: React.FC<{ 
  children: React.ReactNode;
  pattern?: 'none' | 'dots' | 'organic';
  className?: string;
}> = ({ children, pattern = 'none', className = '' }) => {
  const patternClasses = {
    none: '',
    dots: 'pattern-dots',
    organic: 'pattern-organic'
  };

  return (
    <div className={`relative ${patternClasses[pattern]} ${className}`}>
      {children}
    </div>
  );
};