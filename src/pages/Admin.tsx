import React, { useState, useEffect } from 'react';
import { Users, MessageSquare, Save, Edit, Trash2, Plus, Search } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { LuxuryCardBackground } from '../components/DecorativeElements';
import { supabase } from '../lib/supabase';

interface PromptTemplate {
  id: string;
  name: string;
  description: string;
  category: 'modules' | 'dimensions' | 'analysis' | 'general';
  prompt_text: string;
  created_at: string;
  updated_at: string;
  created_by: string;
}

interface User {
  id: string;
  email: string;
  full_name?: string;
  created_at: string;
  last_sign_in_at?: string;
}

const Admin: React.FC = () => {
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState<'users' | 'prompts'>('users');
  const [users, setUsers] = useState<User[]>([]);
  const [prompts, setPrompts] = useState<PromptTemplate[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [editingPrompt, setEditingPrompt] = useState<PromptTemplate | null>(null);
  const [showNewPromptForm, setShowNewPromptForm] = useState(false);

  // Load data on component mount
  useEffect(() => {
    if (user) {
      loadData();
    }
  }, [user, activeTab]);

  const loadData = async () => {
    setLoading(true);
    setError(null);

    try {
      if (activeTab === 'users') {
        await loadUsers();
      } else {
        await loadPrompts();
      }
    } catch (err) {
      console.error('Error loading data:', err);
      setError('Failed to load data');
    } finally {
      setLoading(false);
    }
  };

  const loadUsers = async () => {
    // For now, we'll get users from auth.users (requires admin access)
    // In a real implementation, you'd need RLS policies or admin API
    const { data, error } = await supabase.auth.admin.listUsers();
    
    if (error) {
      console.error('Error loading users:', error);
      // Fallback: just show current user
      setUsers([{
        id: user?.id || '',
        email: user?.email || '',
        full_name: user?.user_metadata?.full_name || '',
        created_at: user?.created_at || '',
        last_sign_in_at: user?.last_sign_in_at || ''
      }]);
    } else {
      setUsers(data.users.map((u: any) => ({
        id: u.id,
        email: u.email || '',
        full_name: u.user_metadata?.full_name || '',
        created_at: u.created_at,
        last_sign_in_at: u.last_sign_in_at || undefined
      })));
    }
  };

  const loadPrompts = async () => {
    // This would require a prompts table in Supabase
    // For now, we'll create some mock data
    const mockPrompts: PromptTemplate[] = [
      {
        id: '1',
        name: 'Dimensions of Life Analysis',
        description: 'Prompt for analyzing user responses in the Dimensions of Life module',
        category: 'dimensions',
        prompt_text: 'Analyze the user\'s responses to the dimensions of life assessment. Focus on identifying patterns, strengths, and areas for growth.',
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
        created_by: user?.id || ''
      },
      {
        id: '2',
        name: 'Module Analysis',
        description: 'Generic analysis prompt for coaching modules',
        category: 'modules',
        prompt_text: 'Provide coaching insights based on the user\'s progress and responses in this module.',
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
        created_by: user?.id || ''
      }
    ];

    setPrompts(mockPrompts);
  };

  const handleSavePrompt = async (prompt: Omit<PromptTemplate, 'id' | 'created_at' | 'updated_at' | 'created_by'>) => {
    // In a real implementation, this would save to the database
    const newPrompt: PromptTemplate = {
      ...prompt,
      id: Date.now().toString(),
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
      created_by: user?.id || ''
    };

    setPrompts(prev => [...prev, newPrompt]);
    setShowNewPromptForm(false);
  };

  const handleUpdatePrompt = async (id: string, updates: Partial<PromptTemplate>) => {
    setPrompts(prev => prev.map(p => p.id === id ? { ...p, ...updates, updated_at: new Date().toISOString() } : p));
    setEditingPrompt(null);
  };

  const handleDeletePrompt = async (id: string) => {
    if (window.confirm('Are you sure you want to delete this prompt?')) {
      setPrompts(prev => prev.filter(p => p.id !== id));
    }
  };

  const filteredData = () => {
    if (activeTab === 'users') {
      return users.filter(user => 
        user.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
        (user.full_name || '').toLowerCase().includes(searchTerm.toLowerCase())
      );
    } else {
      return prompts.filter(prompt =>
        prompt.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        prompt.description.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }
  };

  if (!user) {
    return (
      <div className="min-h-screen bg-warm-white flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-2xl font-serif text-charcoal mb-4">Access Denied</h2>
          <p className="text-soft-taupe">Please sign in to access the admin panel.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-warm-white">
      {/* Header */}
      <section className="bg-hero-gradient border-b border-sage/30 py-14">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center">
            <h1 className="text-5xl font-serif font-bold text-charcoal mb-6">
              Admin Dashboard
            </h1>
            <p className="text-xl text-soft-taupe max-w-4xl mx-auto leading-relaxed font-light">
              Manage users and AI prompts for the coaching platform
            </p>
          </div>
        </div>
      </section>

      {/* Main Content */}
      <section className="py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          {/* Tab Navigation */}
          <div className="flex space-x-1 mb-8">
            <button
              onClick={() => setActiveTab('users')}
              className={`flex items-center space-x-2 px-6 py-3 rounded-xl font-semibold transition-all duration-200 ${
                activeTab === 'users'
                  ? 'bg-emerald-gradient text-warm-white shadow-emerald'
                  : 'bg-sage/20 text-charcoal hover:bg-sage/30'
              }`}
            >
              <Users className="h-5 w-5" />
              <span>User Management</span>
            </button>
            <button
              onClick={() => setActiveTab('prompts')}
              className={`flex items-center space-x-2 px-6 py-3 rounded-xl font-semibold transition-all duration-200 ${
                activeTab === 'prompts'
                  ? 'bg-emerald-gradient text-warm-white shadow-emerald'
                  : 'bg-sage/20 text-charcoal hover:bg-sage/30'
              }`}
            >
              <MessageSquare className="h-5 w-5" />
              <span>AI Prompts</span>
            </button>
          </div>

          {/* Search Bar */}
          <LuxuryCardBackground variant="default" className="rounded-xl p-6 mb-8 border border-emerald/20">
            <div className="relative">
              <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 h-5 w-5 text-charcoal/60" />
              <input
                type="text"
                placeholder={`Search ${activeTab === 'users' ? 'users' : 'prompts'}...`}
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-12 pr-4 py-3 border-2 border-emerald/40 rounded-xl focus:ring-2 focus:ring-emerald/30 focus:border-emerald transition-colors duration-200 bg-warm-white"
              />
            </div>
          </LuxuryCardBackground>

          {/* Content */}
          {loading ? (
            <div className="flex items-center justify-center py-12">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-emerald"></div>
              <span className="ml-3 text-charcoal/70">Loading...</span>
            </div>
          ) : error ? (
            <div className="text-center py-12">
              <p className="text-red-600">{error}</p>
              <button
                onClick={loadData}
                className="mt-4 px-6 py-2 bg-emerald text-warm-white rounded-lg hover:bg-emerald-600 transition-colors duration-200"
              >
                Retry
              </button>
            </div>
          ) : (
            <>
              {activeTab === 'users' ? (
                <UserManagement users={filteredData() as User[]} />
              ) : (
                <PromptManagement
                  prompts={filteredData() as PromptTemplate[]}
                  onSave={handleSavePrompt}
                  onUpdate={handleUpdatePrompt}
                  onDelete={handleDeletePrompt}
                  editingPrompt={editingPrompt}
                  setEditingPrompt={setEditingPrompt}
                  showNewForm={showNewPromptForm}
                  setShowNewForm={setShowNewPromptForm}
                />
              )}
            </>
          )}
        </div>
      </section>
    </div>
  );
};

// User Management Component
const UserManagement: React.FC<{ users: User[] }> = ({ users }) => {
  return (
    <div className="space-y-6">
      {users.map((user) => (
        <LuxuryCardBackground key={user.id} variant="default" className="rounded-xl p-6 border border-emerald/30 shadow-lg">
          <div className="flex items-center justify-between">
            <div className="flex-1">
              <h3 className="text-lg font-semibold text-charcoal mb-2">
                {user.full_name || 'Unknown User'}
              </h3>
              <p className="text-charcoal/70 mb-1">{user.email}</p>
              <div className="text-sm text-charcoal/60 pt-2 border-t border-emerald/20">
                <p>Joined: {new Date(user.created_at).toLocaleDateString()}</p>
                {user.last_sign_in_at && (
                  <p>Last active: {new Date(user.last_sign_in_at).toLocaleDateString()}</p>
                )}
              </div>
            </div>
            <div className="flex space-x-3 ml-6">
              <button className="px-4 py-2 bg-emerald/10 text-emerald border border-emerald/30 rounded-lg hover:bg-emerald/20 transition-colors duration-200">
                View Profile
              </button>
              <button className="px-4 py-2 bg-red-50 text-red-600 border border-red-200 rounded-lg hover:bg-red-100 transition-colors duration-200">
                Suspend
              </button>
            </div>
          </div>
        </LuxuryCardBackground>
      ))}
    </div>
  );
};

// Prompt Management Component
const PromptManagement: React.FC<{
  prompts: PromptTemplate[];
  onSave: (prompt: Omit<PromptTemplate, 'id' | 'created_at' | 'updated_at' | 'created_by'>) => void;
  onUpdate: (id: string, updates: Partial<PromptTemplate>) => void;
  onDelete: (id: string) => void;
  editingPrompt: PromptTemplate | null;
  setEditingPrompt: (prompt: PromptTemplate | null) => void;
  showNewForm: boolean;
  setShowNewForm: (show: boolean) => void;
}> = ({ prompts, onSave, onUpdate, onDelete, editingPrompt, setEditingPrompt, showNewForm, setShowNewForm }) => {
  return (
    <div className="space-y-6">
      {/* Add New Prompt Button */}
      <div className="flex justify-end">
        <button
          onClick={() => setShowNewForm(true)}
          className="flex items-center space-x-2 px-6 py-3 bg-emerald-gradient text-warm-white rounded-xl shadow-emerald hover:shadow-luxury-lg hover:-translate-y-0.5 transition-all duration-300"
        >
          <Plus className="h-5 w-5" />
          <span>New Prompt</span>
        </button>
      </div>

      {/* New Prompt Form */}
      {showNewForm && (
        <PromptForm
          onSave={onSave}
          onCancel={() => setShowNewForm(false)}
        />
      )}

      {/* Prompts List */}
      <div className="space-y-4">
        {prompts.map((prompt) => (
          <div key={prompt.id}>
            {editingPrompt?.id === prompt.id ? (
              <PromptForm
                prompt={editingPrompt}
                onSave={(updatedPrompt) => onUpdate(prompt.id, updatedPrompt)}
                onCancel={() => setEditingPrompt(null)}
                isEditing
              />
            ) : (
              <LuxuryCardBackground variant="default" className="rounded-xl p-6 border border-emerald/30 shadow-lg">
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <div className="flex items-center space-x-3 mb-3 pb-2 border-b border-emerald/20">
                      <h3 className="text-lg font-semibold text-charcoal">{prompt.name}</h3>
                      <span className="px-3 py-1 bg-emerald/20 text-emerald text-xs font-medium rounded-full border border-emerald/30">
                        {prompt.category}
                      </span>
                    </div>
                    <p className="text-charcoal/80 mb-4 font-medium">{prompt.description}</p>
                    <div className="bg-charcoal/5 border border-emerald/20 rounded-lg p-4 mb-4">
                      <p className="text-sm text-charcoal font-mono leading-relaxed">
                        {prompt.prompt_text.length > 200
                          ? `${prompt.prompt_text.substring(0, 200)}...`
                          : prompt.prompt_text
                        }
                      </p>
                    </div>
                    <div className="text-xs text-charcoal/60 pt-2 border-t border-emerald/20">
                      Updated: {new Date(prompt.updated_at).toLocaleDateString()}
                    </div>
                  </div>
                  <div className="flex space-x-3 ml-6">
                    <button
                      onClick={() => setEditingPrompt(prompt)}
                      className="p-2 bg-emerald/10 text-emerald border border-emerald/30 rounded-lg hover:bg-emerald/20 transition-colors duration-200"
                    >
                      <Edit className="h-4 w-4" />
                    </button>
                    <button
                      onClick={() => onDelete(prompt.id)}
                      className="p-2 bg-red-50 text-red-600 border border-red-200 rounded-lg hover:bg-red-100 transition-colors duration-200"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              </LuxuryCardBackground>
            )}
          </div>
        ))}
      </div>
    </div>
  );
};

// Prompt Form Component
const PromptForm: React.FC<{
  prompt?: PromptTemplate;
  onSave: (prompt: Omit<PromptTemplate, 'id' | 'created_at' | 'updated_at' | 'created_by'>) => void;
  onCancel: () => void;
  isEditing?: boolean;
}> = ({ prompt, onSave, onCancel, isEditing = false }) => {
  const [formData, setFormData] = useState({
    name: prompt?.name || '',
    description: prompt?.description || '',
    category: prompt?.category || 'general' as const,
    prompt_text: prompt?.prompt_text || ''
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSave(formData);
  };

  return (
    <LuxuryCardBackground variant="sage" className="rounded-xl p-6 border border-emerald/40 shadow-lg">
      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="pb-4 border-b border-emerald/40">
          <h3 className="text-lg font-semibold text-charcoal">
            {isEditing ? 'Edit Prompt' : 'New Prompt'}
          </h3>
        </div>

        <div>
          <label className="block text-sm font-semibold text-charcoal mb-2">Name</label>
          <input
            type="text"
            value={formData.name}
            onChange={(e) => setFormData(prev => ({ ...prev, name: e.target.value }))}
            className="w-full p-3 border-2 border-emerald/50 rounded-xl focus:ring-2 focus:ring-emerald/30 focus:border-emerald transition-colors duration-200 bg-warm-white"
            required
          />
        </div>

        <div>
          <label className="block text-sm font-semibold text-charcoal mb-2">Description</label>
          <input
            type="text"
            value={formData.description}
            onChange={(e) => setFormData(prev => ({ ...prev, description: e.target.value }))}
            className="w-full p-3 border-2 border-emerald/50 rounded-xl focus:ring-2 focus:ring-emerald/30 focus:border-emerald transition-colors duration-200 bg-warm-white"
            required
          />
        </div>

        <div>
          <label className="block text-sm font-semibold text-charcoal mb-2">Category</label>
          <select
            value={formData.category}
            onChange={(e) => setFormData(prev => ({ ...prev, category: e.target.value as any }))}
            className="w-full p-3 border-2 border-emerald/50 rounded-xl focus:ring-2 focus:ring-emerald/30 focus:border-emerald transition-colors duration-200 bg-warm-white"
          >
            <option value="general">General</option>
            <option value="modules">Modules</option>
            <option value="dimensions">Dimensions</option>
            <option value="analysis">Analysis</option>
          </select>
        </div>

        <div>
          <label className="block text-sm font-semibold text-charcoal mb-2">Prompt Text</label>
          <textarea
            value={formData.prompt_text}
            onChange={(e) => setFormData(prev => ({ ...prev, prompt_text: e.target.value }))}
            rows={8}
            className="w-full p-3 border-2 border-emerald/50 rounded-xl focus:ring-2 focus:ring-emerald/30 focus:border-emerald transition-colors duration-200 font-mono text-sm bg-warm-white"
            placeholder="Enter the OpenAI prompt text here..."
            required
          />
        </div>

        <div className="flex space-x-3 pt-4 border-t border-emerald/40">
          <button
            type="submit"
            className="flex items-center space-x-2 px-6 py-3 bg-emerald-gradient text-warm-white rounded-xl shadow-emerald hover:shadow-luxury-lg transition-all duration-300"
          >
            <Save className="h-4 w-4" />
            <span>{isEditing ? 'Update' : 'Save'}</span>
          </button>
          <button
            type="button"
            onClick={onCancel}
            className="px-6 py-3 bg-charcoal/10 text-charcoal border border-emerald/30 rounded-xl hover:bg-charcoal/20 transition-colors duration-200"
          >
            Cancel
          </button>
        </div>
      </form>
    </LuxuryCardBackground>
  );
};

export default Admin;