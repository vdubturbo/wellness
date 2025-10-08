import React, { useState } from 'react';
import { AlertCircle, ChevronDown } from 'lucide-react';
import {
  ModuleModalBase,
  AuthGate,
  InstructionsBanner,
  ModuleActionButtons,
  useModuleModal
} from './ModuleModal';
import AuthModal from './AuthModal';
import { WorryListService, WorryItem } from '../services/worryListService';
import { LuxuryCardBackground } from './DecorativeElements';

interface WorryListModalProps {
  isOpen: boolean;
  onClose: () => void;
  onAnalysis?: (data: any) => void;
}

const GROUP_LABELS = [
  'Worry Group 1',
  'Worry Group 2',
  'Worry Group 3',
  'Worry Group 4',
  'Worry Group 5'
];

const WorryListModal: React.FC<WorryListModalProps> = ({
  isOpen,
  onClose,
  onAnalysis
}) => {
  const [expandedGroups, setExpandedGroups] = useState<Set<number>>(new Set([1])); // First group expanded by default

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
  } = useModuleModal<WorryItem[]>({
    isOpen,
    loadData: WorryListService.getUserWorryList,
    saveData: WorryListService.saveWorryList,
    hasChangesCheck: (current: WorryItem[], original: WorryItem[]) =>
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

  const handleWorryChange = (groupNum: number, itemNum: number, text: string) => {
    if (data) {
      setData(
        data.map(worry =>
          worry.group_number === groupNum && worry.item_number === itemNum
            ? { ...worry, response_text: text }
            : worry
        )
      );
    }
  };

  const toggleGroup = (groupNum: number) => {
    setExpandedGroups(prev => {
      const newSet = new Set(prev);
      if (newSet.has(groupNum)) {
        newSet.delete(groupNum);
      } else {
        newSet.add(groupNum);
      }
      return newSet;
    });
  };

  const handleAnalysis = () => {
    if (onAnalysis && data) {
      const analysisData = {
        worries: data
          .filter(worry => worry.response_text.trim())
          .map(worry => ({
            group_number: worry.group_number,
            item_number: worry.item_number,
            response_text: worry.response_text
          }))
      };
      console.log('Worry List analysis data:', analysisData);
      onAnalysis(analysisData);
    }
  };

  const hasContent = data && data.some(worry => worry.response_text.trim());
  const maxLength = 500;

  // Group worries by group_number
  const groupedWorries: Record<number, WorryItem[]> = {};
  data?.forEach(worry => {
    if (!groupedWorries[worry.group_number]) {
      groupedWorries[worry.group_number] = [];
    }
    groupedWorries[worry.group_number].push(worry);
  });

  return (
    <>
      <ModuleModalBase
        isOpen={isOpen}
        onClose={handleClose}
        title="The Worry List"
        subtitle="Transform worry into action through strategic analysis and planning"
        icon={AlertCircle}
        error={error}
        loading={loading}
        loadingMessage="Loading your worry list..."
      >
        {!user ? (
          <AuthGate
            onSignIn={() => setShowAuthModal(true)}
            moduleName="worry list"
          />
        ) : (
          <>
            <InstructionsBanner
              instructions="Document your worries across 5 categories, with 3 items in each group. Naming your worries helps you transform anxiety into actionable steps. Your entries will be automatically saved."
            />

            {/* Worry Groups */}
            <div className="space-y-4 mb-8">
              {[1, 2, 3, 4, 5].map((groupNum) => {
                const isExpanded = expandedGroups.has(groupNum);
                const groupWorries = groupedWorries[groupNum] || [];
                const hasGroupContent = groupWorries.some(w => w.response_text.trim());

                return (
                  <LuxuryCardBackground
                    key={groupNum}
                    variant="default"
                    className="rounded-2xl transition-all duration-300 shadow-luxury hover:shadow-luxury-lg"
                  >
                    <div className="p-6">
                      {/* Group Header */}
                      <button
                        onClick={() => toggleGroup(groupNum)}
                        className="w-full flex items-center justify-between mb-4"
                      >
                        <div className="flex items-center space-x-3">
                          <div className="w-8 h-8 rounded-full bg-emerald-gradient text-warm-white text-sm font-bold flex items-center justify-center shadow-emerald">
                            {groupNum}
                          </div>
                          <h3 className="text-lg font-serif font-bold text-charcoal">
                            {GROUP_LABELS[groupNum - 1]}
                          </h3>
                          {hasGroupContent && (
                            <span className="px-2 py-1 bg-emerald/10 text-emerald text-xs font-semibold rounded-full">
                              Has entries
                            </span>
                          )}
                        </div>
                        <ChevronDown
                          className={`h-5 w-5 text-charcoal/60 transition-transform duration-200 ${
                            isExpanded ? 'rotate-180' : ''
                          }`}
                        />
                      </button>

                      {/* Group Items */}
                      {isExpanded && (
                        <div className="space-y-4 pt-4 border-t border-emerald/20">
                          {groupWorries.map((worry) => {
                            const currentLength = worry.response_text.length;
                            return (
                              <div key={`${worry.group_number}-${worry.item_number}`}>
                                <label className="block text-sm font-semibold text-emerald mb-2">
                                  Item {worry.item_number}
                                </label>
                                <textarea
                                  value={worry.response_text}
                                  onChange={(e) => {
                                    if (e.target.value.length <= maxLength) {
                                      handleWorryChange(
                                        worry.group_number,
                                        worry.item_number,
                                        e.target.value
                                      );
                                    }
                                  }}
                                  className="w-full p-4 border-2 border-emerald/50 rounded-xl focus:ring-2 focus:ring-emerald/30 focus:border-emerald transition-colors duration-200 resize-none bg-warm-white"
                                  rows={3}
                                  placeholder="Describe a worry or concern..."
                                  maxLength={maxLength}
                                />
                                <div className="mt-1 text-xs text-right text-charcoal/60">
                                  {currentLength} / {maxLength} characters
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      )}
                    </div>
                  </LuxuryCardBackground>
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
              saveLabel="Save Worries"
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

export default WorryListModal;
