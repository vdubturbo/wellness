import React from 'react';
import { Compass } from 'lucide-react';
import {
  ModuleModalBase,
  AuthGate,
  InstructionsBanner,
  NumberedInputCard,
  ModuleActionButtons,
  useModuleModal
} from './ModuleModal';
import AuthModal from './AuthModal';
import { CircleInfluenceService, CircleInfluenceItem } from '../services/circleInfluenceService';

interface CircleInfluenceModalProps {
  isOpen: boolean;
  onClose: () => void;
  onAnalysis?: (data: any) => void;
}

const INFLUENCE_PROMPTS = [
  {
    number: 1,
    label: 'What I Can Control #1',
    placeholder: 'Describe something within your direct control or influence...'
  },
  {
    number: 2,
    label: 'What I Can Control #2',
    placeholder: 'Another area where you have power to make changes...'
  },
  {
    number: 3,
    label: 'What I Can Control #3',
    placeholder: 'What else is within your sphere of influence?'
  },
  {
    number: 4,
    label: 'What I Cannot Control #1',
    placeholder: 'Something outside your control that you need to accept...'
  },
  {
    number: 5,
    label: 'What I Cannot Control #2',
    placeholder: 'Another area where you need to let go of control...'
  },
  {
    number: 6,
    label: 'What I Cannot Control #3',
    placeholder: 'What else do you need to release or accept?'
  }
];

const CircleInfluenceModal: React.FC<CircleInfluenceModalProps> = ({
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
  } = useModuleModal<CircleInfluenceItem[]>({
    isOpen,
    loadData: CircleInfluenceService.getUserCircleInfluence,
    saveData: CircleInfluenceService.saveCircleInfluence,
    hasChangesCheck: (current: CircleInfluenceItem[], original: CircleInfluenceItem[]) =>
      JSON.stringify(current) !== JSON.stringify(original)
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

  const handleItemChange = (itemNumber: number, text: string) => {
    if (data) {
      setData(
        data.map(item =>
          item.item_number === itemNumber
            ? { ...item, response_text: text }
            : item
        )
      );
    }
  };

  const handleAnalysis = () => {
    if (onAnalysis && data) {
      const analysisData = {
        items: data
          .filter(item => item.response_text.trim())
          .map(item => ({
            item_number: item.item_number,
            response_text: item.response_text
          }))
      };
      console.log('Circle of Influence analysis data:', analysisData);
      onAnalysis(analysisData);
    }
  };

  const hasContent = data && data.some(item => item.response_text.trim());

  return (
    <>
      <ModuleModalBase
        isOpen={isOpen}
        onClose={handleClose}
        title="Circle of Influence"
        subtitle="Understand what you can and cannot control to focus your energy effectively"
        icon={Compass}
        error={error}
        loading={loading}
        loadingMessage="Loading your circle of influence..."
      >
        {!user ? (
          <AuthGate
            onSignIn={() => setShowAuthModal(true)}
            moduleName="circle of influence"
          />
        ) : (
          <>
            <InstructionsBanner
              instructions="Identify what is within your control (where you can take action) and what is outside your control (where you need acceptance). This clarity helps you focus energy where it matters most. Your entries will be automatically saved."
            />

            {/* Influence Items */}
            <div className="space-y-4 mb-8">
              {INFLUENCE_PROMPTS.map((prompt) => {
                const itemData = data?.find(item => item.item_number === prompt.number);
                return (
                  <NumberedInputCard
                    key={prompt.number}
                    number={prompt.number}
                    value={itemData?.response_text || ''}
                    onChange={(text) => handleItemChange(prompt.number, text)}
                    label={prompt.label}
                    placeholder={prompt.placeholder}
                    rows={3}
                    maxLength={500}
                  />
                );
              })}
            </div>

            {/* Action Buttons */}
            <ModuleActionButtons
              onCancel={handleClose}
              onSave={handleSave}
              onAnalysis={hasContent ? handleAnalysis : undefined}
              hasChanges={hasChanges}
              saving={saving}
              showAnalysis={!!onAnalysis && !!hasContent}
              saveLabel="Save Items"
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

export default CircleInfluenceModal;
