import React, { createContext, useState, useContext, useEffect } from 'react';
import { Appearance } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';

const AppContext = createContext();

export const AppProvider = ({ children }) => {
  const [theme, setTheme] = useState('light');
  const [isOnboarded, setIsOnboarded] = useState(false);
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadAppState();
    
    // Listen to system theme changes
    const subscription = Appearance.addChangeListener(({ colorScheme }) => {
      setTheme(colorScheme || 'light');
    });

    return () => subscription.remove();
  }, []);

  const loadAppState = async () => {
    try {
      console.log('📱 Loading app state...');
      
      const [savedTheme, onboarded, userData] = await Promise.all([
        AsyncStorage.getItem('theme'),
        AsyncStorage.getItem('onboarded'),
        AsyncStorage.getItem('user'),
      ]);

      if (savedTheme) {
        setTheme(savedTheme);
        console.log('🎨 Theme loaded:', savedTheme);
      }
      
      if (onboarded) {
        const isOnboardedValue = JSON.parse(onboarded);
        setIsOnboarded(isOnboardedValue);
        console.log('✅ Onboarded status:', isOnboardedValue);
      }
      
      if (userData) {
        const parsedUser = JSON.parse(userData);
        setUser(parsedUser);
        console.log('👤 User loaded:', parsedUser.email || parsedUser.userId);
      }
    } catch (error) {
      console.error('❌ Load app state error:', error);
    } finally {
      setLoading(false);
    }
  };

  const toggleTheme = async () => {
    try {
      const newTheme = theme === 'light' ? 'dark' : 'light';
      setTheme(newTheme);
      await AsyncStorage.setItem('theme', newTheme);
      console.log('🎨 Theme toggled to:', newTheme);
    } catch (error) {
      console.error('❌ Toggle theme error:', error);
    }
  };

  const completeOnboarding = async (userData) => {
    try {
      console.log('🎉 Completing onboarding with user data:', userData);
      
      // Save to AsyncStorage first
      await AsyncStorage.setItem('onboarded', JSON.stringify(true));
      await AsyncStorage.setItem('user', JSON.stringify(userData));
      
      // Then update state
      setUser(userData);
      setIsOnboarded(true);
      
      console.log('✅ Onboarding completed successfully');
    } catch (error) {
      console.error('❌ Complete onboarding error:', error);
      // Still set state even if storage fails
      setUser(userData);
      setIsOnboarded(true);
      throw error;
    }
  };

  const updateUser = async (updates) => {
    try {
      console.log('🔄 Updating user data:', updates);
      
      const updatedUser = {
        ...user,
        ...updates,
      };
      
      setUser(updatedUser);
      await AsyncStorage.setItem('user', JSON.stringify(updatedUser));
      
      console.log('✅ User updated successfully');
    } catch (error) {
      console.error('❌ Update user error:', error);
      throw error;
    }
  };

  const signOut = async () => {
    try {
      console.log('👋 Signing out user...');
      
      setUser(null);
      setIsOnboarded(false);
      
      await AsyncStorage.multiRemove(['onboarded', 'user']);
      
      console.log('✅ User signed out successfully');
    } catch (error) {
      console.error('❌ Sign out error:', error);
      throw error;
    }
  };

  const clearAllData = async () => {
    try {
      console.log('🗑️ Clearing all app data...');
      
      setUser(null);
      setIsOnboarded(false);
      setTheme('light');
      
      await AsyncStorage.clear();
      
      console.log('✅ All data cleared');
    } catch (error) {
      console.error('❌ Clear data error:', error);
      throw error;
    }
  };

  const value = {
    // State
    theme,
    isOnboarded,
    user,
    loading,
    
    // Methods
    toggleTheme,
    completeOnboarding,
    updateUser,
    setUser,
    signOut,
    clearAllData,
  };

  // Show nothing while loading
  if (loading) {
    return null;
  }

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
};

export const useApp = () => {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useApp must be used within AppProvider');
  }
  return context;
};

export default AppContext;