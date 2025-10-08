import React, { ReactNode } from 'react';
import { X, LucideIcon } from 'lucide-react';
import { LuxuryCardBackground, ElegantDivider } from '../DecorativeElements';

interface ModuleModalBaseProps {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  subtitle: string;
  icon: LucideIcon;
  error?: string | null;
  loading?: boolean;
  loadingMessage?: string;
  children: ReactNode;
}

/**
 * Base modal component for journey modules
 * Provides consistent layout, styling, and structure
 */
export const ModuleModalBase: React.FC<ModuleModalBaseProps> = ({
  isOpen,
  onClose,
  title,
  subtitle,
  icon: Icon,
  error,
  loading,
  loadingMessage = 'Loading...',
  children
}) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto">
      {/* Backdrop */}
      <div className="fixed inset-0 bg-charcoal/50 backdrop-blur-sm" onClick={onClose} />

      {/* Modal */}
      <div className="relative min-h-screen flex items-center justify-center p-4">
        <div className="relative w-full max-w-4xl">
          <LuxuryCardBackground variant="default" className="rounded-3xl shadow-luxury-lg">
            <div className="p-8">
              {/* Header */}
              <div className="flex items-center justify-between mb-6">
                <div>
                  <div className="flex items-center space-x-3 mb-2">
                    <div className="w-10 h-10 rounded-full bg-emerald-gradient flex items-center justify-center shadow-emerald">
                      <Icon className="h-5 w-5 text-warm-white" />
                    </div>
                    <h2 className="text-2xl font-serif font-bold text-charcoal">
                      {title}
                    </h2>
                  </div>
                  <p className="text-charcoal/70 font-light">
                    {subtitle}
                  </p>
                </div>
                <button
                  onClick={onClose}
                  className="p-2 rounded-full hover:bg-sage/20 transition-colors duration-200"
                >
                  <X className="h-6 w-6 text-charcoal/60" />
                </button>
              </div>

              <ElegantDivider className="mb-8" />

              {/* Error Message */}
              {error && (
                <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-xl">
                  <p className="text-red-700 text-sm">{error}</p>
                </div>
              )}

              {/* Loading State */}
              {loading ? (
                <div className="flex items-center justify-center py-12">
                  <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-emerald"></div>
                  <span className="ml-3 text-charcoal/70">{loadingMessage}</span>
                </div>
              ) : (
                children
              )}
            </div>
          </LuxuryCardBackground>
        </div>
      </div>
    </div>
  );
};
