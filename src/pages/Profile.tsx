import React, { useState, useRef, useEffect } from 'react';
import { Camera, Save, User, Mail, Calendar, ArrowLeft } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { ProfileService } from '../services/profileService';
import { LuxuryCardBackground, ElegantDivider } from '../components/DecorativeElements';

const Profile: React.FC = () => {
  const navigate = useNavigate();
  const { user, profile, loading } = useAuth();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [formData, setFormData] = useState({
    full_name: profile?.full_name || '',
    email: user?.email || '',
  });

  const [updating, setUpdating] = useState(false);
  const [uploadingAvatar, setUploadingAvatar] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  // Redirect if not authenticated - use useEffect to avoid render-time navigation
  useEffect(() => {
    if (!loading && !user) {
      navigate('/');
    }
  }, [user, loading, navigate]);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;

    setUpdating(true);
    setError(null);
    setSuccess(null);

    try {
      await ProfileService.updateProfile(user.id, {
        full_name: formData.full_name,
      });

      setSuccess('Profile updated successfully!');
      
      // Clear success message after 3 seconds
      setTimeout(() => setSuccess(null), 3000);
    } catch (err: any) {
      setError(err.message || 'Failed to update profile');
    } finally {
      setUpdating(false);
    }
  };

  const handleAvatarClick = () => {
    fileInputRef.current?.click();
  };

  const handleAvatarChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !user) return;

    // Validate file type
    if (!file.type.startsWith('image/')) {
      setError('Please select an image file');
      return;
    }

    // Validate file size (max 5MB)
    if (file.size > 5 * 1024 * 1024) {
      setError('Image size must be less than 5MB');
      return;
    }

    setUploadingAvatar(true);
    setError(null);

    try {
      await ProfileService.updateAvatar(user.id, file);
      setSuccess('Avatar updated successfully!');
      setTimeout(() => setSuccess(null), 3000);
    } catch (err: any) {
      setError(err.message || 'Failed to update avatar');
    } finally {
      setUploadingAvatar(false);
      // Clear the file input
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    }
  };

  const getInitials = (name?: string) => {
    if (!name) return user?.email?.charAt(0).toUpperCase() || 'U';
    return name
      .split(' ')
      .map(part => part.charAt(0))
      .join('')
      .toUpperCase()
      .slice(0, 2);
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-warm-white flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-emerald"></div>
      </div>
    );
  }

  // Show loading while checking authentication
  if (loading) {
    return (
      <div className="min-h-screen bg-warm-white flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-emerald"></div>
      </div>
    );
  }

  // Don't render if user is not authenticated (useEffect will handle redirect)
  if (!user) {
    return (
      <div className="min-h-screen bg-warm-white flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-emerald"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-warm-white">
      {/* Header */}
      <section className="bg-hero-gradient border-b border-sage/30 py-12">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center space-x-4 mb-6">
            <button
              onClick={() => navigate(-1)}
              className="p-2 rounded-full hover:bg-sage/20 transition-colors duration-200"
            >
              <ArrowLeft className="h-6 w-6 text-charcoal" />
            </button>
            <h1 className="text-4xl font-serif font-bold text-charcoal">
              My Profile
            </h1>
          </div>
          <p className="text-lg text-soft-taupe max-w-2xl">
            Manage your account settings and personal information
          </p>
        </div>
      </section>

      {/* Profile Content */}
      <section className="py-16">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Avatar Section */}
            <div className="lg:col-span-1">
              <LuxuryCardBackground variant="default" className="rounded-3xl shadow-luxury">
                <div className="p-8 text-center">
                  <div className="relative inline-block mb-6">
                    {/* Avatar */}
                    <div className="relative">
                      {profile?.avatar_url ? (
                        <img
                          src={profile.avatar_url}
                          alt={profile.full_name || 'User Avatar'}
                          className="w-32 h-32 rounded-full object-cover mx-auto shadow-luxury"
                        />
                      ) : (
                        <div className="w-32 h-32 rounded-full bg-emerald-gradient text-warm-white text-4xl font-bold flex items-center justify-center mx-auto shadow-luxury">
                          {getInitials(profile?.full_name)}
                        </div>
                      )}

                      {/* Upload overlay */}
                      <button
                        onClick={handleAvatarClick}
                        disabled={uploadingAvatar}
                        className="absolute inset-0 rounded-full bg-charcoal/50 flex items-center justify-center opacity-0 hover:opacity-100 transition-opacity duration-200 disabled:opacity-50"
                      >
                        {uploadingAvatar ? (
                          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-white"></div>
                        ) : (
                          <Camera className="h-8 w-8 text-white" />
                        )}
                      </button>
                    </div>

                    {/* Online indicator */}
                    <div className="absolute bottom-2 right-2 w-6 h-6 bg-green-400 border-4 border-warm-white rounded-full"></div>
                  </div>

                  <h3 className="text-xl font-serif font-bold text-charcoal mb-2">
                    {profile?.full_name || 'User'}
                  </h3>
                  <p className="text-soft-taupe mb-6">
                    {user.email}
                  </p>

                  <div className="text-sm text-soft-taupe space-y-2">
                    <div className="flex items-center justify-center space-x-2">
                      <Calendar className="h-4 w-4" />
                      <span>
                        Joined {new Date(user.created_at || '').toLocaleDateString()}
                      </span>
                    </div>
                  </div>

                  {/* Hidden file input */}
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/*"
                    onChange={handleAvatarChange}
                    className="hidden"
                  />
                </div>
              </LuxuryCardBackground>
            </div>

            {/* Profile Form */}
            <div className="lg:col-span-2">
              <LuxuryCardBackground variant="default" className="rounded-3xl shadow-luxury">
                <div className="p-8">
                  <h3 className="text-2xl font-serif font-bold text-charcoal mb-6">
                    Personal Information
                  </h3>

                  <ElegantDivider className="mb-8" />

                  {/* Messages */}
                  {error && (
                    <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-xl">
                      <p className="text-red-700 text-sm">{error}</p>
                    </div>
                  )}

                  {success && (
                    <div className="mb-6 p-4 bg-green-50 border border-green-200 rounded-xl">
                      <p className="text-green-700 text-sm">{success}</p>
                    </div>
                  )}

                  <form onSubmit={handleSubmit} className="space-y-6">
                    {/* Full Name */}
                    <div>
                      <label className="block text-sm font-semibold text-charcoal mb-3">
                        Full Name
                      </label>
                      <div className="relative">
                        <User className="absolute left-4 top-1/2 transform -translate-y-1/2 h-5 w-5 text-soft-taupe" />
                        <input
                          type="text"
                          name="full_name"
                          value={formData.full_name}
                          onChange={handleInputChange}
                          className="w-full pl-12 pr-4 py-4 border border-sage/30 rounded-2xl focus:ring-2 focus:ring-emerald focus:border-emerald outline-none transition-colors duration-200"
                          placeholder="Enter your full name"
                        />
                      </div>
                    </div>

                    {/* Email (read-only) */}
                    <div>
                      <label className="block text-sm font-semibold text-charcoal mb-3">
                        Email Address
                      </label>
                      <div className="relative">
                        <Mail className="absolute left-4 top-1/2 transform -translate-y-1/2 h-5 w-5 text-soft-taupe" />
                        <input
                          type="email"
                          value={formData.email}
                          disabled
                          className="w-full pl-12 pr-4 py-4 bg-sage/10 border border-sage/30 rounded-2xl text-soft-taupe cursor-not-allowed"
                        />
                      </div>
                      <p className="mt-2 text-xs text-soft-taupe">
                        Email cannot be changed. Contact support if needed.
                      </p>
                    </div>

                    {/* Save Button */}
                    <div className="pt-6">
                      <button
                        type="submit"
                        disabled={updating}
                        className="w-full flex items-center justify-center space-x-2 py-4 bg-emerald-gradient text-warm-white rounded-2xl font-semibold shadow-emerald hover:shadow-luxury-lg hover:-translate-y-0.5 transition-all duration-200 disabled:opacity-50 disabled:transform-none"
                      >
                        {updating ? (
                          <>
                            <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-current" />
                            <span>Saving...</span>
                          </>
                        ) : (
                          <>
                            <Save className="h-5 w-5" />
                            <span>Save Changes</span>
                          </>
                        )}
                      </button>
                    </div>
                  </form>
                </div>
              </LuxuryCardBackground>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};

export default Profile;