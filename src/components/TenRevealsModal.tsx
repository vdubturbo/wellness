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
import { TenRevealsService, TenRevealsItem } from '../services/tenRevealsService';

interface TenRevealsModalProps {
  isOpen: boolean;
  onClose: () => void;
  onAnalysis?: (data: any) => void;
}

const MIRROR_QUESTIONS = [
  {
    number: 1,
    label: 'Question 1: What do you truly want?',
    placeholder: 'Beyond surface desires, what do you deeply want for your life?'
  },
  {
    number: 2,
    label: 'Question 2: What are you afraid of?',
    placeholder: 'What fears hold you back or influence your decisions?'
  },
  {
    number: 3,
    label: 'Question 3: What do you believe about yourself?',
    placeholder: 'What core beliefs shape how you see yourself?'
  },
  {
    number: 4,
    label: 'Question 4: What would you do if you knew you couldn\'t fail?',
    placeholder: 'If failure was impossible, what would you pursue?'
  },
  {
    number: 5,
    label: 'Question 5: What patterns keep repeating in your life?',
    placeholder: 'What situations or challenges show up again and again?'
  },
  {
    number: 6,
    label: 'Question 6: What are you not saying?',
    placeholder: 'What truths are you keeping to yourself?'
  },
  {
    number: 7,
    label: 'Question 7: What would your wisest self tell you?',
    placeholder: 'If you could access your deepest wisdom, what would it say?'
  },
  {
    number: 8,
    label: 'Question 8: What are you tolerating?',
    placeholder: 'What situations or behaviors are you accepting that no longer serve you?'
  },
  {
    number: 9,
    label: 'Question 9: What needs to be forgiven?',
    placeholder: 'What or who do you need to forgive to move forward?'
  },
  {
    number: 10,
    label: 'Question 10: What is your gift to the world?',
    placeholder: 'What unique contribution are you here to make?'
  },
  {
    number: 11,
    label: 'Question 11: What would love do?',
    placeholder: 'In any situation you\'re facing, what would the most loving response be?'
  }
];

const TenRevealsModal: React.FC<TenRevealsModalProps> = ({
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
  } = useModuleModal<TenRevealsItem[]>({
    isOpen,
    loadData: TenRevealsService.getUserTenReveals,
    saveData: TenRevealsService.saveTenReveals,
    hasChangesCheck: (current: TenRevealsItem[], original: TenRevealsItem[]) =>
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

  const handleQuestionChange = (questionNumber: number, text: string) => {
    if (data) {
      setData(
        data.map(item =>
          item.question_number === questionNumber
            ? { ...item, response_text: text }
            : item
        )
      );
    }
  };

  const handleAnalysis = () => {
    if (onAnalysis && data) {
      const analysisData = {
        responses: data
          .filter(item => item.response_text.trim())
          .map(item => ({
            question_number: item.question_number,
            response_text: item.response_text
          }))
      };
      console.log('Ten Reveals analysis data:', analysisData);
      onAnalysis(analysisData);
    }
  };

  const hasContent = data && data.some(item => item.response_text.trim());

  return (
    <>
      <ModuleModalBase
        isOpen={isOpen}
        onClose={handleClose}
        title="Ten Reveals (Mirror Questions)"
        subtitle="Powerful questions that reveal your authentic self and uncover hidden beliefs"
        icon={Eye}
        error={error}
        loading={loading}
        loadingMessage="Loading your Ten Reveals responses..."
      >
        {!user ? (
          <AuthGate
            onSignIn={() => setShowAuthModal(true)}
            moduleName="Ten Reveals"
          />
        ) : (
          <>
            <InstructionsBanner
              instructions="Answer these powerful mirror questions honestly and deeply. Take your time with each one. These questions are designed to reveal your authentic self, hidden motivations, and deeper truths. Your responses will be automatically saved."
            />

            {/* Questions */}
            <div className="space-y-4 mb-8">
              {MIRROR_QUESTIONS.map((q) => {
                const questionData = data?.find(item => item.question_number === q.number);
                return (
                  <NumberedInputCard
                    key={q.number}
                    number={q.number}
                    value={questionData?.response_text || ''}
                    onChange={(text) => handleQuestionChange(q.number, text)}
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

export default TenRevealsModal;
