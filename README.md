# Forty | Forty Living - Coaching App

A modern React coaching application designed to help users discover their authentic self through science-backed coaching tools and personalized insights.

## Features

### 🏠 Home Page
- Hero section with "YOUR JOURNEY" branding
- Quick access tiles for core features:
  - **Curiosity**: Daily inspiration and thought-provoking content
  - **Tools**: Science-backed utilities for stress management and performance
  - **Library**: Curated resources for continuous learning
- Secondary anchor tiles for key coaching modules

### 🗺️ Your Journey
- 13 comprehensive coaching modules including:
  - Self-Perception
  - Dimensions of Life & Career
  - Values & Standards
  - Leadership Style
  - Energy Management
  - Goal Setting
- Progress tracking for each module
- Categorized filtering system
- Overall progress dashboard

### 💡 Curiosity Feed
- Instagram-style scrollable feed
- Content types: Inspirational quotes, prompts, author spotlights
- Interactive features: Like, comment, share
- Content filtering by type

### 🛠️ Tools Hub
- Science-backed tools for:
  - **Stress Management**: 5-4-3-2-1 Grounding, Box Breathing, Gratitude Blitz
  - **Decision Making**: Somatic decision techniques
  - **Peak Performance**: Flow state optimization
  - **Wellness**: Thriving vs Surviving assessment, Dopamine Menu
- Search and category filtering
- Tool spotlight section

### 📚 Library
- Curated collection of resources:
  - Books by leadership experts
  - Articles from trusted sources
  - Videos and educational content
  - Wisdom nuggets
- Multi-layered filtering (type and category)
- Featured collections

## Design System

### Color Palette
- **Primary**: Light stone/sand (#F5F1EB, #EDE7DF)
- **Secondary**: Muted beige (#D4C5B0)
- **Accent**: Emerald green (#10B981)
- **Text**: Charcoal (#374151)
- **Background**: Warm white (#FEFDFB)

### Typography
- Serif fonts for headings (quiet luxury aesthetic)
- Clean sans-serif for body text
- Font weights: 300, 400, 600, 700

### Visual Style
- Quiet luxury aesthetic with ample negative space
- Rounded tiles and cards with subtle shadows
- Natural, organic feel
- Minimal line icons from Lucide React

## Technology Stack

- **Frontend**: React 18 with TypeScript
- **Styling**: Tailwind CSS v3
- **Routing**: React Router v6
- **Icons**: Lucide React
- **Build Tool**: Create React App

## Getting Started

### Prerequisites
- Node.js (v16 or higher)
- npm or yarn

### Installation

1. Navigate to the project directory:
```bash
cd forty-forty-living
```

2. Install dependencies:
```bash
npm install
```

3. Start the development server:
```bash
npm start
```

4. Open [http://localhost:3000](http://localhost:3000) to view it in the browser.

### Available Scripts

- `npm start` - Runs the app in development mode
- `npm test` - Launches the test runner
- `npm run build` - Builds the app for production
- `npm run eject` - Ejects from Create React App (one-way operation)

## Project Structure

```
src/
├── components/          # Reusable UI components
│   ├── Header.tsx      # Navigation header
│   ├── ModuleCard.tsx  # Coaching module cards
│   ├── FeedCard.tsx    # Curiosity feed items
│   ├── ToolCard.tsx    # Tool hub cards
│   └── QuickAccessTile.tsx # Home page tiles
├── pages/              # Main application pages
│   ├── Home.tsx        # Landing page
│   ├── Journey.tsx     # Coaching modules
│   ├── Curiosity.tsx   # Inspiration feed
│   ├── Tools.tsx       # Tools hub
│   └── Library.tsx     # Resource library
├── types/              # TypeScript type definitions
├── utils/              # Utility functions and mock data
└── App.tsx             # Main application component
```

## Responsive Design

- Mobile-first approach
- Responsive grid layouts
- Hamburger menu for mobile navigation
- Touch-friendly interactive elements
- Optimized typography scaling

## Accessibility Features

- Semantic HTML structure
- Proper heading hierarchy
- Focus indicators for keyboard navigation
- Alt text for images
- Color contrast compliance
- Screen reader friendly

## Future Enhancements

- User authentication and profiles
- Real-time progress synchronization
- Advanced filtering and search
- Social features and community
- Mobile app development
- Integration with wellness APIs
