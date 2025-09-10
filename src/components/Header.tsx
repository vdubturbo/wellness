import React, { useState, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Menu, X, Sparkles } from 'lucide-react';
import UserMenu from './UserMenu';

const Header: React.FC = () => {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);
  const location = useLocation();

  const navigation = [
    { name: 'Home', href: '/' },
    { name: 'Your Journey', href: '/journey' },
    { name: 'Curiosity', href: '/curiosity' },
    { name: 'Tools', href: '/tools' },
    { name: 'Library', href: '/library' },
  ];

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 20);
    };
    
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const toggleMenu = () => {
    setIsMenuOpen(!isMenuOpen);
  };

  return (
    <header className={`
      sticky top-0 z-50 transition-all duration-300
      ${isScrolled 
        ? 'glass shadow-luxury' 
        : 'bg-warm-white/80 backdrop-blur-sm'
      }
    `}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center py-6">
          {/* Logo */}
          <Link to="/" className="flex items-center space-x-3 group">
            <div className="relative">
              <div className="w-10 h-10 rounded-full bg-emerald-gradient flex items-center justify-center shadow-emerald group-hover:scale-110 transition-transform duration-300">
                <Sparkles className="h-5 w-5 text-warm-white" />
              </div>
              <div className="absolute inset-0 rounded-full bg-emerald animate-ping opacity-20 group-hover:opacity-30"></div>
            </div>
            <div>
              <div className="text-2xl font-serif font-bold text-charcoal group-hover:text-emerald transition-colors duration-300 leading-tight">
                Forty | Forty Living
              </div>
              <div className="text-xs font-script text-soft-taupe opacity-80">
                Clarity that fuels courage
              </div>
            </div>
          </Link>

          {/* Desktop Navigation */}
          <div className="hidden md:flex items-center space-x-8">
            <nav className="flex items-center space-x-12">
              {navigation.map((item, index) => (
                <Link
                  key={item.name}
                  to={item.href}
                  className={`
                    relative text-base font-medium transition-all duration-300 group
                    tracking-wide hover:-translate-y-0.5
                    ${location.pathname === item.href
                      ? 'text-emerald' 
                      : 'text-charcoal hover:text-emerald'
                    }
                  `}
                  style={{ animationDelay: `${index * 100}ms` }}
                >
                  {item.name}
                  {/* Elegant underline */}
                  <div className={`
                    absolute -bottom-2 left-0 right-0 h-0.5 rounded-full transition-all duration-300
                    ${location.pathname === item.href
                      ? 'bg-emerald scale-x-100' 
                      : 'bg-gold-accent scale-x-0 group-hover:scale-x-100'
                    }
                  `}></div>
                  
                  {/* Subtle hover glow */}
                  <div className="absolute inset-0 rounded-lg bg-emerald/5 scale-0 group-hover:scale-100 transition-transform duration-300 -z-10"></div>
                </Link>
              ))}
            </nav>

            {/* User Menu */}
            <UserMenu />
          </div>

          {/* Mobile menu button */}
          <button
            onClick={toggleMenu}
            className="md:hidden relative p-3 rounded-2xl text-charcoal hover:bg-sage/30 focus:outline-none focus:ring-2 focus:ring-emerald/20 transition-all duration-300"
          >
            <div className="relative">
              {isMenuOpen ? (
                <X className="h-6 w-6 transition-transform duration-300 rotate-90" />
              ) : (
                <Menu className="h-6 w-6 transition-transform duration-300" />
              )}
            </div>
          </button>
        </div>

        {/* Mobile Navigation */}
        <div className={`
          md:hidden transition-all duration-300 overflow-hidden
          ${isMenuOpen ? 'max-h-96 opacity-100 pb-6' : 'max-h-0 opacity-0'}
        `}>
          <div className="pt-4 border-t border-sage/30">
            <nav className="flex flex-col space-y-4">
              {navigation.map((item, index) => (
                <Link
                  key={item.name}
                  to={item.href}
                  onClick={() => setIsMenuOpen(false)}
                  className={`
                    relative text-lg font-medium transition-all duration-300 
                    py-3 px-4 rounded-2xl group
                    ${location.pathname === item.href
                      ? 'text-emerald bg-sage/20' 
                      : 'text-charcoal hover:text-emerald hover:bg-sage/10'
                    }
                  `}
                  style={{ 
                    animationDelay: `${index * 50}ms`,
                    animation: isMenuOpen ? 'slideUp 0.6s ease-out forwards' : 'none'
                  }}
                >
                  <div className="flex items-center justify-between">
                    <span>{item.name}</span>
                    {location.pathname === item.href && (
                      <div className="w-2 h-2 rounded-full bg-emerald animate-pulse"></div>
                    )}
                  </div>
                </Link>
              ))}
            </nav>
          </div>
        </div>
      </div>
    </header>
  );
};

export default Header;