import React, { useState, useEffect } from 'react';
import { X, GripVertical, Save, RotateCcw, Sparkles, LogIn, ChevronDown, Brain } from 'lucide-react';
import AuthModal from './AuthModal';
import {
  DndContext,
  closestCenter,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  DragEndEvent,
} from '@dnd-kit/core';
import {
  arrayMove,
  SortableContext,
  sortableKeyboardCoordinates,
  verticalListSortingStrategy,
} from '@dnd-kit/sortable';
import {
  useSortable,
} from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { DimensionItem } from '../lib/supabase';
import { DimensionsService } from '../services/dimensionsService';
import { useAuth } from '../contexts/AuthContext';
import { LuxuryCardBackground, ElegantDivider } from './DecorativeElements';

interface DimensionsModalProps {
  isOpen: boolean;
  onClose: () => void;
  onAnalysis?: (dimensionsData: any) => void;
}

interface SortableDimensionCardProps {
  dimension: DimensionItem;
  index: number;
  isExpanded: boolean;
  onToggle: () => void;
  onTextChange: (value: string) => void;
}

// Function to get value text for each dimension
const getValueText = (dimensionId: string): string => {
  const valueTexts: Record<string, string> = {
    'work': 'Professional growth, fulfillment, meaningful contributions, ability to be an impactful leader, robust professional connections network, Circle Of Influence-Your top 5 people',
    'personal-growth': 'Emotional Intelligence Refinement (Acute Self Awareness, Emotional Resilience and Regulation), Being Present, Being A Good Communicator, Being Trustworthy, Self Confidence',
    'financial-health': 'Financial security, freedom to live how you choose, stability, ability to provide for others',
    'circle': 'Having a support network, feeling loved and having deep connections, feeling part of a community, giving back to a community or communities, doing good, social responsibility',
    'health': 'Vitality, self-care, a balanced life, ability to manage stress successfully, living in balance with the environment',
    'presence': 'Self-confidence, self-worth, living with intent, following your calling and living by your own merit'
  };
  
  return valueTexts[dimensionId] || 'Explore the potential value this dimension can bring to your life.';
};

const SortableDimensionCard: React.FC<SortableDimensionCardProps> = ({ dimension, index, isExpanded, onToggle, onTextChange }) => {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: dimension.id });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
  };

  return (
    <div
      ref={setNodeRef}
      style={style}
      className={`relative ${isDragging ? 'z-50 opacity-75 scale-105' : ''}`}
    >
      <LuxuryCardBackground
        variant="default"
        className={`rounded-2xl transition-all duration-300 ${
          isDragging 
            ? 'shadow-luxury-lg ring-2 ring-emerald/20' 
            : 'shadow-luxury hover:shadow-luxury-lg'
        }`}
      >
        <div className="p-6 flex items-start space-x-4">
          {/* Drag Handle */}
          <div
            {...attributes}
            {...listeners}
            className="flex-shrink-0 mt-1 p-2 rounded-lg hover:bg-sage/20 cursor-grab active:cursor-grabbing transition-colors duration-200"
          >
            <GripVertical className="h-5 w-5 text-charcoal/60" />
          </div>

          {/* Order Number */}
          <div className="flex-shrink-0 w-8 h-8 rounded-full bg-emerald-gradient text-warm-white text-sm font-bold flex items-center justify-center shadow-emerald">
            {index + 1}
          </div>

          {/* Content */}
          <div className="flex-1 min-w-0">
            <div 
              className="cursor-pointer"
              onClick={onToggle}
            >
              <div className="flex items-center justify-between mb-2">
                <h3 className="text-lg font-serif font-bold text-charcoal leading-tight">
                  {dimension.title}
                </h3>
                <ChevronDown 
                  className={`h-5 w-5 text-charcoal/60 transition-transform duration-200 ${
                    isExpanded ? 'rotate-180' : ''
                  }`}
                />
              </div>
              <p className="text-sm text-charcoal/70 leading-relaxed font-light">
                {dimension.description}
              </p>
            </div>
            
            {/* Expanded Content */}
            {isExpanded && (
              <div className="mt-6 pt-6 border-t border-emerald/40 space-y-4">
                <div>
                  <label className="block text-sm font-semibold text-emerald mb-3">
                    Value You Can Get From This:
                  </label>
                  <div className="mb-6 p-4 bg-sage/5 rounded-xl border-l-4 border-emerald/60">
                    <p className="text-sm text-charcoal leading-relaxed font-light italic">
                      {getValueText(dimension.id)}
                    </p>
                  </div>
                </div>
                
                <div>
                  <label className="block text-sm font-semibold text-emerald mb-3">
                    What's going well? What do you want to do differently?
                  </label>
                  <textarea
                    value={dimension.text_field_2 || ''}
                    onChange={(e) => onTextChange(e.target.value)}
                    className="w-full p-4 border-2 border-emerald/50 rounded-xl focus:ring-2 focus:ring-emerald/30 focus:border-emerald transition-colors duration-200 resize-none bg-warm-white"
                    rows={6}
                    placeholder="Freewrite here and let your thinking flow..."
                    onClick={(e) => e.stopPropagation()}
                  />
                </div>
              </div>
            )}
          </div>
        </div>
      </LuxuryCardBackground>
    </div>
  );
};

