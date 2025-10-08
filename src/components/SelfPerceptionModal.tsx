import React from 'react';
import { Eye } from 'lucide-react';
import {
  ModuleModalBase,
  AuthGate,
  InstructionsBanner,
  NumberedInputCard,
  ModuleActionButtons,
  useModuleModal
} from './ModuleModal';
import AuthModal from './AuthModal';
import { SelfPerceptionService, SelfPerceptionData } from '../services/selfPerceptionService';

interface SelfPerceptionModalProps {
  isOpen: boolean;
  onClose: () => void;
  onAnalysis?: (data: any) => void;
}

// Questions for self-perception module
const QUESTIONS = [
  {
    number: 1,
    label: 'Question 1: How do you see yourself?',
    placeholder: 'Describe how you perceive yourself, your strengths, and how you show up in the world...'
  },
  {
    number: 2,
    label: 'Question 2: What does your inner dialogue sound like?',
    placeholder: 'Reflect on the conversations you have with yourself. Are they supportive, critical, or somewhere in between?...'
  },
  {
    number: 3,
    label: 'Question 3: How has your self-perception evolved?',
    placeholder: 'Think about how your view of yourself has changed over time. What influenced these changes?...'
  }
];

const SelfPerceptionModal: React.FC<SelfPerceptionModalProps> = ({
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
  } = useModuleModal<SelfPerceptionData>({
    isOpen,
    loadData: SelfPerceptionService.getUserSelfPerception,
    saveData: SelfPerceptionService.saveSelfPerception,
    hasChangesCheck: (current: SelfPerceptionData, original: SelfPerceptionData) =>
      current.question_1 !== original.question_1 ||
      current.question_2 !== original.question_2 ||
      current.question_3 !== original.question_3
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

  const handleQuestionChange = (questionKey: keyof SelfPerceptionData, value: string) => {
    if (data) {
      setData({
        ...data,
        [questionKey]: value
      });
    }
  };

  const handleAnalysis = () => {
    if (onAnalysis && data) {
      const analysisData = {
        responses: {
          question_1: data.question_1,
          question_2: data.question_2,
          question_3: data.question_3
        }
      };
      console.log('Self-Perception analysis data:', analysisData);
      onAnalysis(analysisData);
    }
  };

  // Check if user has any content for analysis
  const hasContent = data && (
    data.question_1.trim() ||
    data.question_2.trim() ||
    data.question_3.trim()
  );

  return (
    <>
      <ModuleModalBase
        isOpen={isOpen}
        onClose={handleClose}
        title="Self-Perception"
        subtitle="Explore how you see yourself and understand your inner dialogue"
        icon={Eye}
        error={error}
        loading={loading}
        loadingMessage="Loading your self-perception responses..."
      >
        {!user ? (
          <AuthGate
            onSignIn={() => setShowAuthModal(true)}
            moduleName="self-perception"
          />
        ) : (
          <>
            <InstructionsBanner
              instructions="Answer the questions below to explore your self-perception. Take your time and be honest with yourself. Your responses will be automatically saved."
            />

            {/* Questions */}
            <div className="space-y-4 mb-8">
              {QUESTIONS.map((q) => {
                const questionKey = `question_${q.number}` as keyof SelfPerceptionData;
                return (
                  <NumberedInputCard
                    key={q.number}
                    number={q.number}
                    value={data?.[questionKey] || ''}
                    onChange={(value) => handleQuestionChange(questionKey, value)}
                    label={q.label}
                    placeholder={q.placeholder}
                    rows={6}
                    maxLength={2000}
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
              saveLabel="Save Responses"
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

export default SelfPerceptionModal;
