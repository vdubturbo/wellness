import React, { useState } from 'react';
import { Filter } from 'lucide-react';
import ModuleCard from '../components/ModuleCard';
import DimensionsModal from '../components/DimensionsModal';
import { modules } from '../utils/mockData';
import { Module } from '../types';

const Journey: React.FC = () => {
  const [filter, setFilter] = useState<string>('all');
  const [filteredModules, setFilteredModules] = useState<Module[]>(modules);
  const [isDimensionsModalOpen, setIsDimensionsModalOpen] = useState(false);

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

  return (
    <div className="min-h-screen bg-warm-white">
      {/* Header */}
      <section className="bg-hero-gradient border-b border-sage/30 py-20">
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

      {/* Progress Overview */}
      <section className="py-8 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
            <div className="text-center">
              <div className="text-2xl font-bold text-emerald-500 mb-1">
                {modules.filter(m => m.progress > 0).length}
              </div>
              <div className="text-sm text-stone-600">Modules Started</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-emerald-500 mb-1">
                {modules.filter(m => m.progress === 100).length}
              </div>
              <div className="text-sm text-stone-600">Completed</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-emerald-500 mb-1">
                {Math.round(modules.reduce((acc, m) => acc + m.progress, 0) / modules.length)}%
              </div>
              <div className="text-sm text-stone-600">Overall Progress</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-emerald-500 mb-1">
                {modules.length}
              </div>
              <div className="text-sm text-stone-600">Total Modules</div>
            </div>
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
      />
    </div>
  );
};

export default Journey;