import { useState, useEffect, useCallback } from 'react';
import { useAuth } from '../../contexts/AuthContext';

interface UseModuleModalOptions<T> {
  isOpen: boolean;
  loadData: (userId: string) => Promise<T>;
  saveData: (userId: string, data: T) => Promise<void>;
  hasChangesCheck: (current: T, original: T) => boolean;
}

/**
 * Custom hook to manage common module modal state and logic
 * Handles auth, loading, saving, change tracking, and auto-save
 */
export function useModuleModal<T>({
  isOpen,
  loadData,
  saveData,
  hasChangesCheck
}: UseModuleModalOptions<T>) {
  const { user } = useAuth();
  const [data, setData] = useState<T | null>(null);
  const [originalData, setOriginalData] = useState<T | null>(null);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [hasChanges, setHasChanges] = useState(false);
  const [showAuthModal, setShowAuthModal] = useState(false);

  // Load data when modal opens
  const load = useCallback(async () => {
    if (!user) return;

    setLoading(true);
    setError(null);

    try {
      const loadedData = await loadData(user.id);
      setData(loadedData);
      setOriginalData(loadedData);
    } catch (err) {
      setError('Failed to load data. Please try again.');
      console.error('Error loading data:', err);
    } finally {
      setLoading(false);
    }
  }, [user, loadData]);

  // Check for authentication and load data
  useEffect(() => {
    if (isOpen) {
      if (user) {
        load();
      } else {
        setShowAuthModal(true);
      }
    }
  }, [isOpen, user, load]);

  // Track changes
  useEffect(() => {
    if (data && originalData) {
      setHasChanges(hasChangesCheck(data, originalData));
    }
  }, [data, originalData, hasChangesCheck]);

  // Save function
  const save = async () => {
    if (!user || !data || !hasChanges) return;

    setSaving(true);
    setError(null);

    try {
      await saveData(user.id, data);
      setOriginalData(data);
      setHasChanges(false);
      return true;
    } catch (err) {
      setError('Failed to save. Please try again.');
      console.error('Error saving data:', err);
      return false;
    } finally {
      setSaving(false);
    }
  };

  // Auto-save function
  const autoSave = async () => {
    if (hasChanges && user && data) {
      console.log('Auto-saving changes...');
      setSaving(true);
      try {
        await saveData(user.id, data);
        setOriginalData(data);
        setHasChanges(false);
        console.log('Auto-save successful');
      } catch (err) {
        console.error('Auto-save failed:', err);
      } finally {
        setSaving(false);
      }
    }
  };

  return {
    user,
    data,
    setData,
    loading,
    saving,
    error,
    hasChanges,
    showAuthModal,
    setShowAuthModal,
    save,
    autoSave,
    reload: load
  };
}
