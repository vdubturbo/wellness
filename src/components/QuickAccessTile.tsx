import React from 'react';
import { LucideIcon } from 'lucide-react';
import { LuxuryCardBackground, FlowingLine, DecorativeDots } from './DecorativeElements';

interface QuickAccessTileProps {
  title: string;
  description: string;
  icon: LucideIcon;
  onClick?: () => void;
  size?: 'large' | 'small';
  className?: string;
  variant?: 'default' | 'warm' | 'sage' | 'emerald';
}

const QuickAccessTile: React.FC<QuickAccessTileProps> = ({
  title,
  description,
  icon: Icon,
  onClick,
  size = 'large',
  className = '',
  variant = 'default'
}) => {
  const isLarge = size === 'large';
  
  return (
    <div
      onClick={onClick}
      className={`
        relative rounded-3xl transition-all duration-300 cursor-pointer group overflow-hidden
        ${isLarge ? 'p-10' : 'p-8'}
        shadow-luxury hover:shadow-luxury-lg hover:-translate-y-2
        ${className}
      `}
    >
      {/* Decorative elements */}
      {isLarge && (
        <>
          <FlowingLine 
            className="top-4 right-4 opacity-40" 
            direction="right" 
          />
          <DecorativeDots 
            className="bottom-2 left-2 opacity-30" 
          />
        </>
      )}
      
      <LuxuryCardBackground 
        variant={variant}
        className="rounded-3xl"
      >
        <div className="relative z-10 p-2">
          {/* Icon container */}
          <div className={`flex items-center justify-center mb-6 ${isLarge ? 'mb-8' : 'mb-6'}`}>
            <div className={`
              ${isLarge ? 'w-20 h-20' : 'w-16 h-16'} 
              rounded-full bg-emerald-gradient shadow-emerald
              flex items-center justify-center group-hover:scale-110 transition-all duration-300
              relative overflow-hidden
            `}>
              <div className="absolute inset-0 bg-gradient-to-br from-white/20 to-transparent"></div>
              <Icon className={`
                ${isLarge ? 'h-10 w-10' : 'h-8 w-8'} 
                text-warm-white drop-shadow-sm relative z-10
              `} />
            </div>
          </div>
          
          <div className="text-center">
            <h3 className={`
              ${isLarge ? 'text-2xl mb-4' : 'text-xl mb-3'} 
              font-serif font-bold text-charcoal group-hover:text-emerald 
              transition-colors duration-300 leading-tight
            `}>
              {title}
            </h3>
            
            <p className={`
              ${isLarge ? 'text-base leading-relaxed' : 'text-sm leading-relaxed'} 
              text-soft-taupe font-light
            `}>
              {description}
            </p>
          </div>

          {/* Subtle call-to-action indicator */}
          <div className={`
            flex items-center justify-center mt-6 
            ${isLarge ? 'mt-8' : 'mt-6'}
          `}>
            <div className="w-8 h-0.5 bg-gold-accent rounded-full opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
          </div>
        </div>
      </LuxuryCardBackground>
    </div>
  );
};

export default QuickAccessTile;