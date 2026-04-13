import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  SafeAreaView,
  ScrollView,
  Animated,
} from 'react-native';
import { LineChart } from 'react-native-chart-kit';
import { Dimensions } from 'react-native';
import { useApp } from '../../context/AppContext';
import { useUserProgress } from '../../context/UserProgressContext';
import { lightColors, darkColors } from '../../theme/colors';
import { typography } from '../../theme/typography';
import { spacing, borderRadius } from '../../theme/spacing';
import Button from '../../components/common/Button';
import Card from '../../components/common/Card';
import BrainAnimation from '../../components/BrainAnimation';
import aiService from '../../services/aiService';

const { width } = Dimensions.get('window');

const Why21DaysScreen = ({ navigation, route }) => {
  const { theme, user, completeOnboarding } = useApp();
  const { startNewJourney } = useUserProgress();
  const colors = theme === 'light' ? lightColors : darkColors;
  
  const [loading, setLoading] = useState(false);
  const fadeAnim = useState(new Animated.Value(0))[0];

  useEffect(() => {
    Animated.timing(fadeAnim, {
      toValue: 1,
      duration: 800,
      useNativeDriver: true,
    }).start();
  }, []);

  const handleStartJourney = async () => {
    try {
      setLoading(true);

      // Get params with defaults
      const params = route.params || {};
      
      // Create demo userId if not authenticated (guest journey)
      let userId = user?.userId;
      
      if (!userId) {
        userId = `guest_journey_${Date.now()}`;
        console.log('👤 Created guest userId:', userId);
      }
      
      // Ensure we have at least the skill
      const skillData = {
        skill: params.skill || 'My Skill',
        goalOutcome: params.goalOutcome || 'Master the basics',
        skillLevel: params.skillLevel || 'beginner',
        learningPreference: params.learningPreference || 'visual',
        dailyTime: params.dailyTime || 30,
      };

      // Generate AI roadmap (with fallback)
      let roadmap;
      try {
        roadmap = await aiService.generateRoadmap(skillData);
      } catch (aiError) {
        console.warn('AI roadmap generation failed, using fallback:', aiError);
        // Generate a local fallback roadmap
        roadmap = generateLocalRoadmap(skillData);
      }

      // Create the journey using UserProgressContext (handles demo mode properly)
      const journeyId = await startNewJourney({
        skill: skillData.skill,
        goalOutcome: skillData.goalOutcome,
        skillLevel: skillData.skillLevel,
        learningPreference: skillData.learningPreference,
        dailyTime: skillData.dailyTime,
        roadmap,
      });

      // Complete onboarding for guest users
      if (!user?.userId) {
        await completeOnboarding({
          userId,
          name: 'Journey Starter',
          email: 'guest@21xmastery.com',
        });
        console.log('✅ Guest onboarding completed');
      }

      console.log('✅ Journey created with ID:', journeyId);

      // Navigate to main app
      navigation.reset({
        index: 0,
        routes: [{ name: 'Main' }],
      });
    } catch (error) {
      console.error('Start journey error:', error);
      alert('Failed to start journey. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  // Generate a local fallback roadmap without AI
  const generateLocalRoadmap = (params) => {
    const { skillLevel = 'beginner', learningPreference = 'mixed', dailyTime = 30, skill = 'Your Skill' } = params;
    const days = [];
    
    // Personalized topics based on level
    const beginnerTopics = [
      'Day 1: Welcome & Mindset',
      'Basics & Terminology', 
      'Core Foundations',
      'First Hands-On',
      'Review Week 1',
      'Building Confidence',
      'Simple Projects',
      'Practice Routine',
      'Skill Consolidation',
      'Week 2 Review',
      'Intermediate Concepts',
      'Application Practice',
      'Problem Solving',
      'Real Projects',
      'Mid-Journey Review',
      'Advanced Basics',
      'Creative Application',
      'Peer Review Simulation',
      'Portfolio Building',
      'Final Review',
      'Celebration & Next Steps'
    ];
    
    // Beginner level - more basics
    const topics = skillLevel === 'beginner' ? beginnerTopics : beginnerTopics.map(t => t.replace('Basics', 'Core Skills').replace('Foundations', 'Techniques'));
    
    // Preference-based tasks
    const preferenceTasks = {
      video: ['Watch tutorial video', 'Follow video demonstration', 'Video analysis'],
      theory: ['Study core concepts', 'Read documentation', 'Understand theory'],
      practice: ['Hands-on coding', 'Build small project', 'Solve exercises'],
      mixed: ['Theory + practice', 'Video + exercises', 'Concepts + application']
    };
    
    const preferenceTaskSet = preferenceTasks[learningPreference] || preferenceTasks.mixed;

    for (let i = 1; i <= 21; i++) {
      days.push({
        day: i,
        title: topics[i - 1] || `Day ${i}: Practice`,
        tasks: [
          `${preferenceTaskSet[0]} (${dailyTime} mins)`,
          `${preferenceTaskSet[1]} (${dailyTime} mins)`,
          'Quick reflection & review'
        ],
        difficulty: i <= 7 ? 'easy' : i <= 14 ? 'medium' : 'hard',
        concepts: [`${skill} fundamentals`, 'Daily application'],
        exercises: [`Day ${i} challenge`, 'Personal project progress'],
        estimatedTime: dailyTime,
        aiHint: `Focus on ${learningPreference} learning for optimal retention. Beginner level: build strong foundation first.`
      });
    }
    return { days };
  };

  const skillGrowthData = {
    labels: ['Day 1', 'Day 7', 'Day 14', 'Day 21'],
    datasets: [
      {
        data: [10, 35, 65, 90],
        color: () => colors.primary,
        strokeWidth: 3,
      },
    ],
  };

  const chartConfig = {
    backgroundColor: colors.surface,
    backgroundGradientFrom: colors.surface,
    backgroundGradientTo: colors.surface,
    decimalPlaces: 0,
    color: (opacity = 1) => `rgba(108, 92, 231, ${opacity})`,
    labelColor: () => colors.textSecondary,
    style: {
      borderRadius: borderRadius.lg,
    },
  };

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Progress */}
        <View style={styles.progress}>
          <Text style={[styles.progressText, { color: colors.textSecondary }]}>
            Step 6 of 6
          </Text>
          <View style={[styles.progressBar, { backgroundColor: colors.border }]}>
            <View
              style={[
                styles.progressFill,
                { width: '100%', backgroundColor: colors.success },
              ]}
            />
          </View>
        </View>

        {/* Header */}
        <Animated.View style={[styles.header, { opacity: fadeAnim }]}>
          <Text style={[styles.title, { color: colors.text }]}>
            Why 21 Days?
          </Text>
          <Text style={[styles.subtitle, { color: colors.textSecondary }]}>
            The science behind skill mastery
          </Text>
        </Animated.View>

        {/* Brain Animation */}
        <View style={styles.animation}>
          <BrainAnimation size={160} />
        </View>

        {/* Science Sections */}
        <Card style={styles.scienceCard}>
          <Text style={[styles.scienceTitle, { color: colors.text }]}>
            🔄 The Habit Loop
          </Text>
          <Text style={[styles.scienceText, { color: colors.textSecondary }]}>
            Research shows it takes 21-66 days to form a new habit. The first 21 days 
            establish the neural foundation.
          </Text>
          <View style={styles.habitLoop}>
            <HabitStep number="1" label="Cue" color={colors.primary} />
            <Text style={styles.arrow}>→</Text>
            <HabitStep number="2" label="Routine" color={colors.secondary} />
            <Text style={styles.arrow}>→</Text>
            <HabitStep number="3" label="Reward" color={colors.accent} />
          </View>
        </Card>

        <Card style={styles.scienceCard}>
          <Text style={[styles.scienceTitle, { color: colors.text }]}>
            🧠 Neuroplasticity
          </Text>
          <Text style={[styles.scienceText, { color: colors.textSecondary }]}>
            Your brain physically rewires itself through repeated practice. Daily 
            30-minute sessions create strong neural pathways.
          </Text>
        </Card>

        {/* Growth Curve */}
        <Card style={styles.chartCard}>
          <Text style={[styles.chartTitle, { color: colors.text }]}>
            📈 Your Skill Growth Trajectory
          </Text>
          <Text style={[styles.chartSubtitle, { color: colors.textSecondary }]}>
            Expected mastery progression
          </Text>
          <LineChart
            data={skillGrowthData}
            width={width - spacing.lg * 4}
            height={200}
            chartConfig={chartConfig}
            bezier
            style={styles.chart}
          />
        </Card>

        <Card style={styles.scienceCard}>
          <Text style={[styles.scienceTitle, { color: colors.text }]}>
            ⚡ Compounding Growth
          </Text>
          <Text style={[styles.scienceText, { color: colors.textSecondary }]}>
            Small daily improvements compound exponentially. 1% better each day = 
            37x improvement over a year.
          </Text>
        </Card>

        <Card
          gradient
          gradientColors={colors.gradient.neural}
          style={styles.commitmentCard}
        >
          <Text style={styles.commitmentTitle}>Your 21-Day Commitment</Text>
          <View style={styles.commitmentList}>
            <CommitmentItem text="✓ 30 minutes daily" />
            <CommitmentItem text="✓ AI-adapted roadmap" />
            <CommitmentItem text="✓ Smart recovery if you miss a day" />
            <CommitmentItem text="✓ Science-backed methodology" />
          </View>
          <Text style={styles.commitmentFooter}>
            "Excellence is not an act, but a habit." — Aristotle
          </Text>
        </Card>
      </ScrollView>

      {/* Footer */}
      <View style={styles.footer}>
        <Button
          title="Start My 21-Day Journey"
          onPress={handleStartJourney}
          gradient
          fullWidth
          size="large"
          loading={loading}
        />
      </View>
    </SafeAreaView>
  );
};

const HabitStep = ({ number, label, color }) => (
  <View style={styles.habitStep}>
    <View style={[styles.habitNumber, { backgroundColor: color }]}>
      <Text style={styles.habitNumberText}>{number}</Text>
    </View>
    <Text style={styles.habitLabel}>{label}</Text>
  </View>
);

const CommitmentItem = ({ text }) => (
  <Text style={styles.commitmentItem}>{text}</Text>
);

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
  progress: {
    marginBottom: spacing.xl,
  },
  progressText: {
    fontSize: typography.sizes.sm,
    marginBottom: spacing.sm,
  },
  progressBar: {
    height: 4,
    borderRadius: 2,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
  },
  header: {
    marginBottom: spacing.lg,
  },
  title: {
    fontSize: typography.sizes['3xl'],
    fontWeight: typography.weights.bold,
    lineHeight: typography.sizes['3xl'] * 1.1,
    marginBottom: spacing.md,
  },
  subtitle: {
    fontSize: typography.sizes.base,
    lineHeight: typography.lineHeights.relaxed * typography.sizes.base * 1.2,
  },
  animation: {
    alignItems: 'center',
    marginVertical: spacing.xl,
  },
  scienceCard: {
    marginBottom: spacing.lg,
  },
  scienceTitle: {
    fontSize: typography.sizes.lg,
    fontWeight: typography.weights.bold,
    marginBottom: spacing.sm,
  },
  scienceText: {
    fontSize: typography.sizes.base,
    lineHeight: typography.lineHeights.loose * typography.sizes.base,
  },
  habitLoop: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    alignItems: 'center',
    marginTop: spacing.lg,
  },
  habitStep: {
    alignItems: 'center',
  },
  habitNumber: {
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: spacing.xs,
  },
  habitNumberText: {
    color: '#FFFFFF',
    fontSize: typography.sizes.base,
    fontWeight: typography.weights.bold,
  },
  habitLabel: {
    fontSize: typography.sizes.sm,
    fontWeight: typography.weights.medium,
  },
  arrow: {
    fontSize: typography.sizes.xl,
    color: '#B2BEC3',
  },
  chartCard: {
    marginBottom: spacing.md,
  },
  chartTitle: {
    fontSize: typography.sizes.lg,
    fontWeight: typography.weights.semiBold,
    marginBottom: spacing.xs,
  },
  chartSubtitle: {
    fontSize: typography.sizes.sm,
    marginBottom: spacing.lg,
  },
  chart: {
    marginVertical: spacing.sm,
    borderRadius: borderRadius.md,
  },
  commitmentCard: {
    padding: spacing.lg,
    marginTop: spacing.md,
  },
  commitmentTitle: {
    fontSize: typography.sizes.xl,
    fontWeight: typography.weights.bold,
    color: '#FFFFFF',
    marginBottom: spacing.md,
    textAlign: 'center',
  },
  commitmentList: {
    marginBottom: spacing.lg,
  },
  commitmentItem: {
    fontSize: typography.sizes.base,
    color: '#FFFFFF',
    marginBottom: spacing.sm,
  },
  commitmentFooter: {
    fontSize: typography.sizes.sm,
    color: 'rgba(255, 255, 255, 0.8)',
    fontStyle: 'italic',
    textAlign: 'center',
  },
  footer: {
    padding: spacing.lg,
    borderTopWidth: 1,
    borderTopColor: '#DFE6E9',
  },
});

export default Why21DaysScreen;