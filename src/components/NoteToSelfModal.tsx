import React from 'react';
import { Heart, Plus, Trash2 } from 'lucide-react';
import {
  ModuleModalBase,
  AuthGate,
  InstructionsBanner,
  ModuleActionButtons,
  useModuleModal
} from './ModuleModal';
import AuthModal from './AuthModal';
import { NoteToSelfService, NoteToSelfItem } from '../services/noteToSelfService';
import { LuxuryCardBackground } from './DecorativeElements';

interface NoteToSelfModalProps {
  isOpen: boolean;
  onClose: () => void;
  onAnalysis?: (data: any) => void;
}

const NoteToSelfModal: React.FC<NoteToSelfModalProps> = ({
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
  } = useModuleModal<NoteToSelfItem[]>({
    isOpen,
    loadData: NoteToSelfService.getUserNotes,
    saveData: NoteToSelfService.saveNotes,
    hasChangesCheck: (current: NoteToSelfItem[], original: NoteToSelfItem[]) =>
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

  const handleNoteChange = (index: number, field: 'note_date' | 'note_text', value: string) => {
    if (data) {
      const newNotes = [...data];
      newNotes[index] = { ...newNotes[index], [field]: value };
      setData(newNotes);
    }
  };

  const handleAddNote = () => {
    if (data) {
      setData([
        {
          note_date: new Date().toISOString().split('T')[0],
          note_text: ''
        },
        ...data
      ]);
    }
  };

  const handleRemoveNote = (index: number) => {
    if (data && data.length > 1) {
      setData(data.filter((_, i) => i !== index));
    }
  };

  const handleAnalysis = () => {
    if (onAnalysis && data) {
      const analysisData = {
        notes: data
          .filter(note => note.note_text.trim())
          .map(note => ({
            date: note.note_date,
            note_text: note.note_text
          }))
      };
      console.log('Note to Self analysis data:', analysisData);
      onAnalysis(analysisData);
    }
  };

  const hasContent = data && data.some(note => note.note_text.trim());
  const maxLength = 2000;

  // Format date for display
  const formatDateForDisplay = (dateStr: string) => {
    const date = new Date(dateStr + 'T00:00:00');
    return date.toLocaleDateString('en-US', {
      weekday: 'short',
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };

  return (
    <>
      <ModuleModalBase
        isOpen={isOpen}
        onClose={handleClose}
        title="Note to Self"
        subtitle="Write compassionate messages to yourself and practice self-kindness through positive self-talk"
        icon={Heart}
        error={error}
        loading={loading}
        loadingMessage="Loading your notes..."
      >
        {!user ? (
          <AuthGate
            onSignIn={() => setShowAuthModal(true)}
            moduleName="note to self"
          />
        ) : (
          <>
            <InstructionsBanner
              instructions="Write kind, compassionate messages to yourself. These are notes from you, for you. Practice positive self-talk and self-encouragement. You can add notes for different dates. Your notes will be automatically saved."
            />

            {/* Notes List */}
            <div className="space-y-4 mb-6">
              {data?.map((note, index) => {
                const currentLength = note.note_text.length;
                return (
                  <div key={index} className="relative">
                    <LuxuryCardBackground
                      variant="default"
                      className="rounded-2xl transition-all duration-300 shadow-luxury hover:shadow-luxury-lg"
                    >
                      <div className="p-6">
                        <div className="flex items-center justify-between mb-4">
                          {/* Date Picker */}
                          <div className="flex-1">
                            <label className="block text-sm font-semibold text-emerald mb-2">
                              Date
                            </label>
                            <input
                              type="date"
                              value={note.note_date}
                              onChange={(e) => handleNoteChange(index, 'note_date', e.target.value)}
                              className="px-4 py-2 border-2 border-emerald/50 rounded-xl focus:ring-2 focus:ring-emerald/30 focus:border-emerald transition-colors duration-200 bg-warm-white text-charcoal"
                            />
                            <div className="mt-1 text-xs text-charcoal/60">
                              {formatDateForDisplay(note.note_date)}
                            </div>
                          </div>

                          {/* Delete Button */}
                          {data.length > 1 && (
                            <button
                              onClick={() => handleRemoveNote(index)}
                              className="flex-shrink-0 ml-4 p-2 rounded-lg hover:bg-red-50 text-red-500 transition-colors duration-200"
                              title="Remove note"
                            >
                              <Trash2 className="h-5 w-5" />
                            </button>
                          )}
                        </div>

                        {/* Note Text */}
                        <div>
                          <label className="block text-sm font-semibold text-emerald mb-3">
                            Your Message to Yourself
                          </label>
                          <textarea
                            value={note.note_text}
                            onChange={(e) => {
                              if (e.target.value.length <= maxLength) {
                                handleNoteChange(index, 'note_text', e.target.value);
                              }
                            }}
                            className="w-full p-4 border-2 border-emerald/50 rounded-xl focus:ring-2 focus:ring-emerald/30 focus:border-emerald transition-colors duration-200 resize-none bg-warm-white"
                            rows={6}
                            placeholder="Write a compassionate, encouraging message to yourself..."
                            maxLength={maxLength}
                          />
                          <div className="mt-2 text-xs text-right text-charcoal/60">
                            {currentLength} / {maxLength} characters
                          </div>
                        </div>
                      </div>
                    </LuxuryCardBackground>
                  </div>
                );
              })}
            </div>

            {/* Add Note Button */}
            <div className="mb-8">
              <button
                onClick={handleAddNote}
                className="w-full p-4 border-2 border-dashed border-emerald/40 rounded-xl hover:border-emerald hover:bg-emerald/5 transition-all duration-200 flex items-center justify-center space-x-2 text-emerald font-semibold"
              >
                <Plus className="h-5 w-5" />
                <span>Add Another Note</span>
              </button>
            </div>

            {/* Action Buttons */}
            <ModuleActionButtons
              onCancel={handleClose}
              onSave={handleSave}
              onAnalysis={hasContent ? handleAnalysis : undefined}
              hasChanges={hasChanges}
              saving={saving}
              showAnalysis={!!onAnalysis && !!hasContent}
              saveLabel="Save Notes"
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

export default NoteToSelfModal;
