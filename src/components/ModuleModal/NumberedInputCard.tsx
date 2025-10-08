import React from 'react';
import { LuxuryCardBackground } from '../DecorativeElements';

interface NumberedInputCardProps {
  number: number;
  value: string;
  onChange: (value: string) => void;
  label: string;
  placeholder: string;
  rows?: number;
  maxLength?: number;
}

/**
 * Reusable numbered input card component
 * Used for creating consistent input fields across modules
 */
export const NumberedInputCard: React.FC<NumberedInputCardProps> = ({
  number,
  value,
  onChange,
  label,
  placeholder,
  rows = 3,
  maxLength
}) => {
  const currentLength = value.length;
  const showCounter = maxLength !== undefined;

  return (
    <div className="relative">
      <LuxuryCardBackground
        variant="default"
        className="rounded-2xl transition-all duration-300 shadow-luxury hover:shadow-luxury-lg"
      >
        <div className="p-6 flex items-start space-x-4">
          {/* Number */}
          <div className="flex-shrink-0 w-8 h-8 rounded-full bg-emerald-gradient text-warm-white text-sm font-bold flex items-center justify-center shadow-emerald">
            {number}
          </div>

          {/* Content */}
          <div className="flex-1 min-w-0">
            <label className="block text-sm font-semibold text-emerald mb-3">
              {label}
            </label>
            <textarea
              value={value}
              onChange={(e) => {
                if (!maxLength || e.target.value.length <= maxLength) {
                  onChange(e.target.value);
                }
              }}
              className="w-full p-4 border-2 border-emerald/50 rounded-xl focus:ring-2 focus:ring-emerald/30 focus:border-emerald transition-colors duration-200 resize-none bg-warm-white"
              rows={rows}
              placeholder={placeholder}
              maxLength={maxLength}
            />
            {showCounter && (
              <div className="mt-2 text-xs text-right text-charcoal/60">
                {currentLength} / {maxLength} characters
              </div>
            )}
          </div>
        </div>
      </LuxuryCardBackground>
    </div>
  );
};
