import React, { useState } from 'react';
import { Filter } from 'lucide-react';
import ModuleCard from '../components/ModuleCard';
import DimensionsModal from '../components/DimensionsModal';
import AnalysisModal from '../components/AnalysisModal';
import { modules } from '../utils/mockData';
import { Module } from '../types';
import { useAuth } from '../contexts/AuthContext';

const Journey: React.FC = () => {
  const { user } = useAuth();
  const [filter, setFilter] = useState<string>('all');
  const [filteredModules, setFilteredModules] = useState<Module[]>(modules);
  const [isDimensionsModalOpen, setIsDimensionsModalOpen] = useState(false);
  const [analysisModal, setAnalysisModal] = useState<{
    isOpen: boolean;
    module: Module | null;
    moduleType: 'dimensions' | 'modules';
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

  const handleFilterChange = (categoryKey: string) => {
    setFilter(categoryKey);
    if (categoryKey === 'all') {
      setFilteredModules(modules);
    } else {
      setFilteredModules(modules.filter(module => module.category === categoryKey));
    }
  };

  const handleModuleClick = (module: Module) => {
    // Check if it's the "Dimensions of Life" module
    if (module.title === 'Dimensions of Life') {
      setIsDimensionsModalOpen(true);
      return;
    }
    
    console.log('Opening module:', module.title);
    // In a real app, this would navigate to the module details
  };

  const handleAnalysis = (module: Module) => {
    console.log('Starting analysis for:', module.title);
    setAnalysisModal({
      isOpen: true,
      module: module,
      moduleType: 'modules',
      userData: getModuleUserData(module)
    });
  };

  const handleDimensionsAnalysis = (dimensionsData: any) => {
    console.log('Starting dimensions analysis with data:', dimensionsData);
    // Create a mock module for dimensions analysis
    const dimensionsModule: Module = {
      id: 'dimensions-of-life',
      title: 'Dimensions of Life',
      description: 'Life balance and priority assessment',
      category: 'self',
      progress: 100
    };
    
    setAnalysisModal({
      isOpen: true,
      module: dimensionsModule,
      moduleType: 'dimensions',
      userData: dimensionsData
    });
    
    // Close the dimensions modal
    setIsDimensionsModalOpen(false);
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
      progress: module.progress,
      category: module.category,
      description: module.description,
      responses: [], // This would be populated from user's actual responses
      notes: '' // This would be populated from user's notes
    };
  };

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
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {filteredModules.map((module, index) => {
              const variants = ['default', 'warm', 'sage'];
              const variant = variants[index % 3] as 'default' | 'warm' | 'sage';
              
              return (
                <ModuleCard
                  key={module.id}
                  module={module}
                  onClick={() => handleModuleClick(module)}
                  onAnalysis={() => handleAnalysis(module)}
                  variant={variant}
                />
              );
            })}
          </div>
          
          {filteredModules.length === 0 && (
            <div className="text-center py-12">
              <p className="text-stone-500 text-lg">No modules found for this category.</p>
            </div>
          )}
        </div>
      </section>

      {/* Dimensions Modal */}
      <DimensionsModal
        isOpen={isDimensionsModalOpen}
        onClose={() => setIsDimensionsModalOpen(false)}
        onAnalysis={handleDimensionsAnalysis}
      />

      {/* Analysis Modal */}
      {analysisModal.module && (
        <AnalysisModal
          isOpen={analysisModal.isOpen}
          onClose={closeAnalysisModal}
          moduleTitle={analysisModal.module.title}
          moduleType={analysisModal.moduleType}
          userData={analysisModal.userData}
          userId={user?.id || 'anonymous'}
        />
      )}
    </div>
  );
};

export default Journey;