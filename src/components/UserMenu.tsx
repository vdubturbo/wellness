import React, { useState, useRef, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { User, Settings, LogOut, ChevronDown, Shield } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import AuthModal from './AuthModal';
import { LuxuryCardBackground } from './DecorativeElements';

const UserMenu: React.FC = () => {
  const navigate = useNavigate();
  const { user, profile, signOut, loading } = useAuth();
  const [isOpen, setIsOpen] = useState(false);
  const [showAuthModal, setShowAuthModal] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  // Close menu when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Close auth modal when user signs in successfully
  useEffect(() => {
    if (user && showAuthModal) {
      console.log('User signed in, closing auth modal');
      setShowAuthModal(false);
    }
  }, [user, showAuthModal]);

  // Force close modal after 10 seconds if no user
  useEffect(() => {
    if (showAuthModal && !user) {
      const timeout = setTimeout(() => {
        console.log('Force closing auth modal - no user after 10 seconds');
        setShowAuthModal(false);
      }, 10000);
      
      return () => clearTimeout(timeout);
    }
  }, [showAuthModal, user]);

  // Reset modal state on component mount
  useEffect(() => {
    console.log('UserMenu mounted, resetting showAuthModal to false');
    setShowAuthModal(false);
  }, []);

  const handleSignOut = async () => {
    try {
      await signOut();
      setIsOpen(false);
      navigate('/');
    } catch (error) {
      console.error('Error signing out:', error);
      setIsOpen(false);
      navigate('/');
    }
  };

  const handleProfileClick = () => {
    navigate('/profile');
    setIsOpen(false);
  };

  const handleAdminClick = () => {
    navigate('/admin');
    setIsOpen(false);
  };

  // Get user's initials for avatar fallback
  const getInitials = (name?: string) => {
    if (!name || name.trim() === '') {
      const fallbackName = user?.user_metadata?.full_name || user?.user_metadata?.name;
      if (fallbackName) {
        return fallbackName
          .split(' ')
          .map((part: string) => part.charAt(0))
          .join('')
          .toUpperCase()
          .slice(0, 2);
      }
      return user?.email?.charAt(0).toUpperCase() || 'U';
    }
    return name
      .split(' ')
      .map((part: string) => part.charAt(0))
      .join('')
      .toUpperCase()
      .slice(0, 2);
  };

  // Get display name with fallbacks
  const getDisplayName = () => {
    return profile?.full_name || user?.user_metadata?.full_name || user?.user_metadata?.name || 'User';
  };

  if (loading) {
    console.log('UserMenu: Loading state is true, showing loading indicator');
    return (
      <div className="w-8 h-8 rounded-full bg-sage animate-pulse"></div>
    );
  }

  if (!user) {
    console.log('UserMenu: No user, showAuthModal:', showAuthModal);
    return (
      <>
        <button
          onClick={() => {
            console.log('Sign in button clicked, setting showAuthModal to true');
            setShowAuthModal(true);
          }}
          className="flex items-center space-x-2 px-4 py-2 text-charcoal hover:text-emerald transition-colors duration-200"
        >
          <User className="h-5 w-5" />
          <span className="font-medium">Sign In</span>
        </button>

        <AuthModal
          key={showAuthModal ? 'open' : 'closed'}
          isOpen={showAuthModal}
          onClose={() => {
            console.log('AuthModal onClose called, setting showAuthModal to false');
            setShowAuthModal(false);
          }}
        />
      </>
    );
  }

  return (
    <div className="relative" ref={menuRef}>
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="flex items-center space-x-3 p-2 rounded-xl hover:bg-sage/20 transition-colors duration-200 group"
      >
        {/* Avatar */}
        <div className="relative">
          {profile?.avatar_url ? (
            <img
              src={profile.avatar_url}
              alt={profile.full_name || 'User Avatar'}
              className="w-8 h-8 rounded-full object-cover ring-2 ring-sage/30 group-hover:ring-emerald/40 transition-all duration-200"
            />
          ) : (
            <div className="w-8 h-8 rounded-full bg-emerald-gradient text-warm-white text-sm font-semibold flex items-center justify-center shadow-emerald">
              {getInitials(getDisplayName())}
            </div>
          )}
          
          {/* Online indicator */}
          <div className="absolute -bottom-0.5 -right-0.5 w-3 h-3 bg-green-400 border-2 border-warm-white rounded-full"></div>
        </div>

        {/* User info */}
        <div className="hidden md:block text-left">
          <div className="text-sm font-semibold text-charcoal group-hover:text-emerald transition-colors duration-200">
            {getDisplayName()}
          </div>
          <div className="text-xs text-soft-taupe">
            {user.email}
          </div>
        </div>

        {/* Dropdown arrow */}
        <ChevronDown className={`h-4 w-4 text-soft-taupe group-hover:text-emerald transition-all duration-200 ${isOpen ? 'rotate-180' : ''}`} />
      </button>

      {/* Dropdown Menu */}
      {isOpen && (
        <div className="absolute top-full right-0 mt-2 w-64 z-50">
          <LuxuryCardBackground variant="default" className="rounded-2xl shadow-luxury-lg border border-sage/20">
            <div className="p-4">
              {/* User Info Header */}
              <div className="flex items-center space-x-3 pb-4 border-b border-sage/20">
                <div className="relative">
                  {profile?.avatar_url ? (
                    <img
                      src={profile.avatar_url}
                      alt={profile.full_name || 'User Avatar'}
                      className="w-12 h-12 rounded-full object-cover"
                    />
                  ) : (
                    <div className="w-12 h-12 rounded-full bg-emerald-gradient text-warm-white text-lg font-bold flex items-center justify-center shadow-emerald">
                      {getInitials(getDisplayName())}
                    </div>
                  )}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="text-base font-semibold text-charcoal truncate">
                    {getDisplayName()}
                  </div>
                  <div className="text-sm text-soft-taupe truncate">
                    {user.email}
                  </div>
                </div>
              </div>

              {/* Menu Items */}
              <div className="py-4 space-y-1">
                <button
                  onClick={handleProfileClick}
                  className="w-full flex items-center space-x-3 px-3 py-2 text-left text-charcoal hover:bg-sage/20 rounded-xl transition-colors duration-200"
                >
                  <User className="h-5 w-5 text-emerald" />
                  <span className="font-medium">My Profile</span>
                </button>
                
                <button
                  onClick={handleProfileClick}
                  className="w-full flex items-center space-x-3 px-3 py-2 text-left text-charcoal hover:bg-sage/20 rounded-xl transition-colors duration-200"
                >
                  <Settings className="h-5 w-5 text-emerald" />
                  <span className="font-medium">Settings</span>
                </button>
                
                <button
                  onClick={handleAdminClick}
                  className="w-full flex items-center space-x-3 px-3 py-2 text-left text-charcoal hover:bg-sage/20 rounded-xl transition-colors duration-200"
                >
                  <Shield className="h-5 w-5 text-emerald" />
                  <span className="font-medium">Admin</span>
                </button>
              </div>

              {/* Sign Out */}
              <div className="pt-4 border-t border-sage/20">
                <button
                  onClick={handleSignOut}
                  className="w-full flex items-center space-x-3 px-3 py-2 text-left text-red-600 hover:bg-red-50 rounded-xl transition-colors duration-200"
                >
                  <LogOut className="h-5 w-5" />
                  <span className="font-medium">Sign Out</span>
                </button>
              </div>
            </div>
          </LuxuryCardBackground>
        </div>
      )}
    </div>
  );
};

export default UserMenu;