import React, { useState, useEffect } from 'react';
import { Briefcase, GripVertical, Save, ChevronDown } from 'lucide-react';
import {
  ModuleModalBase,
  AuthGate,
  InstructionsBanner,
  ModuleActionButtons,
  useModuleModal
} from './ModuleModal';
import AuthModal from './AuthModal';
import { CareerDimensionsService, CareerDimensionItem } from '../services/careerDimensionsService';
import { LuxuryCardBackground } from './DecorativeElements';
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
  useSortable,
} from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';

interface CareerDimensionsModalProps {
  isOpen: boolean;
  onClose: () => void;
  onAnalysis?: (data: any) => void;
}

interface SortableDimensionProps {
  dimension: CareerDimensionItem;
  index: number;
  isExpanded: boolean;
  onToggle: () => void;
  onTextChange: (value: string) => void;
  onNumChange: (field: 'numerical_value_1' | 'numerical_value_2', value: number | null) => void;
}

const SortableDimension: React.FC<SortableDimensionProps> = ({
  dimension,
  index,
  isExpanded,
  onToggle,
  onTextChange,
  onNumChange
}) => {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: dimension.dimension_number });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
  };

  return (
    <div ref={setNodeRef} style={style} className={isDragging ? 'z-50 opacity-75' : ''}>
      <LuxuryCardBackground variant="default" className="rounded-2xl shadow-luxury">
        <div className="p-6 flex items-start space-x-4">
          <div {...attributes} {...listeners} className="p-2 cursor-grab active:cursor-grabbing">
            <GripVertical className="h-5 w-5 text-charcoal/60" />
          </div>

          <div className="w-8 h-8 rounded-full bg-emerald-gradient text-warm-white text-sm font-bold flex items-center justify-center shadow-emerald">
            {index + 1}
          </div>

          <div className="flex-1">
            <div className="cursor-pointer" onClick={onToggle}>
              <div className="flex items-center justify-between mb-2">
                <h3 className="text-lg font-serif font-bold text-charcoal">
                  Career Dimension {dimension.dimension_number}
                </h3>
                <ChevronDown className={`h-5 w-5 transition-transform ${isExpanded ? 'rotate-180' : ''}`} />
              </div>
            </div>

            {isExpanded && (
              <div className="mt-4 space-y-4">
                <textarea
                  value={dimension.response_text}
                  onChange={(e) => onTextChange(e.target.value)}
                  className="w-full p-4 border-2 border-emerald/50 rounded-xl focus:ring-2 focus:ring-emerald/30 focus:border-emerald transition-colors resize-none bg-warm-white"
                  rows={4}
                  placeholder="Describe this career dimension..."
                  onClick={(e) => e.stopPropagation()}
                />

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-semibold text-emerald mb-2">Rating 1 (1-3)</label>
                    <select
                      value={dimension.numerical_value_1 || ''}
                      onChange={(e) => onNumChange('numerical_value_1', e.target.value ? Number(e.target.value) : null)}
                      className="w-full p-3 border-2 border-emerald/50 rounded-xl focus:ring-2 focus:ring-emerald/30 focus:border-emerald bg-warm-white"
                    >
                      <option value="">Select...</option>
                      <option value="1">1</option>
                      <option value="2">2</option>
                      <option value="3">3</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-sm font-semibold text-emerald mb-2">Rating 2 (1-3)</label>
                    <select
                      value={dimension.numerical_value_2 || ''}
                      onChange={(e) => onNumChange('numerical_value_2', e.target.value ? Number(e.target.value) : null)}
                      className="w-full p-3 border-2 border-emerald/50 rounded-xl focus:ring-2 focus:ring-emerald/30 focus:border-emerald bg-warm-white"
                    >
                      <option value="">Select...</option>
                      <option value="1">1</option>
                      <option value="2">2</option>
                      <option value="3">3</option>
                    </select>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </LuxuryCardBackground>
    </div>
  );
};

const CareerDimensionsModal: React.FC<CareerDimensionsModalProps> = ({
  isOpen,
  onClose,
  onAnalysis
}) => {
  const [expandedTiles, setExpandedTiles] = useState<Set<number>>(new Set());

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
  } = useModuleModal<CareerDimensionItem[]>({
    isOpen,
    loadData: CareerDimensionsService.getUserCareerDimensions,
    saveData: CareerDimensionsService.saveCareerDimensions,
    hasChangesCheck: (current: CareerDimensionItem[], original: CareerDimensionItem[]) =>
      JSON.stringify(current) !== JSON.stringify(original)
  });

  const sensors = useSensors(
    useSensor(PointerSensor),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates })
  );

  const handleClose = async () => {
    await autoSave();
    onClose();
  };

  const handleSave = async () => {
    const success = await save();
    if (success) setTimeout(() => onClose(), 1000);
  };

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    if (active.id !== over?.id && data) {
      const oldIndex = data.findIndex(d => d.dimension_number === active.id);
      const newIndex = data.findIndex(d => d.dimension_number === over?.id);
      const newOrder = arrayMove(data, oldIndex, newIndex).map((d, i) => ({ ...d, order_position: i + 1 }));
      setData(newOrder);
    }
  };

  const handleToggle = (dimNumber: number) => {
    setExpandedTiles(prev => {
      const newSet = new Set(prev);
      newSet.has(dimNumber) ? newSet.delete(dimNumber) : newSet.add(dimNumber);
      return newSet;
    });
  };

  const handleTextChange = (dimNumber: number, value: string) => {
    if (data) setData(data.map(d => d.dimension_number === dimNumber ? { ...d, response_text: value } : d));
  };

  const handleNumChange = (dimNumber: number, field: 'numerical_value_1' | 'numerical_value_2', value: number | null) => {
    if (data) setData(data.map(d => d.dimension_number === dimNumber ? { ...d, [field]: value } : d));
  };

  const handleAnalysis = () => {
    if (onAnalysis && data) {
      onAnalysis({
        dimensions: data.map((d, i) => ({
          dimension_number: d.dimension_number,
          order_position: i + 1,
          response_text: d.response_text,
          rating_1: d.numerical_value_1,
          rating_2: d.numerical_value_2
        }))
      });
    }
  };

  const hasContent = data && data.some(d => d.response_text.trim());

  return (
    <>
      <ModuleModalBase
        isOpen={isOpen}
        onClose={handleClose}
        title="Dimensions of Career"
        subtitle="Deep dive into your professional identity, values, and aspirations"
        icon={Briefcase}
        error={error}
        loading={loading}
        loadingMessage="Loading your career dimensions..."
      >
        {!user ? (
          <AuthGate onSignIn={() => setShowAuthModal(true)} moduleName="career dimensions" />
        ) : (
          <>
            <InstructionsBanner instructions="Drag to reorder your career dimensions by priority. Expand each to add details and ratings. Your changes will be automatically saved." />

            <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={handleDragEnd}>
              <SortableContext items={data?.map(d => d.dimension_number) || []} strategy={verticalListSortingStrategy}>
                <div className="space-y-4 mb-8">
                  {data?.map((dim, index) => (
                    <SortableDimension
                      key={dim.dimension_number}
                      dimension={dim}
                      index={index}
                      isExpanded={expandedTiles.has(dim.dimension_number)}
                      onToggle={() => handleToggle(dim.dimension_number)}
                      onTextChange={(val) => handleTextChange(dim.dimension_number, val)}
                      onNumChange={(field, val) => handleNumChange(dim.dimension_number, field, val)}
                    />
                  ))}
                </div>
              </SortableContext>
            </DndContext>

            <ModuleActionButtons
              onCancel={handleClose}
              onSave={handleSave}
              onAnalysis={hasContent ? handleAnalysis : undefined}
              hasChanges={hasChanges}
              saving={saving}
              showAnalysis={!!onAnalysis && !!hasContent}
              saveLabel="Save Order & Data"
            />
          </>
        )}
      </ModuleModalBase>

      <AuthModal
        isOpen={showAuthModal}
        onClose={() => {
          setShowAuthModal(false);
          if (!user) onClose();
        }}
      />
    </>
  );
};

export default CareerDimensionsModal;
