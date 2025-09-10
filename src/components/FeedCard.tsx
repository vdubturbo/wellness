import React from 'react';
import { Heart, MessageCircle, Share } from 'lucide-react';
import { FeedItem } from '../types';

interface FeedCardProps {
  item: FeedItem;
  onLike?: () => void;
  onComment?: () => void;
  onShare?: () => void;
}

const FeedCard: React.FC<FeedCardProps> = ({ item, onLike, onComment, onShare }) => {
  return (
    <div className="bg-white rounded-lg p-6 shadow-sm border border-stone-200 mb-6">
      {item.image && (
        <div className="mb-4 rounded-lg overflow-hidden">
          <img
            src={item.image}
            alt=""
            className="w-full h-48 object-cover"
          />
        </div>
      )}
      
      {item.title && (
        <h3 className="text-lg font-semibold text-charcoal mb-2">
          {item.title}
        </h3>
      )}
      
      <div className="mb-4">
        {item.type === 'quote' ? (
          <blockquote className="text-base text-charcoal italic font-serif leading-relaxed">
            "{item.content}"
          </blockquote>
        ) : (
          <p className="text-base text-charcoal leading-relaxed">
            {item.content}
          </p>
        )}
        
        {item.author && (
          <p className="text-sm text-stone-500 mt-2">
            — {item.author}
          </p>
        )}
      </div>
      
      <div className="flex items-center justify-between pt-4 border-t border-stone-100">
        <div className="flex items-center space-x-6">
          <button
            onClick={onLike}
            className={`flex items-center space-x-1 text-sm transition-colors duration-200 ${
              item.isLiked
                ? 'text-red-500 hover:text-red-600'
                : 'text-stone-500 hover:text-red-500'
            }`}
          >
            <Heart className={`h-4 w-4 ${item.isLiked ? 'fill-current' : ''}`} />
            <span>{item.likes}</span>
          </button>
          
          <button
            onClick={onComment}
            className="flex items-center space-x-1 text-sm text-stone-500 hover:text-emerald-500 transition-colors duration-200"
          >
            <MessageCircle className="h-4 w-4" />
            <span>Comment</span>
          </button>
        </div>
        
        <button
          onClick={onShare}
          className="text-sm text-stone-500 hover:text-emerald-500 transition-colors duration-200"
        >
          <Share className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
};

export default FeedCard;