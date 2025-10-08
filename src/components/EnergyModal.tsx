import React, { useState } from 'react';
import { Battery, Plus, Trash2 } from 'lucide-react';
import {
  ModuleModalBase,
  AuthGate,
  InstructionsBanner,
  ModuleActionButtons,
  useModuleModal
} from './ModuleModal';
import AuthModal from './AuthModal';
import { EnergyService, EnergyItem } from '../services/energyService';
import { LuxuryCardBackground } from './DecorativeElements';

interface EnergyModalProps {
  isOpen: boolean;
  onClose: () => void;
  onAnalysis?: (data: any) => void;
}

const EnergyModal: React.FC<EnergyModalProps> = ({
  isOpen,
  onClose,
  onAnalysis
}) => {
  const [activeTab, setActiveTab] = useState<'givers' | 'takers' | 'balance'>('givers');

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
  } = useModuleModal<EnergyItem[]>({
    isOpen,
    loadData: EnergyService.getUserEnergyData,
    saveData: EnergyService.saveEnergyData,
    hasChangesCheck: (current: EnergyItem[], original: EnergyItem[]) =>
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

  const handleItemChange = (
    tabName: 'givers' | 'takers' | 'balance',
    itemNum: number,
    field: 'text_field_1' | 'text_field_2',
    value: string
  ) => {
    if (data) {
      setData(
        data.map(item =>
          item.tab_name === tabName && item.item_number === itemNum
            ? { ...item, [field]: value }
            : item
        )
      );
    }
  };

  const handleAddBalanceItem = () => {
    if (data) {
      const balanceItems = data.filter(item => item.tab_name === 'balance');
      if (balanceItems.length < 10) {
        const newItemNumber = Math.max(...balanceItems.map(i => i.item_number), 0) + 1;
        setData([
          ...data,
          {
            tab_name: 'balance',
            item_number: newItemNumber,
            text_field_1: '',
            text_field_2: ''
          }
        ]);
      }
    }
  };

  const handleRemoveBalanceItem = (itemNum: number) => {
    if (data) {
      const balanceItems = data.filter(item => item.tab_name === 'balance');
      if (balanceItems.length > 1) {
        setData(data.filter(item => !(item.tab_name === 'balance' && item.item_number === itemNum)));
      }
    }
  };

  const handleAnalysis = () => {
    if (onAnalysis && data) {
      const analysisData = {
        energy_givers: data
          .filter(item => item.tab_name === 'givers' && item.text_field_1.trim())
          .map(item => item.text_field_1),
        energy_takers: data
          .filter(item => item.tab_name === 'takers' && item.text_field_1.trim())
          .map(item => item.text_field_1),
        balance_strategies: data
          .filter(item => item.tab_name === 'balance' && (item.text_field_1.trim() || item.text_field_2.trim()))
          .map(item => ({
            strategy: item.text_field_1,
            impact: item.text_field_2
          }))
      };
      console.log('Energy analysis data:', analysisData);
      onAnalysis(analysisData);
    }
  };

  const hasContent = data && data.some(item => item.text_field_1.trim() || item.text_field_2.trim());
  const maxLength = 500;

  // Filter items by active tab
  const currentItems = data?.filter(item => item.tab_name === activeTab).sort((a, b) => a.item_number - b.item_number) || [];

  const tabInstructions = {
    givers: 'List activities, people, or situations that energize and energize you. What fills your tank?',
    takers: 'Identify what drains your energy. What depletes you or leaves you feeling exhausted?',
    balance: 'How do you balance energy givers and takers? Describe your strategies (left) and their impact (right).'
  };

  return (
    <>
      <ModuleModalBase
        isOpen={isOpen}
        onClose={handleClose}
        title="Energy Givers & Takers"
        subtitle="Identify what energizes you and what drains you to optimize energy management"
        icon={Battery}
        error={error}
        loading={loading}
        loadingMessage="Loading your energy data..."
      >
        {!user ? (
          <AuthGate
            onSignIn={() => setShowAuthModal(true)}
            moduleName="energy givers and takers"
          />
        ) : (
          <>
            {/* Tabs */}
            <div className="flex space-x-2 mb-6">
              {[
                { key: 'givers' as const, label: 'Energy Givers' },
                { key: 'takers' as const, label: 'Energy Takers' },
                { key: 'balance' as const, label: 'Finding Balance' }
              ].map((tab) => (
                <button
                  key={tab.key}
                  onClick={() => setActiveTab(tab.key)}
                  className={`flex-1 px-4 py-3 rounded-xl font-semibold transition-all duration-200 ${
                    activeTab === tab.key
                      ? 'bg-emerald-gradient text-warm-white shadow-emerald'
                      : 'bg-sage/20 text-charcoal hover:bg-sage/30'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            <InstructionsBanner instructions={tabInstructions[activeTab]} />

            {/* Tab Content */}
            <div className="space-y-4 mb-8">
              {activeTab === 'balance' ? (
                // Balance tab: Pairs of text fields
                <>
                  {currentItems.map((item, index) => {
                    const length1 = item.text_field_1.length;
                    const length2 = item.text_field_2.length;
                    return (
                      <LuxuryCardBackground
                        key={`${item.tab_name}-${item.item_number}`}
                        variant="default"
                        className="rounded-2xl transition-all duration-300 shadow-luxury hover:shadow-luxury-lg"
                      >
                        <div className="p-6">
                          <div className="flex items-start space-x-4">
                            <div className="flex-shrink-0 w-8 h-8 rounded-full bg-emerald-gradient text-warm-white text-sm font-bold flex items-center justify-center shadow-emerald">
                              {index + 1}
                            </div>

                            <div className="flex-1 grid grid-cols-1 md:grid-cols-2 gap-4">
                              <div>
                                <label className="block text-sm font-semibold text-emerald mb-2">
                                  Strategy
                                </label>
                                <textarea
                                  value={item.text_field_1}
                                  onChange={(e) => {
                                    if (e.target.value.length <= maxLength) {
                                      handleItemChange(activeTab, item.item_number, 'text_field_1', e.target.value);
                                    }
                                  }}
                                  className="w-full p-3 border-2 border-emerald/50 rounded-xl focus:ring-2 focus:ring-emerald/30 focus:border-emerald transition-colors duration-200 resize-none bg-warm-white"
                                  rows={3}
                                  placeholder="Balance strategy..."
                                  maxLength={maxLength}
                                />
                                <div className="mt-1 text-xs text-right text-charcoal/60">
                                  {length1} / {maxLength}
                                </div>
                              </div>

                              <div>
                                <label className="block text-sm font-semibold text-emerald mb-2">
                                  Impact
                                </label>
                                <textarea
                                  value={item.text_field_2}
                                  onChange={(e) => {
                                    if (e.target.value.length <= maxLength) {
                                      handleItemChange(activeTab, item.item_number, 'text_field_2', e.target.value);
                                    }
                                  }}
                                  className="w-full p-3 border-2 border-emerald/50 rounded-xl focus:ring-2 focus:ring-emerald/30 focus:border-emerald transition-colors duration-200 resize-none bg-warm-white"
                                  rows={3}
                                  placeholder="Impact of this strategy..."
                                  maxLength={maxLength}
                                />
                                <div className="mt-1 text-xs text-right text-charcoal/60">
                                  {length2} / {maxLength}
                                </div>
                              </div>
                            </div>

                            {currentItems.length > 1 && (
                              <button
                                onClick={() => handleRemoveBalanceItem(item.item_number)}
                                className="flex-shrink-0 p-2 rounded-lg hover:bg-red-50 text-red-500 transition-colors duration-200"
                                title="Remove item"
                              >
                                <Trash2 className="h-5 w-5" />
                              </button>
                            )}
                          </div>
                        </div>
                      </LuxuryCardBackground>
                    );
                  })}

                  {currentItems.length < 10 && (
                    <button
                      onClick={handleAddBalanceItem}
                      className="w-full p-4 border-2 border-dashed border-emerald/40 rounded-xl hover:border-emerald hover:bg-emerald/5 transition-all duration-200 flex items-center justify-center space-x-2 text-emerald font-semibold"
                    >
                      <Plus className="h-5 w-5" />
                      <span>Add Balance Strategy</span>
                    </button>
                  )}
                </>
              ) : (
                // Givers/Takers tabs: Single text field
                currentItems.map((item, index) => {
                  const currentLength = item.text_field_1.length;
                  return (
                    <LuxuryCardBackground
                      key={`${item.tab_name}-${item.item_number}`}
                      variant="default"
                      className="rounded-2xl transition-all duration-300 shadow-luxury hover:shadow-luxury-lg"
                    >
                      <div className="p-6 flex items-start space-x-4">
                        <div className="flex-shrink-0 w-8 h-8 rounded-full bg-emerald-gradient text-warm-white text-sm font-bold flex items-center justify-center shadow-emerald">
                          {index + 1}
                        </div>

                        <div className="flex-1">
                          <label className="block text-sm font-semibold text-emerald mb-2">
                            {activeTab === 'givers' ? 'Energy Giver' : 'Energy Taker'} #{index + 1}
                          </label>
                          <textarea
                            value={item.text_field_1}
                            onChange={(e) => {
                              if (e.target.value.length <= maxLength) {
                                handleItemChange(activeTab, item.item_number, 'text_field_1', e.target.value);
                              }
                            }}
                            className="w-full p-4 border-2 border-emerald/50 rounded-xl focus:ring-2 focus:ring-emerald/30 focus:border-emerald transition-colors duration-200 resize-none bg-warm-white"
                            rows={3}
                            placeholder={`Describe ${activeTab === 'givers' ? 'what energizes you' : 'what drains your energy'}...`}
                            maxLength={maxLength}
                          />
                          <div className="mt-2 text-xs text-right text-charcoal/60">
                            {currentLength} / {maxLength} characters
                          </div>
                        </div>
                      </div>
                    </LuxuryCardBackground>
                  );
                })
              )}
            </div>

            {/* Action Buttons */}
            <ModuleActionButtons
              onCancel={handleClose}
              onSave={handleSave}
              onAnalysis={hasContent ? handleAnalysis : undefined}
              hasChanges={hasChanges}
              saving={saving}
              showAnalysis={!!onAnalysis && !!hasContent}
              saveLabel="Save Energy Data"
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

export default EnergyModal;
