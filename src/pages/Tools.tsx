import React, { useState } from 'react';
import { Search, Filter } from 'lucide-react';
import ToolCard from '../components/ToolCard';
import { tools } from '../utils/mockData';
import { Tool } from '../types';

const Tools: React.FC = () => {
  const [searchTerm, setSearchTerm] = useState('');
  const [filter, setFilter] = useState<string>('all');
  const [filteredTools, setFilteredTools] = useState<Tool[]>(tools);

  const categories = [
    { key: 'all', label: 'All Tools' },
    { key: 'stress', label: 'Stress Management' },
    { key: 'decision', label: 'Decision Making' },
    { key: 'flow', label: 'Flow State' },
    { key: 'wellness', label: 'Wellness' }
  ];

  const handleSearch = (term: string) => {
    setSearchTerm(term);
    filterTools(term, filter);
  };

  const handleFilterChange = (categoryKey: string) => {
    setFilter(categoryKey);
    filterTools(searchTerm, categoryKey);
  };

  const filterTools = (search: string, category: string) => {
    let filtered = tools;

    if (category !== 'all') {
      filtered = filtered.filter(tool => tool.category === category);
    }

    if (search) {
      filtered = filtered.filter(tool => 
        tool.title.toLowerCase().includes(search.toLowerCase()) ||
        tool.description.toLowerCase().includes(search.toLowerCase())
      );
    }

    setFilteredTools(filtered);
  };

  const handleToolClick = (tool: Tool) => {
    console.log('Opening tool:', tool.title);
    // In a real app, this would navigate to the tool interface
  };

  return (
    <div className="min-h-screen bg-stone-50">
      {/* Header */}
      <section className="bg-white border-b border-stone-200 py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h1 className="text-4xl font-serif font-bold text-charcoal mb-4">
            Tools Hub
          </h1>
          <p className="text-lg text-stone-600 max-w-3xl">
            Science-backed tools and techniques for stress management, better decision-making, 
            and peak performance. Transform knowledge into action.
          </p>
        </div>
      </section>

      {/* Search and Filter */}
      <section className="bg-white border-b border-stone-200 py-6">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between space-y-4 md:space-y-0">
            {/* Search */}
            <div className="relative max-w-md">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-stone-400" />
              <input
                type="text"
                placeholder="Search tools..."
                value={searchTerm}
                onChange={(e) => handleSearch(e.target.value)}
                className="pl-10 pr-4 py-2 w-full border border-stone-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none"
              />
            </div>

            {/* Filter */}
            <div className="flex items-center space-x-2">
              <Filter className="h-5 w-5 text-stone-500" />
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
          </div>
        </div>
      </section>

      {/* Tools Grid */}
      <section className="py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          {filteredTools.length === 0 ? (
            <div className="text-center py-12">
              <p className="text-stone-500 text-lg mb-4">
                No tools found matching your search criteria.
              </p>
              <button
                onClick={() => {
                  setSearchTerm('');
                  setFilter('all');
                  setFilteredTools(tools);
                }}
                className="text-emerald-600 hover:text-emerald-700 font-medium"
              >
                Clear filters
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredTools.map((tool) => (
                <ToolCard
                  key={tool.id}
                  tool={tool}
                  onClick={() => handleToolClick(tool)}
                />
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Featured Tool Spotlight */}
      <section className="py-16 bg-white">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-3xl font-serif font-bold text-charcoal mb-6">
            Tool Spotlight
          </h2>
          <div className="bg-gradient-to-br from-emerald-50 to-stone-50 rounded-lg p-8">
            <h3 className="text-xl font-semibold text-charcoal mb-4">
              5-4-3-2-1 Grounding Technique
            </h3>
            <p className="text-stone-600 mb-6 leading-relaxed">
              When anxiety strikes, this sensory grounding technique helps bring you back to the present moment. 
              Identify 5 things you can see, 4 things you can touch, 3 things you can hear, 
              2 things you can smell, and 1 thing you can taste.
            </p>
            <button
              onClick={() => handleToolClick(tools.find(t => t.title.includes('5-4-3-2-1'))!)}
              className="bg-emerald-500 text-white px-6 py-3 rounded-lg font-semibold hover:bg-emerald-600 transition-colors duration-200"
            >
              Try It Now
            </button>
          </div>
        </div>
      </section>
    </div>
  );
};

export default Tools;