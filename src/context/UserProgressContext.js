import React, { createContext, useState, useContext, useEffect } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import firebaseService from '../services/firebase';
import neuroSyncEngine from '../services/neuroSyncEngine';
import { calculateDayNumber, calculateStreak } from '../utils/helpers';
import { useApp } from './AppContext';

const UserProgressContext = createContext();

export const UserProgressProvider = ({ children }) => {
  const { user } = useApp();
  const [currentJourney, setCurrentJourney] = useState(null);
  const [sessions, setSessions] = useState([]);
  const [neuroSyncMetrics, setNeuroSyncMetrics] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadUserProgress();
  }, [user?.userId]);

  const loadUserProgress = async () => {
    try {
      setLoading(true);
      
      // Get userId from AppContext user object instead of Firebase Auth
      const userId = user?.userId || firebaseService.auth?.currentUser?.uid;
      
      if (!userId) {
        console.log('⚠️ No userId found, skipping progress load');
        return;
      }

      console.log('📖 Loading progress for userId:', userId);

      // Try to get journey from Firebase first
      let journey = await firebaseService.getCurrentJourney(userId);
      
      // If no journey in Firebase and we're in demo mode, check local storage
      if (!journey && !firebaseService.isConfigured) {
        const localJourney = await AsyncStorage.getItem(`journey_${userId}`);
        if (localJourney) {
          journey = JSON.parse(localJourney);
          console.log('📖 Loaded journey from local storage');
        }
      }
      
      setCurrentJourney(journey);

      if (journey) {
        // Try to get sessions
        let journeySessions = await firebaseService.getJourneySessions(
          userId,
          journey.id
        );
        
        // If demo mode, get local sessions
        if ((!journeySessions || journeySessions.length === 0) && !firebaseService.isConfigured) {
          const localSessions = await AsyncStorage.getItem(`sessions_${userId}`);
          if (localSessions) {
            journeySessions = JSON.parse(localSessions);
          }
        }
        
        setSessions(journeySessions || []);

        const metrics = await firebaseService.getNeuroSyncMetrics(
          userId,
          journey.id
        );
        setNeuroSyncMetrics(metrics);
      }
    } catch (error) {
      console.error('Load progress error:', error);
    } finally {
      setLoading(false);
    }
  };

  const startNewJourney = async (journeyData) => {
    try {
      // Get userId from AppContext user object instead of Firebase Auth
      const userId = user?.userId || firebaseService.auth?.currentUser?.uid;
      if (!userId) throw new Error('User not authenticated');

      console.log('🚀 Starting new journey for userId:', userId);

      let journeyId;
      
      if (firebaseService.isConfigured) {
        journeyId = await firebaseService.createJourney(userId, {
          ...journeyData,
          status: 'active',
          currentDay: 1,
          startDate: new Date().toISOString(),
        });
      } else {
        // Demo mode - store locally
        journeyId = `local_journey_${Date.now()}`;
        const newJourney = {
          id: journeyId,
          ...journeyData,
          status: 'active',
          currentDay: 1,
          startDate: new Date().toISOString(),
          userId,
        };
        await AsyncStorage.setItem(`journey_${userId}`, JSON.stringify(newJourney));
        await AsyncStorage.setItem(`sessions_${userId}`, JSON.stringify([]));
        console.log('💾 Journey saved to local storage');
      }

      await loadUserProgress();
      return journeyId;
    } catch (error) {
      console.error('Start journey error:', error);
      throw error;
    }
  };

  const completeSession = async (sessionData) => {
    try {
      const userId = user?.userId || firebaseService.auth?.currentUser?.uid;
      if (!userId || !currentJourney) return;

      await firebaseService.createDailySession(
        userId,
        currentJourney.id,
        sessionData
      );

      // Update local sessions in demo mode
      if (!firebaseService.isConfigured) {
        const existingSessions = await AsyncStorage.getItem(`sessions_${userId}`);
        const sessionsArray = existingSessions ? JSON.parse(existingSessions) : [];
        sessionsArray.push({
          id: `session_${Date.now()}`,
          ...sessionData,
        });
        await AsyncStorage.setItem(`sessions_${userId}`, JSON.stringify(sessionsArray));
      }

      // Update journey day
      const newDay = calculateDayNumber(currentJourney.startDate);
      
      if (firebaseService.isConfigured) {
        await firebaseService.updateJourney(userId, currentJourney.id, {
          currentDay: newDay,
        });
      } else {
        // Update local journey
        const updatedJourney = { ...currentJourney, currentDay: newDay };
        await AsyncStorage.setItem(`journey_${userId}`, JSON.stringify(updatedJourney));
      }

      // Reload sessions
      await loadUserProgress();

      // Trigger NeuroSync analysis
      await analyzeProgress();
    } catch (error) {
      console.error('Complete session error:', error);
      throw error;
    }
  };

  const analyzeProgress = async () => {
    try {
      const userId = user?.userId || firebaseService.auth?.currentUser?.uid;
      if (!userId || !currentJourney) return;

      const analysis = await neuroSyncEngine.analyzeUserProgress(
        currentJourney,
        sessions
      );

      setNeuroSyncMetrics(analysis.metrics);

      // Update roadmap if adjustments were made
      if (analysis.adjustedRoadmap) {
        if (firebaseService.isConfigured) {
          await firebaseService.updateJourney(userId, currentJourney.id, {
            roadmap: analysis.adjustedRoadmap,
          });
        } else {
          const updatedJourney = { ...currentJourney, roadmap: analysis.adjustedRoadmap };
          await AsyncStorage.setItem(`journey_${userId}`, JSON.stringify(updatedJourney));
        }
      }

      // Save metrics
      await firebaseService.updateNeuroSyncMetrics(
        userId,
        currentJourney.id,
        analysis.metrics
      );

      return analysis;
    } catch (error) {
      console.error('Analyze progress error:', error);
      return null;
    }
  };

  const getCurrentDay = () => {
    if (!currentJourney) return 0;
    return calculateDayNumber(currentJourney.startDate);
  };

  const getStreak = () => {
    return calculateStreak(sessions);
  };

  const getTodayTask = () => {
    if (!currentJourney?.roadmap) return null;
    const currentDay = getCurrentDay();
    return currentJourney.roadmap.days[currentDay - 1] || null;
  };

  const value = {
    currentJourney,
    sessions,
    neuroSyncMetrics,
    loading,
    startNewJourney,
    completeSession,
    analyzeProgress,
    getCurrentDay,
    getStreak,
    getTodayTask,
    refreshProgress: loadUserProgress,
  };

  return (
    <UserProgressContext.Provider value={value}>
      {children}
    </UserProgressContext.Provider>
  );
};

export const useUserProgress = () => {
  const context = useContext(UserProgressContext);
  if (!context) {
    throw new Error('useUserProgress must be used within UserProgressProvider');
  }
  return context;
};
