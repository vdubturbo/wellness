import React from 'react';
import { ChevronRight } from 'lucide-react';
import { Tool } from '../types';

interface ToolCardProps {
  tool: Tool;
  onClick?: () => void;
}

const ToolCard: React.FC<ToolCardProps> = ({ tool, onClick }) => {
  const getIconComponent = (iconName: string) => {
    // This is a placeholder - in a real app you'd import and map icons
    return <div className="h-8 w-8 bg-emerald-500 rounded-lg flex items-center justify-center text-white font-bold">{iconName.charAt(0).toUpperCase()}</div>;
  };

  return (
    <div
      onClick={onClick}
      className="bg-white rounded-lg p-6 shadow-sm hover:shadow-md transition-shadow duration-200 cursor-pointer group border border-stone-200"
    >
      <div className="flex items-start justify-between mb-4">
        <div className="flex items-center space-x-3">
          {getIconComponent(tool.icon)}
          <h3 className="text-lg font-semibold text-charcoal group-hover:text-emerald-500 transition-colors duration-200">
            {tool.title}
          </h3>
        </div>
        <ChevronRight className="h-5 w-5 text-stone-300 group-hover:text-emerald-500 transition-colors duration-200" />
      </div>
      
      <p className="text-sm text-stone-600">
        {tool.description}
      </p>
    </div>
  );
};

export default ToolCard;