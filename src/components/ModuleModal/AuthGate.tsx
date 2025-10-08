import React from 'react';
import { LogIn } from 'lucide-react';

interface AuthGateProps {
  onSignIn: () => void;
  moduleName: string;
}

/**
 * Component to display when user is not authenticated
 * Shows sign-in prompt with call-to-action button
 */
export const AuthGate: React.FC<AuthGateProps> = ({ onSignIn, moduleName }) => {
  return (
    <div className="text-center py-12">
      <div className="w-16 h-16 mx-auto mb-6 rounded-full bg-emerald-gradient flex items-center justify-center shadow-emerald">
        <LogIn className="h-8 w-8 text-warm-white" />
      </div>
      <h3 className="text-xl font-serif font-bold text-charcoal mb-4">
        Sign in to Save Your Progress
      </h3>
      <p className="text-charcoal/70 mb-8 leading-relaxed">
        Create an account or sign in to save your {moduleName} responses and track your progress over time.
      </p>
      <button
        onClick={onSignIn}
        className="inline-flex items-center space-x-2 px-6 py-3 bg-emerald-gradient text-warm-white rounded-xl font-semibold shadow-emerald hover:shadow-luxury-lg hover:-translate-y-0.5 transition-all duration-200"
      >
        <LogIn className="h-5 w-5" />
        <span>Sign In</span>
      </button>
    </div>
  );
};
