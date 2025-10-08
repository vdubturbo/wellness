import React from 'react';
import { Crown } from 'lucide-react';
import {
  ModuleModalBase,
  AuthGate,
  InstructionsBanner,
  ModuleActionButtons,
  useModuleModal
} from './ModuleModal';
import AuthModal from './AuthModal';
import { LeadershipStyleService, LeadershipStyleData } from '../services/leadershipStyleService';
import { LuxuryCardBackground } from './DecorativeElements';

interface LeadershipStyleModalProps {
  isOpen: boolean;
  onClose: () => void;
  onAnalysis?: (data: any) => void;
}

const LeadershipStyleModal: React.FC<LeadershipStyleModalProps> = ({
  isOpen,
  onClose,
  onAnalysis
}) => {
  const {
    user,
    data,
    setData,
    loading,
    saving,
    error,
    hasChanges,
    showAuthModal,
    setShowAuthModal,
    save,
    autoSave
  } = useModuleModal<LeadershipStyleData>({
    isOpen,
    loadData: LeadershipStyleService.getUserLeadershipStyle,
    saveData: LeadershipStyleService.saveLeadershipStyle,
    hasChangesCheck: (current: LeadershipStyleData, original: LeadershipStyleData) =>
      current.response_text !== original.response_text
  });

  const handleClose = async () => {
    await autoSave();
    onClose();
  };

  const handleSave = async () => {
    const success = await save();
    if (success) {
      setTimeout(() => onClose(), 1000);
    }
  };

  const handleTextChange = (value: string) => {
    if (data) {
      setData({
        ...data,
        response_text: value
      });
    }
  };

  const handleAnalysis = () => {
    if (onAnalysis && data) {
      const analysisData = {
        response: data.response_text
      };
      console.log('Leadership Style analysis data:', analysisData);
      onAnalysis(analysisData);
    }
  };

  const hasContent = data && data.response_text.trim();
  const currentLength = data?.response_text.length || 0;
  const maxLength = 2000;

  return (
    <>
      <ModuleModalBase
        isOpen={isOpen}
        onClose={handleClose}
        title="Leadership Style"
        subtitle="Discover your unique leadership approach and how you influence others"
        icon={Crown}
        error={error}
        loading={loading}
        loadingMessage="Loading your leadership style..."
      >
        {!user ? (
          <AuthGate
            onSignIn={() => setShowAuthModal(true)}
            moduleName="leadership style"
          />
        ) : (
          <>
            <InstructionsBanner
              instructions="Describe your leadership style, how you influence and inspire others, and what makes your approach unique. Your response will be automatically saved."
            />

            {/* Single Text Input */}
            <div className="mb-8">
              <LuxuryCardBackground
                variant="default"
                className="rounded-2xl transition-all duration-300 shadow-luxury hover:shadow-luxury-lg"
              >
                <div className="p-6">
                  <label className="block text-sm font-semibold text-emerald mb-3">
                    Describe Your Leadership Style
                  </label>
                  <textarea
                    value={data?.response_text || ''}
                    onChange={(e) => {
                      if (e.target.value.length <= maxLength) {
                        handleTextChange(e.target.value);
                      }
                    }}
                    className="w-full p-4 border-2 border-emerald/50 rounded-xl focus:ring-2 focus:ring-emerald/30 focus:border-emerald transition-colors duration-200 resize-none bg-warm-white"
                    rows={12}
                    placeholder="Reflect on your leadership approach... How do you lead? What values guide your leadership? How do you inspire and motivate others? What's unique about your leadership style?"
                    maxLength={maxLength}
                  />
                  <div className="mt-2 text-xs text-right text-charcoal/60">
                    {currentLength} / {maxLength} characters
                  </div>
                </div>
              </LuxuryCardBackground>
            </div>

            {/* Action Buttons */}
            <ModuleActionButtons
              onCancel={handleClose}
              onSave={handleSave}
              onAnalysis={hasContent ? handleAnalysis : undefined}
              hasChanges={hasChanges}
              saving={saving}
              showAnalysis={!!onAnalysis && !!hasContent}
              saveLabel="Save Response"
            />
          </>
        )}
      </ModuleModalBase>

      {/* Auth Modal */}
      <AuthModal
        isOpen={showAuthModal}
        onClose={() => {
          setShowAuthModal(false);
          if (!user) {
            onClose();
          }
        }}
      />
    </>
  );
};

export default LeadershipStyleModal;
