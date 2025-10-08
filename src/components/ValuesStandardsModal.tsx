import React from 'react';
import { Target } from 'lucide-react';
import {
  ModuleModalBase,
  AuthGate,
  InstructionsBanner,
  NumberedInputCard,
  ModuleActionButtons,
  useModuleModal
} from './ModuleModal';
import AuthModal from './AuthModal';
import { ValuesStandardsService, ValueItem } from '../services/valuesStandardsService';

interface ValuesStandardsModalProps {
  isOpen: boolean;
  onClose: () => void;
  onAnalysis?: (data: any) => void;
}

const VALUES_PROMPTS = [
  {
    number: 1,
    label: 'Core Value #1',
    placeholder: 'What is one of your most important values? Why does it matter to you?'
  },
  {
    number: 2,
    label: 'Core Value #2',
    placeholder: 'Describe another key value that guides your decisions and actions...'
  },
  {
    number: 3,
    label: 'Core Value #3',
    placeholder: 'What third value is essential to who you are?'
  },
  {
    number: 4,
    label: 'Core Value #4',
    placeholder: 'Share another value that defines your character and choices...'
  },
  {
    number: 5,
    label: 'Core Value #5',
    placeholder: 'What is the fifth value you hold most dear?'
  }
];

const ValuesStandardsModal: React.FC<ValuesStandardsModalProps> = ({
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
  } = useModuleModal<ValueItem[]>({
    isOpen,
    loadData: ValuesStandardsService.getUserValuesStandards,
    saveData: ValuesStandardsService.saveValuesStandards,
    hasChangesCheck: (current: ValueItem[], original: ValueItem[]) =>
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

  const handleValueChange = (valueNumber: number, text: string) => {
    if (data) {
      setData(
        data.map(v =>
          v.value_number === valueNumber
            ? { ...v, response_text: text }
            : v
        )
      );
    }
  };

  const handleAnalysis = () => {
    if (onAnalysis && data) {
      const analysisData = {
        values: data
          .filter(v => v.response_text.trim())
          .map(v => ({
            value_number: v.value_number,
            response_text: v.response_text
          }))
      };
      console.log('Values & Standards analysis data:', analysisData);
      onAnalysis(analysisData);
    }
  };

  const hasContent = data && data.some(v => v.response_text.trim());

  return (
    <>
      <ModuleModalBase
        isOpen={isOpen}
        onClose={handleClose}
        title="Values & Standards"
        subtitle="Define your core values and establish personal standards that align with your authentic self"
        icon={Target}
        error={error}
        loading={loading}
        loadingMessage="Loading your values and standards..."
      >
        {!user ? (
          <AuthGate
            onSignIn={() => setShowAuthModal(true)}
            moduleName="values and standards"
          />
        ) : (
          <>
            <InstructionsBanner
              instructions="Identify your top 5 core values and the personal standards you hold. These are the principles that guide your decisions and define who you are. Your entries will be automatically saved."
            />

            {/* Values Input Cards */}
            <div className="space-y-4 mb-8">
              {VALUES_PROMPTS.map((prompt) => {
                const valueData = data?.find(v => v.value_number === prompt.number);
                return (
                  <NumberedInputCard
                    key={prompt.number}
                    number={prompt.number}
                    value={valueData?.response_text || ''}
                    onChange={(text) => handleValueChange(prompt.number, text)}
                    label={prompt.label}
                    placeholder={prompt.placeholder}
                    rows={4}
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
              saveLabel="Save Values"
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

export default ValuesStandardsModal;
