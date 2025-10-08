import React, { useState, useEffect } from 'react';
import { Filter } from 'lucide-react';
import ModuleCard from '../components/ModuleCard';
import DimensionsModal from '../components/DimensionsModal';
import YourWinsModal from '../components/YourWinsModal';
import SelfPerceptionModal from '../components/SelfPerceptionModal';
import LeadershipStyleModal from '../components/LeadershipStyleModal';
import ValuesStandardsModal from '../components/ValuesStandardsModal';
import CircleInfluenceModal from '../components/CircleInfluenceModal';
import TenRevealsModal from '../components/TenRevealsModal';
import GoalsModal from '../components/GoalsModal';
import NoteToSelfModal from '../components/NoteToSelfModal';
import WorryListModal from '../components/WorryListModal';
import EnergyModal from '../components/EnergyModal';
import CareerDimensionsModal from '../components/CareerDimensionsModal';
import AnalysisModal from '../components/AnalysisModal';
import { Module } from '../lib/supabase';
import { ModulesService } from '../services/modulesService';
import { useAuth } from '../contexts/AuthContext';
import { DimensionsService } from '../services/dimensionsService';
import { YourWinsService } from '../services/yourWinsService';
import { SelfPerceptionService } from '../services/selfPerceptionService';

const Journey: React.FC = () => {
  const { user } = useAuth();
  const [filter, setFilter] = useState<string>('all');
  const [modules, setModules] = useState<Module[]>([]);
  const [filteredModules, setFilteredModules] = useState<Module[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isDimensionsModalOpen, setIsDimensionsModalOpen] = useState(false);
  const [isYourWinsModalOpen, setIsYourWinsModalOpen] = useState(false);
  const [isSelfPerceptionModalOpen, setIsSelfPerceptionModalOpen] = useState(false);
  const [isLeadershipStyleModalOpen, setIsLeadershipStyleModalOpen] = useState(false);
  const [isValuesStandardsModalOpen, setIsValuesStandardsModalOpen] = useState(false);
  const [isCircleInfluenceModalOpen, setIsCircleInfluenceModalOpen] = useState(false);
  const [isTenRevealsModalOpen, setIsTenRevealsModalOpen] = useState(false);
  const [isGoalsModalOpen, setIsGoalsModalOpen] = useState(false);
  const [isNoteToSelfModalOpen, setIsNoteToSelfModalOpen] = useState(false);
  const [isWorryListModalOpen, setIsWorryListModalOpen] = useState(false);
  const [isEnergyModalOpen, setIsEnergyModalOpen] = useState(false);
  const [isCareerDimensionsModalOpen, setIsCareerDimensionsModalOpen] = useState(false);
  const [analysisModal, setAnalysisModal] = useState<{
    isOpen: boolean;
    module: Module | null;
    moduleType: 'dimensions' | 'modules' | 'wins' | 'self-perception' | 'leadership' | 'values' | 'influence' | 'ten-reveals' | 'goals' | 'notes' | 'worry' | 'energy' | 'career';
    userData: any;
  }>({
    isOpen: false,
    module: null,
    moduleType: 'modules',
    userData: null
  });

  const categories = [
    { key: 'all', label: 'All Modules' },
    { key: 'self', label: 'Self Discovery' },
    { key: 'life', label: 'Life Balance' },
    { key: 'career', label: 'Career Growth' },
    { key: 'tools', label: 'Practical Tools' }
  ];

  // Load modules from database on component mount
  useEffect(() => {
    loadModules();
  }, []);

  const loadModules = async () => {
    console.log('Journey: Loading modules from database');
    setLoading(true);
    setError(null);

    try {
      const modulesList = await ModulesService.getAllModules();
      console.log(`Journey: Loaded ${modulesList.length} modules`);
      setModules(modulesList);
      setFilteredModules(modulesList);
    } catch (err) {
      console.error('Journey: Error loading modules:', err);
      setError('Failed to load modules. Please refresh the page.');
    } finally {
      setLoading(false);
    }
  };

  const handleFilterChange = (categoryKey: string) => {
    console.log(`Journey: Filtering modules by category: ${categoryKey}`);
    setFilter(categoryKey);
    if (categoryKey === 'all') {
      setFilteredModules(modules);
    } else {
      setFilteredModules(modules.filter(module => module.category === categoryKey));
    }
  };

  const handleModuleClick = (module: Module) => {
    console.log(`Journey: Module clicked: ${module.title} (ID: ${module.id})`);

    const modalMap: Record<string, () => void> = {
      'Dimensions of Life': () => setIsDimensionsModalOpen(true),
      'Your Wins': () => setIsYourWinsModalOpen(true),
      'Self-Perception': () => setIsSelfPerceptionModalOpen(true),
      'Leadership Style': () => setIsLeadershipStyleModalOpen(true),
      'Values & Standards': () => setIsValuesStandardsModalOpen(true),
      'Circle of Influence': () => setIsCircleInfluenceModalOpen(true),
      'Ten Reveals (Mirror Questions)': () => setIsTenRevealsModalOpen(true),
      'Goals': () => setIsGoalsModalOpen(true),
      'Note to Self': () => setIsNoteToSelfModalOpen(true),
      'Worry List': () => setIsWorryListModalOpen(true),
      'Energy Givers & Takers': () => setIsEnergyModalOpen(true),
      'Dimensions of Career': () => setIsCareerDimensionsModalOpen(true),
    };

    const openModal = modalMap[module.title];
    if (openModal) {
      console.log(`Journey: Opening ${module.title} modal`);
      openModal();
    } else {
      console.log('Journey: Module navigation not yet implemented for:', module.title);
    }
  };

  const handleAnalysis = async (module: Module) => {
    console.log(`Journey: Starting analysis for module: ${module.title} (ID: ${module.id})`);

    // Special handling for Dimensions of Life module
    if (module.title === 'Dimensions of Life') {
      console.log('Journey: Processing Dimensions of Life analysis');
      try {
        // Get the user's dimension data
        const dimensionsData = await getDimensionsData();
        console.log('Journey: Fetched dimensions data for analysis:', {
          dimensionCount: dimensionsData?.dimensions?.length || 0,
          hasData: !!dimensionsData
        });

        setAnalysisModal({
          isOpen: true,
          module: module,
          moduleType: 'dimensions',
          userData: dimensionsData
        });
      } catch (error) {
        console.error('Journey: Failed to fetch dimensions data:', error);
        // Fallback to generic module data
        setAnalysisModal({
          isOpen: true,
          module: module,
          moduleType: 'modules',
          userData: getModuleUserData(module)
        });
      }
      return;
    }

    // Special handling for Your Wins module
    if (module.title === 'Your Wins') {
      console.log('Journey: Processing Your Wins analysis');
      try {
        // Get the user's wins data
        const winsData = await getWinsData();
        console.log('Journey: Fetched wins data for analysis:', {
          winCount: winsData?.wins?.length || 0,
          hasData: !!winsData
        });

        setAnalysisModal({
          isOpen: true,
          module: module,
          moduleType: 'wins',
          userData: winsData
        });
      } catch (error) {
        console.error('Journey: Failed to fetch wins data:', error);
        // Fallback to generic module data
        setAnalysisModal({
          isOpen: true,
          module: module,
          moduleType: 'modules',
          userData: getModuleUserData(module)
        });
      }
      return;
    }

    // For other modules, use generic module data
    console.log(`Journey: Using generic module data for: ${module.title}`);
    setAnalysisModal({
      isOpen: true,
      module: module,
      moduleType: 'modules',
      userData: getModuleUserData(module)
    });
  };

  const handleDimensionsAnalysis = async (dimensionsData: any) => {
    console.log('Journey: Starting dimensions analysis with data:', dimensionsData);
    
    // Find the actual Dimensions of Life module from database
    let dimensionsModule: Module | null = modules.find(m => m.title === 'Dimensions of Life') || null;
    
    // If not found in current modules, try to fetch it directly
    if (!dimensionsModule) {
      console.log('Journey: Dimensions module not found in current list, fetching directly');
      try {
        dimensionsModule = await ModulesService.getModuleByTitle('Dimensions of Life');
      } catch (error) {
        console.error('Journey: Failed to fetch Dimensions of Life module:', error);
      }
    }
    
    // If still not found, create a fallback (shouldn't happen if database is properly set up)
    if (!dimensionsModule) {
      console.warn('Journey: Creating fallback module for Dimensions of Life');
      dimensionsModule = {
        id: '01000000-0000-0000-0000-000000000002', // Use the expected ID from our migration
        title: 'Dimensions of Life',
        description: 'Life balance and priority assessment',
        category: 'life',
        order_position: 2,
        is_active: true,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString()
      };
    }
    
    console.log(`Journey: Using module for dimensions analysis: ${dimensionsModule.title} (ID: ${dimensionsModule.id})`);
    
    setAnalysisModal({
      isOpen: true,
      module: dimensionsModule,
      moduleType: 'dimensions',
      userData: dimensionsData
    });
    
    // Close the dimensions modal
    setIsDimensionsModalOpen(false);
  };

  const handleYourWinsAnalysis = async (winsData: any) => {
    console.log('Journey: Starting Your Wins analysis with data:', winsData);

    // Find the actual Your Wins module from database
    let winsModule: Module | null = modules.find(m => m.title === 'Your Wins') || null;

    // If not found in current modules, try to fetch it directly
    if (!winsModule) {
      console.log('Journey: Your Wins module not found in current list, fetching directly');
      try {
        winsModule = await ModulesService.getModuleByTitle('Your Wins');
      } catch (error) {
        console.error('Journey: Failed to fetch Your Wins module:', error);
      }
    }

    // If still not found, create a fallback (shouldn't happen if database is properly set up)
    if (!winsModule) {
      console.warn('Journey: Creating fallback module for Your Wins');
      winsModule = {
        id: '01000000-0000-0000-0000-000000000005', // Use the expected ID from our migration
        title: 'Your Wins',
        description: 'Celebrate your achievements and build confidence',
        category: 'self',
        order_position: 5,
        is_active: true,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString()
      };
    }

    console.log(`Journey: Using module for wins analysis: ${winsModule.title} (ID: ${winsModule.id})`);

    setAnalysisModal({
      isOpen: true,
      module: winsModule,
      moduleType: 'wins',
      userData: winsData
    });

    // Close the wins modal
    setIsYourWinsModalOpen(false);
  };

  const closeAnalysisModal = () => {
    setAnalysisModal({
      isOpen: false,
      module: null,
      moduleType: 'modules',
      userData: null
    });
  };

  const getModuleUserData = (module: Module) => {
    // For general modules, return basic module data
    return {
      progress: 0, // Default progress since new modules don't have progress tracking yet
      category: module.category,
      description: module.description,
      responses: [], // This would be populated from user's actual responses
      notes: '' // This would be populated from user's notes
    };
  };

  const getDimensionsData = async () => {
    if (!user) {
      throw new Error('User not authenticated');
    }

    // Fetch user's dimension preferences
    const userDimensions = await DimensionsService.getUserDimensions(user.id);

    // Format the data for analysis
    return {
      dimensions: userDimensions.map((dimension, index) => ({
        id: dimension.id,
        title: dimension.title,
        description: dimension.description,
        text_field_2: dimension.text_field_2 || '',
        order_position: index + 1
      }))
    };
  };

  const getWinsData = async () => {
    if (!user) {
      throw new Error('User not authenticated');
    }

    // Fetch user's wins
    const userWins = await YourWinsService.getUserWins(user.id);

    // Format the data for analysis
    return {
      wins: userWins.filter(w => w.text.trim()).map((win) => ({
        id: win.id,
        text: win.text
      }))
    };
  };

  const createAnalysisHandler = (moduleTitle: string, moduleType: any, closeModal: () => void) => {
    return async (data: any) => {
      const module = modules.find(m => m.title === moduleTitle) || {
        id: '01000000-0000-0000-0000-000000000000',
        title: moduleTitle,
        description: '',
        category: 'self',
        order_position: 0,
        is_active: true,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString()
      };

      setAnalysisModal({
        isOpen: true,
        module,
        moduleType,
        userData: data
      });
      closeModal();
    };
  };

  const handleSelfPerceptionAnalysis = createAnalysisHandler('Self-Perception', 'self-perception', () => setIsSelfPerceptionModalOpen(false));
  const handleLeadershipStyleAnalysis = createAnalysisHandler('Leadership Style', 'leadership', () => setIsLeadershipStyleModalOpen(false));
  const handleValuesStandardsAnalysis = createAnalysisHandler('Values & Standards', 'values', () => setIsValuesStandardsModalOpen(false));
  const handleCircleInfluenceAnalysis = createAnalysisHandler('Circle of Influence', 'influence', () => setIsCircleInfluenceModalOpen(false));
  const handleTenRevealsAnalysis = createAnalysisHandler('Ten Reveals (Mirror Questions)', 'ten-reveals', () => setIsTenRevealsModalOpen(false));
  const handleGoalsAnalysis = createAnalysisHandler('Goals', 'goals', () => setIsGoalsModalOpen(false));
  const handleNoteToSelfAnalysis = createAnalysisHandler('Note to Self', 'notes', () => setIsNoteToSelfModalOpen(false));
  const handleWorryListAnalysis = createAnalysisHandler('Worry List', 'worry', () => setIsWorryListModalOpen(false));
  const handleEnergyAnalysis = createAnalysisHandler('Energy Givers & Takers', 'energy', () => setIsEnergyModalOpen(false));
  const handleCareerDimensionsAnalysis = createAnalysisHandler('Dimensions of Career', 'career', () => setIsCareerDimensionsModalOpen(false));

  return (
    <div className="min-h-screen bg-warm-white">
      {/* Header */}
      <section className="bg-hero-gradient border-b border-sage/30 py-14">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center">
            <h1 className="text-5xl font-serif font-bold text-charcoal mb-6">
              Your Journey
            </h1>
            <p className="text-xl text-soft-taupe max-w-4xl mx-auto leading-relaxed font-light">
              Transformative coaching modules designed to help you discover your authentic self, 
              understand your deepest values, and create lasting, meaningful change in every area of your life.
            </p>
          </div>
        </div>
      </section>

      {/* Filter Bar */}
      <section className="bg-white border-b border-stone-200 py-4">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center space-x-2 mb-4">
            <Filter className="h-5 w-5 text-stone-500" />
            <span className="text-sm font-medium text-stone-700">Filter by category:</span>
          </div>
          <div className="flex flex-wrap gap-2">
            {categories.map((category) => (
              <button
                key={category.key}
                onClick={() => handleFilterChange(category.key)}
                className={`px-4 py-2 rounded-full text-sm font-medium transition-colors duration-200 ${
                  filter === category.key
                    ? 'bg-emerald-500 text-white'
                    : 'bg-stone-100 text-stone-600 hover:bg-stone-200'
                }`}
              >
                {category.label}
              </button>
            ))}
          </div>
        </div>
      </section>


      {/* Modules Grid */}
      <section className="py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          {/* Loading State */}
          {loading && (
            <div className="flex items-center justify-center py-12">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-emerald"></div>
              <span className="ml-3 text-charcoal/70">Loading modules...</span>
            </div>
          )}

          {/* Error State */}
          {error && (
            <div className="text-center py-12">
              <div className="mb-4 p-4 bg-red-50 border border-red-200 rounded-xl max-w-md mx-auto">
                <p className="text-red-700 font-medium mb-2">Error Loading Modules</p>
                <p className="text-red-600 text-sm">{error}</p>
              </div>
              <button
                onClick={loadModules}
                className="px-6 py-3 bg-emerald-gradient text-warm-white rounded-xl shadow-emerald hover:shadow-luxury-lg transition-all duration-300"
              >
                Retry
              </button>
            </div>
          )}

          {/* Modules Grid */}
          {!loading && !error && (
            <>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                {filteredModules.map((module, index) => {
                  const variants = ['default', 'warm', 'sage'];
                  const variant = variants[index % 3] as 'default' | 'warm' | 'sage';
                  
                  // Determine completion status based on module order_position
                  // For now, assume "Dimensions of Life" (order_position: 2) is completed
                  // and the next module in sequence should glow
                  const isCompleted = module.order_position <= 2; // Dimensions of Life and before
                  const isNextIncomplete = module.order_position === 3; // Dimensions of Career is next
                  
                  return (
                    <ModuleCard
                      key={module.id}
                      module={module}
                      onClick={() => handleModuleClick(module)}
                      onAnalysis={() => handleAnalysis(module)}
                      variant={variant}
                      isCompleted={isCompleted}
                      isNextIncomplete={isNextIncomplete}
                    />
                  );
                })}
              </div>
              
              {filteredModules.length === 0 && modules.length > 0 && (
                <div className="text-center py-12">
                  <p className="text-stone-500 text-lg">No modules found for this category.</p>
                </div>
              )}
            </>
          )}
        </div>
      </section>

      {/* Dimensions Modal */}
      <DimensionsModal
        isOpen={isDimensionsModalOpen}
        onClose={() => setIsDimensionsModalOpen(false)}
        onAnalysis={handleDimensionsAnalysis}
      />

      {/* Your Wins Modal */}
      <YourWinsModal
        isOpen={isYourWinsModalOpen}
        onClose={() => setIsYourWinsModalOpen(false)}
        onAnalysis={handleYourWinsAnalysis}
      />

      {/* Self-Perception Modal */}
      <SelfPerceptionModal
        isOpen={isSelfPerceptionModalOpen}
        onClose={() => setIsSelfPerceptionModalOpen(false)}
        onAnalysis={handleSelfPerceptionAnalysis}
      />

      {/* Leadership Style Modal */}
      <LeadershipStyleModal
        isOpen={isLeadershipStyleModalOpen}
        onClose={() => setIsLeadershipStyleModalOpen(false)}
        onAnalysis={handleLeadershipStyleAnalysis}
      />

      {/* Values & Standards Modal */}
      <ValuesStandardsModal
        isOpen={isValuesStandardsModalOpen}
        onClose={() => setIsValuesStandardsModalOpen(false)}
        onAnalysis={handleValuesStandardsAnalysis}
      />

      {/* Circle of Influence Modal */}
      <CircleInfluenceModal
        isOpen={isCircleInfluenceModalOpen}
        onClose={() => setIsCircleInfluenceModalOpen(false)}
        onAnalysis={handleCircleInfluenceAnalysis}
      />

      {/* Ten Reveals Modal */}
      <TenRevealsModal
        isOpen={isTenRevealsModalOpen}
        onClose={() => setIsTenRevealsModalOpen(false)}
        onAnalysis={handleTenRevealsAnalysis}
      />

      {/* Goals Modal */}
      <GoalsModal
        isOpen={isGoalsModalOpen}
        onClose={() => setIsGoalsModalOpen(false)}
        onAnalysis={handleGoalsAnalysis}
      />

      {/* Note to Self Modal */}
      <NoteToSelfModal
        isOpen={isNoteToSelfModalOpen}
        onClose={() => setIsNoteToSelfModalOpen(false)}
        onAnalysis={handleNoteToSelfAnalysis}
      />

      {/* Worry List Modal */}
      <WorryListModal
        isOpen={isWorryListModalOpen}
        onClose={() => setIsWorryListModalOpen(false)}
        onAnalysis={handleWorryListAnalysis}
      />

      {/* Energy Givers & Takers Modal */}
      <EnergyModal
        isOpen={isEnergyModalOpen}
        onClose={() => setIsEnergyModalOpen(false)}
        onAnalysis={handleEnergyAnalysis}
      />

      {/* Dimensions of Career Modal */}
      <CareerDimensionsModal
        isOpen={isCareerDimensionsModalOpen}
        onClose={() => setIsCareerDimensionsModalOpen(false)}
        onAnalysis={handleCareerDimensionsAnalysis}
      />

      {/* Analysis Modal */}
      {analysisModal.module && (
        <AnalysisModal
          isOpen={analysisModal.isOpen}
          onClose={closeAnalysisModal}
          moduleTitle={analysisModal.module.title}
          moduleId={analysisModal.module.id}
          moduleType={analysisModal.moduleType}
          userData={analysisModal.userData}
          userId={user?.id || 'anonymous'}
        />
      )}
    </div>
  );
};

export default Journey;