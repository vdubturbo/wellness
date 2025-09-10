import React, { useState } from 'react';
import { Search, Filter, Book, FileText, Video, Lightbulb, ExternalLink } from 'lucide-react';
import { resources } from '../utils/mockData';
import { Resource } from '../types';

const Library: React.FC = () => {
  const [searchTerm, setSearchTerm] = useState('');
  const [typeFilter, setTypeFilter] = useState<string>('all');
  const [categoryFilter, setCategoryFilter] = useState<string>('all');
  const [filteredResources, setFilteredResources] = useState<Resource[]>(resources);

  const typeFilters = [
    { key: 'all', label: 'All Types' },
    { key: 'book', label: 'Books' },
    { key: 'article', label: 'Articles' },
    { key: 'video', label: 'Videos' },
    { key: 'nugget', label: 'Nuggets' }
  ];

  const categories = Array.from(new Set(resources.map(r => r.category))).map(cat => ({
    key: cat.toLowerCase().replace(' ', '-'),
    label: cat
  }));
  categories.unshift({ key: 'all', label: 'All Categories' });

  const handleSearch = (term: string) => {
    setSearchTerm(term);
    filterResources(term, typeFilter, categoryFilter);
  };

  const handleTypeFilter = (type: string) => {
    setTypeFilter(type);
    filterResources(searchTerm, type, categoryFilter);
  };

  const handleCategoryFilter = (category: string) => {
    setCategoryFilter(category);
    filterResources(searchTerm, typeFilter, category);
  };

  const filterResources = (search: string, type: string, category: string) => {
    let filtered = resources;

    if (type !== 'all') {
      filtered = filtered.filter(resource => resource.type === type);
    }

    if (category !== 'all') {
      const categoryLabel = categories.find(c => c.key === category)?.label;
      filtered = filtered.filter(resource => resource.category === categoryLabel);
    }

    if (search) {
      filtered = filtered.filter(resource => 
        resource.title.toLowerCase().includes(search.toLowerCase()) ||
        resource.description.toLowerCase().includes(search.toLowerCase()) ||
        resource.author?.toLowerCase().includes(search.toLowerCase())
      );
    }

    setFilteredResources(filtered);
  };

  const getTypeIcon = (type: string) => {
    switch (type) {
      case 'book':
        return <Book className="h-5 w-5" />;
      case 'article':
        return <FileText className="h-5 w-5" />;
      case 'video':
        return <Video className="h-5 w-5" />;
      case 'nugget':
        return <Lightbulb className="h-5 w-5" />;
      default:
        return <FileText className="h-5 w-5" />;
    }
  };

  const getTypeColor = (type: string) => {
    switch (type) {
      case 'book':
        return 'text-blue-600 bg-blue-100';
      case 'article':
        return 'text-green-600 bg-green-100';
      case 'video':
        return 'text-purple-600 bg-purple-100';
      case 'nugget':
        return 'text-yellow-600 bg-yellow-100';
      default:
        return 'text-stone-600 bg-stone-100';
    }
  };

  return (
    <div className="min-h-screen bg-stone-50">
      {/* Header */}
      <section className="bg-white border-b border-stone-200 py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h1 className="text-4xl font-serif font-bold text-charcoal mb-4">
            Library
          </h1>
          <p className="text-lg text-stone-600 max-w-3xl">
            Curated collection of books, articles, videos, and insights from leading experts 
            in leadership, personal development, and human potential.
          </p>
        </div>
      </section>

      {/* Search and Filters */}
      <section className="bg-white border-b border-stone-200 py-6">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="space-y-4">
            {/* Search */}
            <div className="relative max-w-md">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-stone-400" />
              <input
                type="text"
                placeholder="Search library..."
                value={searchTerm}
                onChange={(e) => handleSearch(e.target.value)}
                className="pl-10 pr-4 py-2 w-full border border-stone-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none"
              />
            </div>

            {/* Filters */}
            <div className="flex flex-col md:flex-row md:items-center space-y-4 md:space-y-0 md:space-x-8">
              {/* Type Filter */}
              <div className="flex items-center space-x-2">
                <Filter className="h-5 w-5 text-stone-500" />
                <span className="text-sm font-medium text-stone-700">Type:</span>
                <div className="flex flex-wrap gap-2">
                  {typeFilters.map((type) => (
                    <button
                      key={type.key}
                      onClick={() => handleTypeFilter(type.key)}
                      className={`px-3 py-1 rounded-full text-sm font-medium transition-colors duration-200 ${
                        typeFilter === type.key
                          ? 'bg-emerald-500 text-white'
                          : 'bg-stone-100 text-stone-600 hover:bg-stone-200'
                      }`}
                    >
                      {type.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Category Filter */}
              <div className="flex items-center space-x-2">
                <span className="text-sm font-medium text-stone-700">Category:</span>
                <div className="flex flex-wrap gap-2">
                  {categories.map((category) => (
                    <button
                      key={category.key}
                      onClick={() => handleCategoryFilter(category.key)}
                      className={`px-3 py-1 rounded-full text-sm font-medium transition-colors duration-200 ${
                        categoryFilter === category.key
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
        </div>
      </section>

      {/* Resources Grid */}
      <section className="py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          {filteredResources.length === 0 ? (
            <div className="text-center py-12">
              <p className="text-stone-500 text-lg mb-4">
                No resources found matching your criteria.
              </p>
              <button
                onClick={() => {
                  setSearchTerm('');
                  setTypeFilter('all');
                  setCategoryFilter('all');
                  setFilteredResources(resources);
                }}
                className="text-emerald-600 hover:text-emerald-700 font-medium"
              >
                Clear all filters
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredResources.map((resource) => (
                <div
                  key={resource.id}
                  className="bg-white rounded-lg p-6 shadow-sm hover:shadow-md transition-shadow duration-200 border border-stone-200"
                >
                  <div className="flex items-start justify-between mb-4">
                    <div className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${getTypeColor(resource.type)}`}>
                      {getTypeIcon(resource.type)}
                      <span className="ml-1 capitalize">{resource.type}</span>
                    </div>
                    {resource.url && (
                      <ExternalLink className="h-4 w-4 text-stone-400" />
                    )}
                  </div>

                  <h3 className="text-lg font-semibold text-charcoal mb-2 line-clamp-2">
                    {resource.title}
                  </h3>

                  {resource.author && (
                    <p className="text-sm text-emerald-600 mb-2 font-medium">
                      by {resource.author}
                    </p>
                  )}

                  <p className="text-sm text-stone-600 mb-4 line-clamp-3">
                    {resource.description}
                  </p>

                  <div className="flex items-center justify-between">
                    <span className="text-xs text-stone-500 bg-stone-100 px-2 py-1 rounded">
                      {resource.category}
                    </span>
                    {resource.url && (
                      <button className="text-sm text-emerald-600 hover:text-emerald-700 font-medium">
                        Access Resource
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Featured Collection */}
      <section className="py-16 bg-white">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-3xl font-serif font-bold text-charcoal mb-6">
            Featured Collection
          </h2>
          <div className="bg-gradient-to-br from-emerald-50 to-stone-50 rounded-lg p-8">
            <h3 className="text-xl font-semibold text-charcoal mb-4">
              Leadership Essentials
            </h3>
            <p className="text-stone-600 mb-6 leading-relaxed">
              A carefully curated selection of books, articles, and resources that form the foundation 
              of authentic leadership. Start here to build your leadership philosophy and skills.
            </p>
            <button className="bg-emerald-500 text-white px-6 py-3 rounded-lg font-semibold hover:bg-emerald-600 transition-colors duration-200">
              Explore Collection
            </button>
          </div>
        </div>
      </section>
    </div>
  );
};

export default Library;