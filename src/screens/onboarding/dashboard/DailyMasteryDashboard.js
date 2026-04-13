import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  SafeAreaView,
  ScrollView,
  TouchableOpacity,
  Modal,
} from 'react-native';
import { useApp } from '../../../context/AppContext';
import { useUserProgress } from '../../../context/UserProgressContext';
import { lightColors, darkColors } from '../../../theme/colors';
import { typography } from '../../../theme/typography';
import { spacing } from '../../../theme/spacing';
import Card from '../../../components/common/Card';
import Button from '../../../components/common/Button';
import SmartTimer from '../../../components/SmartTimer';
import TaskBreakdown from '../../../components/TaskBreakdown';
import StreakTracker from '../../../components/StreakTracker';
import ProgressRing from '../../../components/common/ProgressRing';
import Input from '../../../components/common/Input';

const DailyMasteryDashboard = ({ navigation }) => {
  const { theme } = useApp();
  const colors = theme === 'light' ? lightColors : darkColors;
  
  const {
    currentJourney,
    getCurrentDay,
    getStreak,
    getTodayTask,
    completeSession,
    sessions,
  } = useUserProgress();

  const [showReflection, setShowReflection] = useState(false);
  const [sessionData, setSessionData] = useState({
    completionTime: 0,
    energyLevel: 3,
    motivationLevel: 3,
    reflection: '',
    struggled: false,
  });

  const currentDay = getCurrentDay();
  const streak = getStreak();
  const todayTask = getTodayTask();
  const progress = (currentDay / 21) * 100;

  const handleTimerComplete = (timeSpent) => {
    setSessionData(prev => ({ ...prev, completionTime: timeSpent / 60 }));
    setShowReflection(true);
  };

  const handleSubmitReflection = async () => {
    try {
      await completeSession({
        ...sessionData,
        date: new Date().toISOString(),
        dayNumber: currentDay,
        completed: true,
      });
      
      setShowReflection(false);
      
      // Show success and navigate to NeuroSync
      alert('Great work! Let\'s see your NeuroSync analysis.');
      navigation.navigate('NeuroSync');
    } catch (error) {
      console.error('Submit reflection error:', error);
      alert('Failed to save session. Please try again.');
    }
  };

  if (!currentJourney) {
    return (
      <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
        <ScrollView
          style={styles.scrollView}
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
        >
          {/* Header */}
          <View style={styles.header}>
            <Text style={[styles.greeting, { color: colors.textSecondary }]}>
              Welcome to 21X Mastery
            </Text>
            <Text style={[styles.skill, { color: colors.text }]}>
              Start Your Learning Journey
            </Text>
          </View>

          {/* Empty State Illustration */}
          <View style={styles.emptyStateContainer}>
            <Text style={styles.emptyEmoji}>🎯</Text>
            <Text style={[styles.emptyTitle, { color: colors.text }]}>
              No Active Journey
            </Text>
            <Text style={[styles.emptyDescription, { color: colors.textSecondary }]}>
              Start your 21-day mastery journey to learn a new skill and unlock your potential.
            </Text>
          </View>

          {/* Features Preview */}
          <Card style={styles.featureCard}>
            <Text style={[styles.featureTitle, { color: colors.text }]}>
              ✨ What's Included
            </Text>
            <View style={styles.featureList}>
              <View style={styles.featureItem}>
                <Text style={styles.featureIcon}>🧠</Text>
                <View style={styles.featureContent}>
                  <Text style={[styles.featureLabel, { color: colors.text }]}>
                    NeuroSync AI
                  </Text>
                  <Text style={[styles.featureDesc, { color: colors.textSecondary }]}>
                    Personalized learning based on your brain patterns
                  </Text>
                </View>
              </View>
              <View style={styles.featureItem}>
                <Text style={styles.featureIcon}>📊</Text>
                <View style={styles.featureContent}>
                  <Text style={[styles.featureLabel, { color: colors.text }]}>
                    Progress Analytics
                  </Text>
                  <Text style={[styles.featureDesc, { color: colors.textSecondary }]}>
                    Track your growth with detailed insights
                  </Text>
                </View>
              </View>
              <View style={styles.featureItem}>
                <Text style={styles.featureIcon}>💰</Text>
                <View style={styles.featureContent}>
                  <Text style={[styles.featureLabel, { color: colors.text }]}>
                    Earn While Learning
                  </Text>
                  <Text style={[styles.featureDesc, { color: colors.textSecondary }]}>
                    Teach others and monetize your expertise
                  </Text>
                </View>
              </View>
            </View>
          </Card>

          {/* Start Journey Button */}
          <Button
            title="Start Your 21-Day Journey"
            onPress={() => navigation.navigate('Onboarding')}
            gradient
            fullWidth
            size="large"
            style={styles.startButton}
          />

          {/* Skip for now - go to marketplace */}
          <TouchableOpacity 
            onPress={() => navigation.navigate('Marketplace')} 
            style={styles.skipContainer}
          >
            <Text style={[styles.skipText, { color: colors.textSecondary }]}>
              Explore Marketplace first →
            </Text>
          </TouchableOpacity>
        </ScrollView>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Header */}
        <View style={styles.header}>
          <View>
            <Text style={[styles.greeting, { color: colors.textSecondary }]}>
              Day {currentDay} of 21
            </Text>
            <Text style={[styles.skill, { color: colors.text }]}>
              {currentJourney.skill}
            </Text>
          </View>
          <TouchableOpacity onPress={() => navigation.navigate('NeuroSync')}>
            <ProgressRing progress={progress} size={60} strokeWidth={6} />
          </TouchableOpacity>
        </View>

        {/* Streak Tracker */}
        <StreakTracker sessions={sessions} currentStreak={streak} />

        {/* Timer */}
        <SmartTimer
          duration={currentJourney.dailyTime || 30}
          onComplete={handleTimerComplete}
          onTick={(seconds) => {
            setSessionData(prev => ({ ...prev, completionTime: seconds / 60 }));
          }}
        />

        {/* Today's Focus */}
        <Card style={styles.focusCard}>
          <Text style={[styles.focusTitle, { color: colors.text }]}>
            🎯 Today's Focus
          </Text>
          <Text style={[styles.focusSubtitle, { color: colors.textSecondary }]}>
            {todayTask?.title || 'Loading...'}
          </Text>
        </Card>

        {/* Task Breakdown */}
        {todayTask?.tasks && (
          <TaskBreakdown tasks={todayTask.tasks} />
        )}

        {/* AI Hints */}
        {todayTask?.aiHint && (
          <Card
            gradient
            gradientColors={colors.gradient.neural}
            style={styles.hintCard}
          >
            <Text style={styles.hintTitle}>💡 AI Tip</Text>
            <Text style={styles.hintText}>{todayTask.aiHint}</Text>
          </Card>
        )}

        {/* Quick Actions */}
        <View style={styles.actions}>
          <TouchableOpacity
            onPress={() => navigation.navigate('AICoach')}
            style={[styles.actionButton, { backgroundColor: colors.primary }]}
          >
            <Text style={styles.actionIcon}>🤖</Text>
            <Text style={styles.actionText}>AI Coach</Text>
          </TouchableOpacity>

          <TouchableOpacity
            onPress={() => navigation.navigate('Analytics')}
            style={[styles.actionButton, { backgroundColor: colors.secondary }]}
          >
            <Text style={styles.actionIcon}>📊</Text>
            <Text style={styles.actionText}>Analytics</Text>
          </TouchableOpacity>

          <TouchableOpacity
            onPress={() => navigation.navigate('Profile')}
            style={[styles.actionButton, { backgroundColor: colors.primary || colors.tertiary }]}
          >
            <Text style={styles.actionIcon}>👤</Text>
            <Text style={styles.actionText}>Profile</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>

      {/* Reflection Modal */}
      <Modal
        visible={showReflection}
        animationType="slide"
        transparent={true}
        onRequestClose={() => setShowReflection(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={[styles.modalContent, { backgroundColor: colors.surface }]}>
            <Text style={[styles.modalTitle, { color: colors.text }]}>
              Session Complete! 🎉
            </Text>

            {/* Energy Level */}
            <View style={styles.ratingSection}>
              <Text style={[styles.ratingLabel, { color: colors.text }]}>
                Energy Level
              </Text>
              <View style={styles.ratingButtons}>
                {[1, 2, 3, 4, 5].map((level) => (
                  <TouchableOpacity
                    key={level}
                    onPress={() =>
                      setSessionData(prev => ({ ...prev, energyLevel: level }))
                    }
                    style={[
                      styles.ratingButton,
                      sessionData.energyLevel === level && {
                        backgroundColor: colors.primary,
                      },
                    ]}
                  >
                    <Text
                      style={[
                        styles.ratingButtonText,
                        sessionData.energyLevel === level && { color: '#FFFFFF' },
                      ]}
                    >
                      {level}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            </View>

            {/* Motivation Level */}
            <View style={styles.ratingSection}>
              <Text style={[styles.ratingLabel, { color: colors.text }]}>
                Motivation Level
              </Text>
              <View style={styles.ratingButtons}>
                {[1, 2, 3, 4, 5].map((level) => (
                  <TouchableOpacity
                    key={level}
                    onPress={() =>
                      setSessionData(prev => ({ ...prev, motivationLevel: level }))
                    }
                    style={[
                      styles.ratingButton,
                      sessionData.motivationLevel === level && {
                        backgroundColor: colors.secondary,
                      },
                    ]}
                  >
                    <Text
                      style={[
                        styles.ratingButtonText,
                        sessionData.motivationLevel === level && { color: '#FFFFFF' },
                      ]}
                    >
                      {level}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            </View>

            {/* Reflection */}
            <Input
              label="Quick Reflection (Optional)"
              value={sessionData.reflection}
              onChangeText={(text) =>
                setSessionData(prev => ({ ...prev, reflection: text }))
              }
              placeholder="What did you learn today?"
              multiline
              numberOfLines={3}
            />

            {/* Submit */}
            <Button
              title="Save & Continue"
              onPress={handleSubmitReflection}
              gradient
              fullWidth
            />
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    padding: spacing.lg,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.lg,
  },
  greeting: {
    fontSize: typography.sizes.sm,
    fontWeight: typography.weights.medium,
  },
  skill: {
    fontSize: typography.sizes['2xl'],
    fontWeight: typography.weights.bold,
    marginTop: spacing.xs,
  },
  focusCard: {
    marginVertical: spacing.md,
  },
  focusTitle: {
    fontSize: typography.sizes.lg,
    fontWeight: typography.weights.semiBold,
    marginBottom: spacing.xs,
  },
  focusSubtitle: {
    fontSize: typography.sizes.base,
  },
  hintCard: {
    padding: spacing.lg,
    marginVertical: spacing.md,
  },
  hintTitle: {
    fontSize: typography.sizes.base,
    fontWeight: typography.weights.semiBold,
    color: '#FFFFFF',
    marginBottom: spacing.sm,
  },
  hintText: {
    fontSize: typography.sizes.base,
    color: '#FFFFFF',
    lineHeight: typography.lineHeights.relaxed * typography.sizes.base,
  },
  actions: {
    flexDirection: 'row',
    gap: spacing.md,
    marginTop: spacing.lg,
  },
  actionButton: {
    flex: 1,
    padding: spacing.md,
    borderRadius: 12,
    alignItems: 'center',
  },
  actionIcon: {
    fontSize: 32,
    marginBottom: spacing.xs,
  },
  actionText: {
    color: '#FFFFFF',
    fontSize: typography.sizes.sm,
    fontWeight: typography.weights.semiBold,
  },
  centered: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: spacing.lg,
  },
  emptyText: {
    fontSize: typography.sizes.base,
    marginBottom: spacing.lg,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'flex-end',
  },
  modalContent: {
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    padding: spacing.lg,
    paddingBottom: spacing.xl,
  },
  modalTitle: {
    fontSize: typography.sizes['2xl'],
    fontWeight: typography.weights.bold,
    textAlign: 'center',
    marginBottom: spacing.lg,
  },
  ratingSection: {
    marginBottom: spacing.lg,
  },
  ratingLabel: {
    fontSize: typography.sizes.base,
    fontWeight: typography.weights.semiBold,
    marginBottom: spacing.sm,
  },
  ratingButtons: {
    flexDirection: 'row',
    gap: spacing.sm,
  },
  ratingButton: {
    flex: 1,
    paddingVertical: spacing.md,
    borderRadius: 8,
    borderWidth: 2,
    borderColor: '#DFE6E9',
    alignItems: 'center',
  },
  ratingButtonText: {
    fontSize: typography.sizes.base,
    fontWeight: typography.weights.semiBold,
  },
  // Empty State Styles
  emptyStateContainer: {
    alignItems: 'center',
    paddingVertical: spacing.xl,
  },
  emptyEmoji: {
    fontSize: 64,
    marginBottom: spacing.lg,
  },
  emptyTitle: {
    fontSize: typography.sizes['2xl'],
    fontWeight: typography.weights.bold,
    marginBottom: spacing.sm,
  },
  emptyDescription: {
    fontSize: typography.sizes.base,
    textAlign: 'center',
    lineHeight: typography.lineHeights.relaxed * typography.sizes.base,
    paddingHorizontal: spacing.lg,
  },
  featureCard: {
    marginVertical: spacing.lg,
  },
  featureTitle: {
    fontSize: typography.sizes.lg,
    fontWeight: typography.weights.semiBold,
    marginBottom: spacing.md,
  },
  featureList: {
    gap: spacing.md,
  },
  featureItem: {
    flexDirection: 'row',
    alignItems: 'flex-start',
  },
  featureIcon: {
    fontSize: 24,
    marginRight: spacing.md,
  },
  featureContent: {
    flex: 1,
  },
  featureLabel: {
    fontSize: typography.sizes.base,
    fontWeight: typography.weights.semiBold,
    marginBottom: spacing.xs,
  },
  featureDesc: {
    fontSize: typography.sizes.sm,
    lineHeight: typography.lineHeights.relaxed * typography.sizes.sm,
  },
  startButton: {
    marginTop: spacing.lg,
  },
  skipContainer: {
    alignItems: 'center',
    paddingVertical: spacing.lg,
  },
  skipText: {
    fontSize: typography.sizes.base,
  },
});

export default DailyMasteryDashboard;