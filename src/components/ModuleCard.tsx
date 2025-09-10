import React from 'react';
import { ChevronRight } from 'lucide-react';
import { Module } from '../lib/supabase';
import { LuxuryCardBackground, CornerFlourish, OrganicShape } from './DecorativeElements';

interface ModuleCardProps {
  module: Module;
  onClick?: () => void;
  onAnalysis?: (module: Module) => void;
  variant?: 'default' | 'warm' | 'sage';
  progress?: number; // Optional progress for backward compatibility
}

const ModuleCard: React.FC<ModuleCardProps> = ({ module, onClick, onAnalysis, variant = 'default', progress = 0 }) => {
  const getVariantStyles = () => {
    switch (variant) {
      case 'warm':
        return {
          card: 'warm' as const,
          shadow: 'shadow-warm hover:shadow-luxury-lg'
        };
      case 'sage':
        return {
          card: 'sage' as const,
          shadow: 'shadow-luxury hover:shadow-luxury-lg'
        };
      default:
        return {
          card: 'default' as const,
          shadow: 'shadow-luxury hover:shadow-luxury-lg'
        };
    }
  };

  const styles = getVariantStyles();

  return (
    <div
      onClick={onClick}
      className={`relative rounded-3xl p-8 ${styles.shadow} hover:-translate-y-2 transition-all duration-300 cursor-pointer group overflow-hidden`}
    >
      {/* Background decoration */}
      <OrganicShape 
        className="top-4 right-4 w-16 h-16 opacity-30" 
        variant={2} 
      />
      
      <LuxuryCardBackground 
        variant={styles.card}
        className="rounded-3xl"
      >
        <div className="relative z-10 p-2">
          {/* Corner flourish */}
          {progress === 100 && (
            <CornerFlourish 
              className="top-2 right-2" 
              position="top-right" 
            />
          )}
          
          <div className="flex justify-between items-start mb-6">
            <div className="flex-1">
              <div className="flex items-center mb-2">
                <div className="w-3 h-3 rounded-full bg-emerald mr-3 opacity-60"></div>
                <span className="text-xs font-medium tracking-luxury text-soft-taupe uppercase">
                  {module.category}
                </span>
              </div>
              <h3 className="text-xl font-serif font-bold text-charcoal group-hover:text-emerald transition-colors duration-300 leading-tight">
                {module.title}
              </h3>
            </div>
            <ChevronRight className="h-6 w-6 text-warm-beige group-hover:text-emerald group-hover:scale-110 transition-all duration-300 ml-4 flex-shrink-0" />
          </div>
          
          <p className="text-soft-taupe mb-6 line-clamp-3 leading-relaxed font-light">
            {module.description}
          </p>
          
          <div className="space-y-3">
            <div className="flex justify-between items-center">
              <span className="text-sm font-medium text-charcoal tracking-wide">Progress</span>
              <div className="flex items-center space-x-2">
                <span className="text-lg font-serif font-bold text-emerald">{progress}%</span>
                {progress === 100 && (
                  <div className="w-6 h-6 rounded-full bg-emerald-gradient flex items-center justify-center">
                    <div className="w-2 h-2 bg-warm-white rounded-full"></div>
                  </div>
                )}
              </div>
            </div>
            
            <div className="relative">
              <div className="w-full bg-sage rounded-full h-3 overflow-hidden">
                <div
                  className="bg-emerald-gradient h-3 rounded-full transition-all duration-500 ease-out relative"
                  style={{ width: `${progress}%` }}
                >
                  <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white to-transparent opacity-30 animate-pulse"></div>
                </div>
              </div>
            </div>
            
            {/* Analysis Button */}
            <div className="mt-4 pt-4 border-t border-sage/20">
              <button 
                className="w-full py-2 px-4 bg-emerald text-warm-white text-sm font-medium rounded-lg hover:bg-emerald-600 transition-colors duration-200"
                onClick={(e) => {
                  e.stopPropagation();
                  if (onAnalysis) {
                    onAnalysis(module);
                  } else {
                    console.log('Analysis clicked for:', module.title);
                  }
                }}
              >
                Analysis
              </button>
            </div>
          </div>
        </div>
      </LuxuryCardBackground>
    </div>
  );
};

export default ModuleCard;