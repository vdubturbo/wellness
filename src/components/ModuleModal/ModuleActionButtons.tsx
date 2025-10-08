import React from 'react';
import { Save, Brain } from 'lucide-react';

interface ModuleActionButtonsProps {
  onCancel: () => void;
  onSave: () => void;
  onAnalysis?: () => void;
  hasChanges: boolean;
  saving: boolean;
  showAnalysis?: boolean;
  saveLabel?: string;
  leftButton?: React.ReactNode;
}

/**
 * Standard action buttons for module modals
 * Includes Cancel, Save, and optional AI Analysis
 */
export const ModuleActionButtons: React.FC<ModuleActionButtonsProps> = ({
  onCancel,
  onSave,
  onAnalysis,
  hasChanges,
  saving,
  showAnalysis = false,
  saveLabel = 'Save',
  leftButton
}) => {
  return (
    <div className="flex items-center justify-between pt-6 border-t border-emerald/30">
      <div>{leftButton || <div />}</div>

      <div className="flex items-center space-x-3">
        {showAnalysis && onAnalysis && (
          <button
            onClick={onAnalysis}
            className="flex items-center space-x-2 px-6 py-3 bg-emerald/10 text-emerald border border-emerald/30 rounded-xl hover:bg-emerald/20 transition-all duration-200"
          >
            <Brain className="h-4 w-4" />
            <span>AI Analysis</span>
          </button>
        )}

        <button
          onClick={onCancel}
          className="px-6 py-3 text-charcoal border border-sage/30 rounded-xl hover:bg-sage/10 transition-colors duration-200"
        >
          Cancel
        </button>

        <button
          onClick={onSave}
          disabled={!hasChanges || saving}
          className={`
            flex items-center space-x-2 px-6 py-3 rounded-xl font-semibold transition-all duration-200
            ${hasChanges && !saving
              ? 'bg-emerald-gradient text-warm-white shadow-emerald hover:shadow-luxury-lg hover:-translate-y-0.5'
              : 'bg-sage/30 text-charcoal/50 cursor-not-allowed'
            }
          `}
        >
          {saving ? (
            <>
              <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-current"></div>
              <span>Saving...</span>
            </>
          ) : (
            <>
              <Save className="h-4 w-4" />
              <span>{saveLabel}</span>
            </>
          )}
        </button>
      </div>
    </div>
  );
};
