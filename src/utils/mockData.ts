import { Module, Tool, FeedItem, Resource } from '../types';

export const modules: Module[] = [
  {
    id: '1',
    title: 'Self-Perception',
    description: 'Explore how you see yourself and understand your inner dialogue. Discover patterns in your self-talk and build awareness.',
    progress: 45,
    category: 'self'
  },
  {
    id: '2',
    title: 'Dimensions of Life',
    description: 'Examine the various aspects of your life - relationships, health, spirituality, and personal growth.',
    progress: 20,
    category: 'life'
  },
  {
    id: '3',
    title: 'Dimensions of Career',
    description: 'Deep dive into your professional identity, values, and aspirations. Align your career with your purpose.',
    progress: 60,
    category: 'career'
  },
  {
    id: '4',
    title: 'Ten Reveals (Mirror Questions)',
    description: 'Powerful questions that reveal your authentic self. Uncover hidden beliefs and motivations.',
    progress: 0,
    category: 'self'
  },
  {
    id: '5',
    title: 'Your Wins',
    description: 'Celebrate your achievements and build confidence. Learn to recognize and appreciate your successes.',
    progress: 80,
    category: 'self'
  },
  {
    id: '6',
    title: 'Energy Givers & Takers',
    description: 'Identify what energizes you and what drains you. Create strategies for optimal energy management.',
    progress: 30,
    category: 'life'
  },
  {
    id: '7',
    title: 'Values & Standards',
    description: 'Define your core values and establish personal standards that align with your authentic self.',
    progress: 55,
    category: 'self'
  },
  {
    id: '8',
    title: 'Circle of Influence',
    description: 'Understand what you can and cannot control. Focus your energy on areas where you have influence.',
    progress: 15,
    category: 'life'
  },
  {
    id: '9',
    title: 'Worry List',
    description: 'Transform worry into action. Learn techniques to manage anxiety and channel concerns productively.',
    progress: 70,
    category: 'tools'
  },
  {
    id: '10',
    title: 'Note to Self',
    description: 'Write compassionate messages to yourself. Practice self-kindness and positive self-talk.',
    progress: 25,
    category: 'self'
  },
  {
    id: '11',
    title: 'Leadership Style',
    description: 'Discover your unique leadership approach. Understand how you influence and inspire others.',
    progress: 40,
    category: 'career'
  },
  {
    id: '12',
    title: 'Goals',
    description: 'Set meaningful goals that align with your values. Create actionable plans for achievement.',
    progress: 90,
    category: 'life'
  },
  {
    id: '13',
    title: 'Life Overview',
    description: 'Take a bird\'s eye view of your life. Integrate insights from all modules into a coherent vision.',
    progress: 10,
    category: 'life'
  }
];

export const tools: Tool[] = [
  {
    id: '1',
    title: 'Thriving vs Surviving',
    description: 'Assess whether you\'re in survival mode or thriving. Identify areas for growth and fulfillment.',
    category: 'wellness',
    icon: 'growth'
  },
  {
    id: '2',
    title: 'Dopamine Menu',
    description: 'Create a personalized menu of healthy dopamine sources to maintain motivation and joy.',
    category: 'wellness',
    icon: 'menu'
  },
  {
    id: '3',
    title: '5-4-3-2-1 Grounding',
    description: 'Use your senses to ground yourself in the present moment and reduce anxiety.',
    category: 'stress',
    icon: 'anchor'
  },
  {
    id: '4',
    title: 'Box Breathing',
    description: 'Practice rhythmic breathing to calm your nervous system and increase focus.',
    category: 'stress',
    icon: 'breath'
  },
  {
    id: '5',
    title: 'Gratitude Blitz',
    description: 'Quick gratitude practices to shift your mindset and boost positive emotions.',
    category: 'wellness',
    icon: 'heart'
  },
  {
    id: '6',
    title: 'Somatic Decisions',
    description: 'Use body wisdom to make better decisions. Listen to your gut feelings and intuition.',
    category: 'decision',
    icon: 'compass'
  },
  {
    id: '7',
    title: 'Flow State',
    description: 'Enter deep focus and peak performance states. Optimize your environment for flow.',
    category: 'flow',
    icon: 'wave'
  }
];

export const feedItems: FeedItem[] = [
  {
    id: '1',
    type: 'quote',
    content: 'The curious paradox is that when I accept myself just as I am, then I can change.',
    author: 'Carl Rogers',
    likes: 24,
    isLiked: false
  },
  {
    id: '2',
    type: 'prompt',
    title: 'Daily Reflection',
    content: 'What would you attempt if you knew you could not fail? Write down three things that come to mind and explore what\'s holding you back.',
    likes: 18,
    isLiked: true
  },
  {
    id: '3',
    type: 'author',
    title: 'Spotlight: Brené Brown',
    content: 'Researcher and storyteller who has spent the past two decades studying courage, vulnerability, shame, and empathy. Her work has transformed how we think about leadership and human connection.',
    likes: 32,
    isLiked: false
  },
  {
    id: '4',
    type: 'quote',
    content: 'Your task is not to seek for love, but merely to seek and find all the barriers within yourself that you have built against it.',
    author: 'Rumi',
    likes: 45,
    isLiked: true
  },
  {
    id: '5',
    type: 'prompt',
    title: 'Energy Audit',
    content: 'Take inventory of your day. What activities gave you energy? What drained you? How can you design tomorrow to maximize your energy givers?',
    likes: 15,
    isLiked: false
  }
];

export const resources: Resource[] = [
  {
    id: '1',
    title: 'Daring Greatly',
    type: 'book',
    author: 'Brené Brown',
    description: 'A powerful exploration of vulnerability as the birthplace of innovation, creativity and change.',
    category: 'Leadership',
    url: '#'
  },
  {
    id: '2',
    title: 'The 7 Habits of Highly Effective People',
    type: 'book',
    author: 'Stephen R. Covey',
    description: 'Timeless principles for personal and professional effectiveness.',
    category: 'Leadership',
    url: '#'
  },
  {
    id: '3',
    title: 'How to Build Resilience',
    type: 'article',
    author: 'Harvard Business Review',
    description: 'Research-backed strategies for developing mental toughness and bouncing back from setbacks.',
    category: 'Resilience',
    url: '#'
  },
  {
    id: '4',
    title: 'The Power of Vulnerability',
    type: 'video',
    author: 'Brené Brown',
    description: 'TED Talk exploring how vulnerability is the core of shame and fear, but also the birthplace of joy and creativity.',
    category: 'Personal Growth',
    url: '#'
  },
  {
    id: '5',
    title: 'Growth Mindset vs Fixed Mindset',
    type: 'nugget',
    description: 'People with growth mindset believe abilities can be developed through dedication and hard work.',
    category: 'Mindset',
    url: '#'
  },
  {
    id: '6',
    title: 'Atomic Habits',
    type: 'book',
    author: 'James Clear',
    description: 'An easy & proven way to build good habits & break bad ones.',
    category: 'Personal Development',
    url: '#'
  }
];