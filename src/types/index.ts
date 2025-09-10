export interface Module {
  id: string;
  title: string;
  description: string;
  progress: number;
  category: 'self' | 'life' | 'career' | 'tools';
}

export interface Tool {
  id: string;
  title: string;
  description: string;
  category: 'stress' | 'decision' | 'flow' | 'wellness';
  icon: string;
}

export interface FeedItem {
  id: string;
  type: 'quote' | 'prompt' | 'author';
  title?: string;
  content: string;
  author?: string;
  image?: string;
  likes: number;
  isLiked: boolean;
}

export interface Resource {
  id: string;
  title: string;
  type: 'book' | 'article' | 'video' | 'nugget';
  author?: string;
  description: string;
  url?: string;
  category: string;
}