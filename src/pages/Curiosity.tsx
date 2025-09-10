import React, { useState } from 'react';
import { RefreshCw, Filter } from 'lucide-react';
import FeedCard from '../components/FeedCard';
import { feedItems } from '../utils/mockData';
import { FeedItem } from '../types';

const Curiosity: React.FC = () => {
  const [feed, setFeed] = useState<FeedItem[]>(feedItems);
  const [filter, setFilter] = useState<string>('all');

  const handleLike = (itemId: string) => {
    setFeed(prevFeed => 
      prevFeed.map(item => 
        item.id === itemId 
          ? { 
              ...item, 
              isLiked: !item.isLiked,
              likes: item.isLiked ? item.likes - 1 : item.likes + 1
            }
          : item
      )
    );
  };

  const handleComment = (itemId: string) => {
    console.log('Opening comments for:', itemId);
    // In a real app, this would open a comments modal or navigate to comments
  };

  const handleShare = (itemId: string) => {
    console.log('Sharing item:', itemId);
    // In a real app, this would open share options
  };

  const handleRefresh = () => {
    console.log('Refreshing feed...');
    // In a real app, this would fetch new content
  };

  const filterTypes = [
    { key: 'all', label: 'All' },
    { key: 'quote', label: 'Quotes' },
    { key: 'prompt', label: 'Prompts' },
    { key: 'author', label: 'Authors' }
  ];

  const filteredFeed = filter === 'all' 
    ? feed 
    : feed.filter(item => item.type === filter);

  return (
    <div className="min-h-screen bg-stone-50">
      {/* Header */}
      <section className="bg-white border-b border-stone-200 py-12">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <h1 className="text-4xl font-serif font-bold text-charcoal mb-4">
            Curiosity
          </h1>
          <p className="text-lg text-stone-600">
            Daily inspiration, thought-provoking questions, and insights to spark your growth journey. 
            Let curiosity be your compass.
          </p>
        </div>
      </section>

      {/* Controls */}
      <section className="bg-white border-b border-stone-200 py-4">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <div className="flex items-center space-x-2">
                <Filter className="h-5 w-5 text-stone-500" />
                <select
                  value={filter}
                  onChange={(e) => setFilter(e.target.value)}
                  className="text-sm bg-transparent border-none focus:outline-none text-stone-700"
                >
                  {filterTypes.map(type => (
                    <option key={type.key} value={type.key}>
                      {type.label}
                    </option>
                  ))}
                </select>
              </div>
            </div>
            
            <button
              onClick={handleRefresh}
              className="flex items-center space-x-2 px-4 py-2 text-sm font-medium text-emerald-600 hover:text-emerald-700 transition-colors duration-200"
            >
              <RefreshCw className="h-4 w-4" />
              <span>Refresh</span>
            </button>
          </div>
        </div>
      </section>

      {/* Feed */}
      <section className="py-8">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          {filteredFeed.length === 0 ? (
            <div className="text-center py-12">
              <p className="text-stone-500 text-lg">No items found for this filter.</p>
            </div>
          ) : (
            <div className="space-y-6">
              {filteredFeed.map((item) => (
                <FeedCard
                  key={item.id}
                  item={item}
                  onLike={() => handleLike(item.id)}
                  onComment={() => handleComment(item.id)}
                  onShare={() => handleShare(item.id)}
                />
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Load More */}
      <section className="pb-12">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <button className="bg-white text-emerald-600 border border-emerald-600 px-6 py-3 rounded-lg font-medium hover:bg-emerald-50 transition-colors duration-200 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:ring-offset-2">
            Load More Inspiration
          </button>
        </div>
      </section>
    </div>
  );
};

export default Curiosity;