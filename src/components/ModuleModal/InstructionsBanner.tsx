import React from 'react';

interface InstructionsBannerProps {
  instructions: string;
}

/**
 * Banner component for displaying module instructions
 */
export const InstructionsBanner: React.FC<InstructionsBannerProps> = ({ instructions }) => {
  return (
    <div className="mb-6 p-4 bg-sage/10 rounded-xl border border-sage/20">
      <p className="text-sm text-charcoal leading-relaxed">
        <strong>How to use:</strong> {instructions}
      </p>
    </div>
  );
};
