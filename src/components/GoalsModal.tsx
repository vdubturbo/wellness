import React from 'react';
import { Target, Plus, Trash2 } from 'lucide-react';
import {
  ModuleModalBase,
  AuthGate,
  InstructionsBanner,
  ModuleActionButtons,
  useModuleModal
} from './ModuleModal';
import AuthModal from './AuthModal';
import { GoalsService, GoalItem } from '../services/goalsService';
import { LuxuryCardBackground } from './DecorativeElements';

interface GoalsModalProps {
  isOpen: boolean;
  onClose: () => void;
  onAnalysis?: (data: any) => void;
}

const GoalsModal: React.FC<GoalsModalProps> = ({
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
  } = useModuleModal<GoalItem[]>({
    isOpen,
    loadData: GoalsService.getUserGoals,
    saveData: GoalsService.saveGoals,
    hasChangesCheck: (current: GoalItem[], original: GoalItem[]) =>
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

  const handleGoalChange = (index: number, text: string) => {
    if (data) {
      const newGoals = [...data];
      newGoals[index] = { ...newGoals[index], goal_text: text };
      setData(newGoals);
    }
  };

  const handleAddGoal = () => {
    if (data) {
      setData([
        ...data,
        {
          goal_text: '',
          order_position: data.length,
          is_completed: false
        }
      ]);
    }
  };

  const handleRemoveGoal = (index: number) => {
    if (data && data.length > 1) {
      const newGoals = data.filter((_, i) => i !== index);
      // Update order positions
      newGoals.forEach((goal, i) => {
        goal.order_position = i;
      });
      setData(newGoals);
    }
  };

  const handleAnalysis = () => {
    if (onAnalysis && data) {
      const analysisData = {
        goals: data
          .filter(goal => goal.goal_text.trim())
          .map((goal, index) => ({
            order: index + 1,
            goal_text: goal.goal_text,
            is_completed: goal.is_completed
          }))
      };
      console.log('Goals analysis data:', analysisData);
      onAnalysis(analysisData);
    }
  };

  const hasContent = data && data.some(goal => goal.goal_text.trim());
  const maxLength = 500;

  return (
    <>
      <ModuleModalBase
        isOpen={isOpen}
        onClose={handleClose}
        title="Goals"
        subtitle="Set meaningful goals that align with your values and create actionable plans for achievement"
        icon={Target}
        error={error}
        loading={loading}
        loadingMessage="Loading your goals..."
      >
        {!user ? (
          <AuthGate
            onSignIn={() => setShowAuthModal(true)}
            moduleName="goals"
          />
        ) : (
          <>
            <InstructionsBanner
              instructions="Define your goals clearly and specifically. You can add as many goals as you'd like. Focus on goals that truly matter to you and align with your values. Your goals will be automatically saved."
            />

            {/* Goals List */}
            <div className="space-y-4 mb-6">
              {data?.map((goal, index) => {
                const currentLength = goal.goal_text.length;
                return (
                  <div key={index} className="relative">
                    <LuxuryCardBackground
                      variant="default"
                      className="rounded-2xl transition-all duration-300 shadow-luxury hover:shadow-luxury-lg"
                    >
                      <div className="p-6 flex items-start space-x-4">
                        {/* Number */}
                        <div className="flex-shrink-0 w-8 h-8 rounded-full bg-emerald-gradient text-warm-white text-sm font-bold flex items-center justify-center shadow-emerald">
                          {index + 1}
                        </div>

                        {/* Content */}
                        <div className="flex-1 min-w-0">
                          <label className="block text-sm font-semibold text-emerald mb-3">
                            Goal #{index + 1}
                          </label>
                          <textarea
                            value={goal.goal_text}
                            onChange={(e) => {
                              if (e.target.value.length <= maxLength) {
                                handleGoalChange(index, e.target.value);
                              }
                            }}
                            className="w-full p-4 border-2 border-emerald/50 rounded-xl focus:ring-2 focus:ring-emerald/30 focus:border-emerald transition-colors duration-200 resize-none bg-warm-white"
                            rows={3}
                            placeholder="Describe your goal clearly and specifically..."
                            maxLength={maxLength}
                          />
                          <div className="mt-2 text-xs text-right text-charcoal/60">
                            {currentLength} / {maxLength} characters
                          </div>
                        </div>

                        {/* Delete Button */}
                        {data.length > 1 && (
                          <button
                            onClick={() => handleRemoveGoal(index)}
                            className="flex-shrink-0 p-2 rounded-lg hover:bg-red-50 text-red-500 transition-colors duration-200"
                            title="Remove goal"
                          >
                            <Trash2 className="h-5 w-5" />
                          </button>
                        )}
                      </div>
                    </LuxuryCardBackground>
                  </div>
                );
              })}
            </div>

            {/* Add Goal Button */}
            {data && data.length < 10 && (
              <div className="mb-8">
                <button
                  onClick={handleAddGoal}
                  className="w-full p-4 border-2 border-dashed border-emerald/40 rounded-xl hover:border-emerald hover:bg-emerald/5 transition-all duration-200 flex items-center justify-center space-x-2 text-emerald font-semibold"
                >
                  <Plus className="h-5 w-5" />
                  <span>Add Another Goal</span>
                </button>
              </div>
            )}

            {/* Action Buttons */}
            <ModuleActionButtons
              onCancel={handleClose}
              onSave={handleSave}
              onAnalysis={hasContent ? handleAnalysis : undefined}
              hasChanges={hasChanges}
              saving={saving}
              showAnalysis={!!onAnalysis && !!hasContent}
              saveLabel="Save Goals"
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

export default GoalsModal;