const DimensionsModal: React.FC<DimensionsModalProps> = ({ isOpen, onClose, onAnalysis }) => {
  const { user } = useAuth();
  const [dimensions, setDimensions] = useState<DimensionItem[]>([]);
  const [originalDimensions, setOriginalDimensions] = useState<DimensionItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [hasChanges, setHasChanges] = useState(false);
  const [showAuthModal, setShowAuthModal] = useState(false);
  const [expandedTiles, setExpandedTiles] = useState<Set<string>>(new Set());

  const sensors = useSensors(
    useSensor(PointerSensor),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    })
  );

  // Load user's dimensions when modal opens or show auth modal if not logged in
  useEffect(() => {
    if (isOpen) {
      if (user) {
        loadDimensions();
      } else {
        setShowAuthModal(true);
      }
    }
  }, [isOpen, user]);

  // Check if dimensions have changed (order or text content)
  useEffect(() => {
    const hasOrderChanged = dimensions.some((dim, index) => 
      dim.id !== originalDimensions[index]?.id
    );
    const hasTextChanged = dimensions.some((dim) => {
      const original = originalDimensions.find(orig => orig.id === dim.id);
      return original && (
        dim.text_field_2 !== original.text_field_2
      );
    });
    setHasChanges(hasOrderChanged || hasTextChanged);
  }, [dimensions, originalDimensions]);

  const loadDimensions = async () => {
    if (!user) return;

    setLoading(true);
    setError(null);
    
    try {
      const userDimensions = await DimensionsService.getUserDimensions(user.id);
      setDimensions(userDimensions);
      setOriginalDimensions([...userDimensions]);
    } catch (err) {
      setError('Failed to load your dimension preferences. Please try again.');
      console.error('Error loading dimensions:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;

    if (active.id !== over?.id) {
      setDimensions((items) => {
        const oldIndex = items.findIndex(item => item.id === active.id);
        const newIndex = items.findIndex(item => item.id === over?.id);

        const newOrder = arrayMove(items, oldIndex, newIndex);
        
        // Update order_position for each item
        return newOrder.map((item, index) => ({
          ...item,
          order_position: index + 1
        }));
      });
    }
  };

  const handleSave = async () => {
    if (!user || !hasChanges) return;

    setSaving(true);
    setError(null);

    try {
      await DimensionsService.saveUserDimensionOrder(user.id, dimensions);
      setOriginalDimensions([...dimensions]);
      setHasChanges(false);
      
      // Show success feedback
      setTimeout(() => {
        onClose();
      }, 1000);
    } catch (err) {
      setError('Failed to save your preferences. Please try again.');
      console.error('Error saving dimensions:', err);
    } finally {
      setSaving(false);
    }
  };

  const handleReset = async () => {
    if (!user) return;

    setLoading(true);
    setError(null);

    try {
      await DimensionsService.resetUserDimensions(user.id);
      await loadDimensions();
    } catch (err) {
      setError('Failed to reset preferences. Please try again.');
      console.error('Error resetting dimensions:', err);
    }
  };

  const handleToggleExpand = (dimensionId: string) => {
    setExpandedTiles(prev => {
      const newSet = new Set(prev);
      if (newSet.has(dimensionId)) {
        newSet.delete(dimensionId);
      } else {
        newSet.add(dimensionId);
      }
      return newSet;
    });
  };

  const handleTextChange = (dimensionId: string, value: string) => {
    setDimensions(prev => 
      prev.map(dim => 
        dim.id === dimensionId 
          ? { ...dim, text_field_2: value }
          : dim
      )
    );
  };

  const handleClose = async () => {
    // Auto-save if there are changes
    if (hasChanges && user) {
      console.log('Auto-saving changes before closing...');
      setSaving(true);
      try {
        await DimensionsService.saveUserDimensionOrder(user.id, dimensions);
        setOriginalDimensions([...dimensions]);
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
                      Dimensions of Life
                    </h2>
                  </div>
                  <p className="text-charcoal/70 font-light">
                    Arrange these dimensions in order of importance to you right now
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
                  <span className="ml-3 text-charcoal/70">Loading your preferences...</span>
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
                        Sign in to Save Your Preferences
                      </h3>
                      <p className="text-charcoal/70 mb-8 leading-relaxed">
                        Create an account or sign in to save your dimension preferences and track your progress over time.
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
                          <strong>How to use:</strong> Drag the handle (⋮⋮) to reorder the dimensions. 
                          The dimension at the top is most important to you right now, and the one at the bottom is least important.
                        </p>
                      </div>

                  {/* Sortable Dimensions */}
                  <DndContext
                    sensors={sensors}
                    collisionDetection={closestCenter}
                    onDragEnd={handleDragEnd}
                  >
                    <SortableContext items={dimensions.map(d => d.id)} strategy={verticalListSortingStrategy}>
                      <div className="space-y-4 mb-8">
                        {dimensions.map((dimension, index) => (
                          <SortableDimensionCard
                            key={dimension.id}
                            dimension={dimension}
                            index={index}
                            isExpanded={expandedTiles.has(dimension.id)}
                            onToggle={() => handleToggleExpand(dimension.id)}
                            onTextChange={(value) => handleTextChange(dimension.id, value)}
                          />
                        ))}
                      </div>
                    </SortableContext>
                  </DndContext>

                  {/* Action Buttons */}
                  <div className="flex items-center justify-between pt-6 border-t border-emerald/30">
                    <button
                      onClick={handleReset}
                      disabled={loading}
                      className="flex items-center space-x-2 px-4 py-2 text-charcoal/60 hover:text-charcoal transition-colors duration-200 disabled:opacity-50"
                    >
                      <RotateCcw className="h-4 w-4" />
                      <span>Reset to Default</span>
                    </button>

                    <div className="flex items-center justify-between">
                      {onAnalysis && user && dimensions.length > 0 && (
                        <button
                          onClick={() => {
                            const analysisData = {
                              dimensions: dimensions.map((d, index) => ({
                                id: d.id,
                                title: d.title,
                                description: d.description,
                                text_field_2: d.text_field_2 || '',
                                order_position: index + 1
                              }))
                            };
                            console.log('Dimensions analysis data:', analysisData);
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
                              <span>Save Order</span>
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

export default DimensionsModal;