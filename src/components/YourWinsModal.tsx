import React, { useState, useEffect, useCallback } from 'react';
import { X, Save, Sparkles, LogIn, Brain } from 'lucide-react';
import AuthModal from './AuthModal';
import { YourWinsService } from '../services/yourWinsService';
import { useAuth } from '../contexts/AuthContext';
import { LuxuryCardBackground, ElegantDivider } from './DecorativeElements';

interface YourWinsModalProps {
  isOpen: boolean;
  onClose: () => void;
  onAnalysis?: (winsData: any) => void;
}

interface WinItem {
  id: number;
  text: string;
}

const YourWinsModal: React.FC<YourWinsModalProps> = ({ isOpen, onClose, onAnalysis }) => {
  const { user } = useAuth();
  const [wins, setWins] = useState<WinItem[]>(
    Array.from({ length: 10 }, (_, i) => ({ id: i + 1, text: '' }))
  );
  const [originalWins, setOriginalWins] = useState<WinItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [hasChanges, setHasChanges] = useState(false);
  const [showAuthModal, setShowAuthModal] = useState(false);

  const loadWins = useCallback(async () => {
    if (!user) return;

    setLoading(true);
    setError(null);

    try {
      const userWins = await YourWinsService.getUserWins(user.id);
      setWins(userWins);
      setOriginalWins([...userWins]);
    } catch (err) {
      setError('Failed to load your wins. Please try again.');
      console.error('Error loading wins:', err);
    } finally {
      setLoading(false);
    }
  }, [user]);

  // Load user's wins when modal opens or show auth modal if not logged in
  useEffect(() => {
    if (isOpen) {
      if (user) {
        loadWins();
      } else {
        setShowAuthModal(true);
      }
    }
  }, [isOpen, user, loadWins]);

  // Check if wins have changed
  useEffect(() => {
    const hasTextChanged = wins.some((win, index) =>
      win.text !== (originalWins[index]?.text || '')
    );
    setHasChanges(hasTextChanged);
  }, [wins, originalWins]);

  const handleTextChange = (id: number, value: string) => {
    setWins(prev =>
      prev.map(win =>
        win.id === id
          ? { ...win, text: value }
          : win
      )
    );
  };

  const handleSave = async () => {
    if (!user || !hasChanges) return;

    setSaving(true);
    setError(null);

    try {
      await YourWinsService.saveUserWins(user.id, wins);
      setOriginalWins([...wins]);
      setHasChanges(false);

      // Show success feedback
      setTimeout(() => {
        onClose();
      }, 1000);
    } catch (err) {
      setError('Failed to save your wins. Please try again.');
      console.error('Error saving wins:', err);
    } finally {
      setSaving(false);
    }
  };

  const handleClose = async () => {
    // Auto-save if there are changes
    if (hasChanges && user) {
      console.log('Auto-saving changes before closing...');
      setSaving(true);
      try {
        await YourWinsService.saveUserWins(user.id, wins);
        setOriginalWins([...wins]);
        setHasChanges(false);
        console.log('Auto-save successful');
      } catch (err) {
        console.error('Auto-save failed:', err);
        // Still close even if auto-save fails
      } finally {
        setSaving(false);
      }
    }
    onClose();
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto">
      {/* Backdrop */}
      <div className="fixed inset-0 bg-charcoal/50 backdrop-blur-sm" onClick={handleClose} />

      {/* Modal */}
      <div className="relative min-h-screen flex items-center justify-center p-4">
        <div className="relative w-full max-w-4xl">
          <LuxuryCardBackground variant="default" className="rounded-3xl shadow-luxury-lg">
            <div className="p-8">
              {/* Header */}
              <div className="flex items-center justify-between mb-6">
                <div>
                  <div className="flex items-center space-x-3 mb-2">
                    <div className="w-10 h-10 rounded-full bg-emerald-gradient flex items-center justify-center shadow-emerald">
                      <Sparkles className="h-5 w-5 text-warm-white" />
                    </div>
                    <h2 className="text-2xl font-serif font-bold text-charcoal">
                      Your Wins
                    </h2>
                  </div>
                  <p className="text-charcoal/70 font-light">
                    Celebrate your achievements and build confidence by recognizing your successes
                  </p>
                </div>
                <button
                  onClick={handleClose}
                  className="p-2 rounded-full hover:bg-sage/20 transition-colors duration-200"
                >
                  <X className="h-6 w-6 text-charcoal/60" />
                </button>
              </div>

              <ElegantDivider className="mb-8" />

              {/* Error Message */}
              {error && (
                <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-xl">
                  <p className="text-red-700 text-sm">{error}</p>
                </div>
              )}

              {/* Loading State */}
              {loading ? (
                <div className="flex items-center justify-center py-12">
                  <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-emerald"></div>
                  <span className="ml-3 text-charcoal/70">Loading your wins...</span>
                </div>
              ) : (
                <>
                  {/* Not authenticated message */}
                  {!user ? (
                    <div className="text-center py-12">
                      <div className="w-16 h-16 mx-auto mb-6 rounded-full bg-emerald-gradient flex items-center justify-center shadow-emerald">
                        <LogIn className="h-8 w-8 text-warm-white" />
                      </div>
                      <h3 className="text-xl font-serif font-bold text-charcoal mb-4">
                        Sign in to Save Your Wins
                      </h3>
                      <p className="text-charcoal/70 mb-8 leading-relaxed">
                        Create an account or sign in to save your wins and track your achievements over time.
                      </p>
                      <button
                        onClick={() => setShowAuthModal(true)}
                        className="inline-flex items-center space-x-2 px-6 py-3 bg-emerald-gradient text-warm-white rounded-xl font-semibold shadow-emerald hover:shadow-luxury-lg hover:-translate-y-0.5 transition-all duration-200"
                      >
                        <LogIn className="h-5 w-5" />
                        <span>Sign In</span>
                      </button>
                    </div>
                  ) : (
                    <>
                      {/* Instructions */}
                      <div className="mb-6 p-4 bg-sage/10 rounded-xl border border-sage/20">
                        <p className="text-sm text-charcoal leading-relaxed">
                          <strong>How to use:</strong> List your achievements, accomplishments, and positive moments.
                          Include both big wins and small victories - they all matter. Your entries will be automatically saved.
                        </p>
                      </div>

                      {/* Wins Input List */}
                      <div className="space-y-4 mb-8">
                        {wins.map((win) => (
                          <div key={win.id} className="relative">
                            <LuxuryCardBackground
                              variant="default"
                              className="rounded-2xl transition-all duration-300 shadow-luxury hover:shadow-luxury-lg"
                            >
                              <div className="p-6 flex items-start space-x-4">
                                {/* Number */}
                                <div className="flex-shrink-0 w-8 h-8 rounded-full bg-emerald-gradient text-warm-white text-sm font-bold flex items-center justify-center shadow-emerald">
                                  {win.id}
                                </div>

                                {/* Content */}
                                <div className="flex-1 min-w-0">
                                  <label className="block text-sm font-semibold text-emerald mb-3">
                                    Win #{win.id}
                                  </label>
                                  <textarea
                                    value={win.text}
                                    onChange={(e) => handleTextChange(win.id, e.target.value)}
                                    className="w-full p-4 border-2 border-emerald/50 rounded-xl focus:ring-2 focus:ring-emerald/30 focus:border-emerald transition-colors duration-200 resize-none bg-warm-white"
                                    rows={3}
                                    placeholder="Describe your win, achievement, or positive moment..."
                                  />
                                </div>
                              </div>
                            </LuxuryCardBackground>
                          </div>
                        ))}
                      </div>

                      {/* Action Buttons */}
                      <div className="flex items-center justify-between pt-6 border-t border-emerald/30">
                        <div></div> {/* Empty div for spacing */}

                        <div className="flex items-center justify-between">
                          {onAnalysis && user && wins.some(w => w.text.trim()) && (
                            <button
                              onClick={() => {
                                const analysisData = {
                                  wins: wins.filter(w => w.text.trim()).map((w) => ({
                                    id: w.id,
                                    text: w.text
                                  }))
                                };
                                console.log('Your Wins analysis data:', analysisData);
                                onAnalysis(analysisData);
                              }}
                              className="flex items-center space-x-2 px-6 py-3 bg-emerald/10 text-emerald border border-emerald/30 rounded-xl hover:bg-emerald/20 transition-all duration-200"
                            >
                              <Brain className="h-4 w-4" />
                              <span>AI Analysis</span>
                            </button>
                          )}

                          <div className="flex items-center space-x-3">
                            <button
                              onClick={handleClose}
                              className="px-6 py-3 text-charcoal border border-sage/30 rounded-xl hover:bg-sage/10 transition-colors duration-200"
                            >
                              Cancel
                            </button>
                            <button
                              onClick={handleSave}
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
                                  <span>Save Wins</span>
                                </>
                              )}
                            </button>
                          </div>
                        </div>
                      </div>
                    </>
                  )}
                </>
              )}
            </div>
          </LuxuryCardBackground>
        </div>
      </div>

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
    </div>
  );
};

export default YourWinsModal;