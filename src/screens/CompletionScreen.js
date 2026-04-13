import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  SafeAreaView,
  ScrollView,
  Animated,
  Share,
} from 'react-native';
import { useApp } from '../context/AppContext';
import { useUserProgress } from '../context/UserProgressContext';
import { lightColors, darkColors } from '../theme/colors';
import { typography } from '../theme/typography';
import { spacing } from '../theme/spacing';
import Card from '../components/common/Card';
import Button from '../components/common/Button';

const CompletionScreen = ({ navigation }) => {
  const { theme } = useApp();
  const colors = theme === 'light' ? lightColors : darkColors;
  
  const { currentJourney, sessions } = useUserProgress();
  
  const [scaleAnim] = useState(new Animated.Value(0));
  const [fadeAnim] = useState(new Animated.Value(0));

  useEffect(() => {
    Animated.sequence([
      Animated.spring(scaleAnim, {
        toValue: 1,
        tension: 20,
        friction: 7,
        useNativeDriver: true,
      }),
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 800,
        useNativeDriver: true,
      }),
    ]).start();
  }, []);

  const totalTime = sessions.reduce((sum, s) => sum + (s.completionTime || 0), 0);
  const completionRate = (sessions.filter(s => s.completed).length / 21) * 100;
  const avgEnergy = sessions.reduce((sum, s) => sum + (s.energyLevel || 0), 0) / sessions.length;

  const handleShare = async () => {
    try {
      await Share.share({
        message: `I just completed a 21-day mastery journey in ${currentJourney.skill} using 21X Mastery! 🎉\n\nStats:\n✓ ${Math.round(completionRate)}% completion rate\n✓ ${Math.round(totalTime)} minutes invested\n✓ ${sessions.length} days of practice\n\nReady to master your skill?`,
      });
    } catch (error) {
      console.error('Share error:', error);
    }
  };

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Celebration */}
        <Animated.View
          style={[
            styles.celebration,
            { transform: [{ scale: scaleAnim }] },
          ]}
        >
          <Text style={styles.trophy}>🏆</Text>
          <Text style={[styles.congratsTitle, { color: colors.text }]}>
            Congratulations!
          </Text>
          <Text style={[styles.congratsSubtitle, { color: colors.textSecondary }]}>
            You've completed your 21-day journey
          </Text>
        </Animated.View>

        {/* Journey Summary */}
        <Animated.View style={{ opacity: fadeAnim }}>
          <Card
            gradient
            gradientColors={colors.gradient.primary}
            style={styles.summaryCard}
          >
            <Text style={styles.summaryTitle}>Journey Summary</Text>
            <Text style={styles.summarySkill}>{currentJourney.skill}</Text>
            <Text style={styles.summaryGoal}>
              Goal: {currentJourney.goalOutcome}
            </Text>
          </Card>

          {/* Stats */}
          <View style={styles.statsGrid}>
            <CompletionStat
              icon="✅"
              value={`${Math.round(completionRate)}%`}
              label="Completion Rate"
              colors={colors}
            />
            <CompletionStat
              icon="⏱️"
              value={`${Math.round(totalTime)}m`}
              label="Total Time"
              colors={colors}
            />
            <CompletionStat
              icon="⚡"
              value={`${avgEnergy.toFixed(1)}/5`}
              label="Avg Energy"
              colors={colors}
            />
            <CompletionStat
              icon="🔥"
              value={sessions.length}
              label="Days Practiced"
              colors={colors}
            />
          </View>

          {/* Before/After */}
          <Card style={styles.beforeAfterCard}>
            <Text style={[styles.beforeAfterTitle, { color: colors.text }]}>
              Your Transformation
            </Text>
            
            <View style={styles.beforeAfter}>
              <View style={styles.beforeAfterItem}>
                <Text style={[styles.beforeAfterLabel, { color: colors.textSecondary }]}>
                  Day 1
                </Text>
                <Text style={[styles.beforeAfterValue, { color: colors.text }]}>
                  {currentJourney.skillLevel}
                </Text>
              </View>
              
              <Text style={styles.arrow}>→</Text>
              
              <View style={styles.beforeAfterItem}>
                <Text style={[styles.beforeAfterLabel, { color: colors.textSecondary }]}>
                  Day 21
                </Text>
                <Text style={[styles.beforeAfterValue, { color: colors.primary }]}>
                  Proficient
                </Text>
              </View>
            </View>
          </Card>

          {/* Mastery Report */}
          <Card style={styles.reportCard}>
            <Text style={[styles.reportTitle, { color: colors.text }]}>
              📊 Skill Mastery Report
            </Text>
            
            <ReportItem
              label="Knowledge Foundation"
              rating={4.5}
              colors={colors}
            />
            <ReportItem
              label="Practical Application"
              rating={4.2}
              colors={colors}
            />
            <ReportItem
              label="Consistency"
              rating={completionRate / 20}
              colors={colors}
            />
            <ReportItem
              label="Overall Mastery"
              rating={4.3}
              colors={colors}
            />
          </Card>

          {/* Certificate */}
          <Card
            gradient
            gradientColors={colors.gradient.neural}
            style={styles.certificateCard}
          >
            <Text style={styles.certificateTitle}>
              🎓 Certificate of Mastery
            </Text>
            <View style={styles.certificateBorder}>
              <Text style={styles.certificateName}>
                {currentJourney.skill}
              </Text>
              <Text style={styles.certificateDate}>
                Completed on {new Date().toLocaleDateString()}
              </Text>
              <Text style={styles.certificateFooter}>
                21X Mastery Program
              </Text>
            </View>
            <Button
              title="Download Certificate"
              onPress={() => {}}
              variant="outline"
              style={styles.downloadButton}
            />
          </Card>

          {/* Next Steps */}
          <Card style={styles.nextStepsCard}>
            <Text style={[styles.nextStepsTitle, { color: colors.text }]}>
              🚀 What's Next?
            </Text>
            
            <NextStepOption
              icon="📈"
              title="Continue to Advanced Level"
              description="30-day advanced mastery program"
              onPress={() => {}}
              colors={colors}
            />
            <NextStepOption
              icon="🎯"
              title="Start New Skill"
              description="Begin another 21-day journey"
              onPress={() => navigation.navigate('Onboarding')}
              colors={colors}
            />
            <NextStepOption
              icon="🎁"
              title="Share Your Achievement"
              description="Inspire others to start their journey"
              onPress={handleShare}
              colors={colors}
            />
          </Card>

          {/* CTA */}
          <View style={styles.cta}>
            <Button
              title="Start Another Journey"
              onPress={() => navigation.navigate('Onboarding')}
              gradient
              fullWidth
              size="large"
            />
          </View>
        </Animated.View>
      </ScrollView>
    </SafeAreaView>
  );
};

const CompletionStat = ({ icon, value, label, colors }) => (
  <Card style={styles.statCard}>
    <Text style={styles.statIcon}>{icon}</Text>
    <Text style={[styles.statValue, { color: colors.text }]}>
      {value}
    </Text>
    <Text style={[styles.statLabel, { color: colors.textSecondary }]}>
      {label}
    </Text>
  </Card>
);

const ReportItem = ({ label, rating, colors }) => (
  <View style={styles.reportItem}>
    <Text style={[styles.reportLabel, { color: colors.text }]}>
      {label}
    </Text>
    <View style={styles.reportRating}>
      {[1, 2, 3, 4, 5].map((star) => (
        <Text key={star} style={styles.star}>
          {star <= rating ? '⭐' : '☆'}
        </Text>
      ))}
    </View>
  </View>
);

const NextStepOption = ({ icon, title, description, onPress, colors }) => (
  <Card onPress={onPress} style={styles.nextStepOption}>
    <Text style={styles.nextStepIcon}>{icon}</Text>
    <View style={styles.nextStepContent}>
      <Text style={[styles.nextStepTitle, { color: colors.text }]}>
        {title}
      </Text>
      <Text style={[styles.nextStepDescription, { color: colors.textSecondary }]}>
        {description}
      </Text>
    </View>
    <Text style={[styles.nextStepArrow, { color: colors.primary }]}>→</Text>
  </Card>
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
  celebration: {
    alignItems: 'center',
    marginVertical: spacing.xl,
  },
  trophy: {
    fontSize: 80,
    marginBottom: spacing.md,
  },
  congratsTitle: {
    fontSize: typography.sizes['4xl'],
    fontWeight: typography.weights.bold,
    marginBottom: spacing.xs,
  },
  congratsSubtitle: {
    fontSize: typography.sizes.base,
    textAlign: 'center',
  },
  summaryCard: {
    padding: spacing.xl,
    alignItems: 'center',
    marginBottom: spacing.lg,
  },
  summaryTitle: {
    fontSize: typography.sizes.sm,
    color: 'rgba(255, 255, 255, 0.9)',
    marginBottom: spacing.sm,
  },
  summarySkill: {
    fontSize: typography.sizes['3xl'],
    fontWeight: typography.weights.bold,
    color: '#FFFFFF',
    marginBottom: spacing.xs,
    textAlign: 'center',
  },
  summaryGoal: {
    fontSize: typography.sizes.base,
    color: 'rgba(255, 255, 255, 0.9)',
    textAlign: 'center',
  },
  statsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.md,
    marginBottom: spacing.lg,
  },
  statCard: {
    flex: 1,
    minWidth: '45%',
    alignItems: 'center',
    padding: spacing.md,
  },
  statIcon: {
    fontSize: 32,
    marginBottom: spacing.xs,
  },
  statValue: {
    fontSize: typography.sizes['2xl'],
    fontWeight: typography.weights.bold,
    marginBottom: spacing.xs,
  },
  statLabel: {
    fontSize: typography.sizes.xs,
    textAlign: 'center',
  },
  beforeAfterCard: {
    marginBottom: spacing.lg,
  },
  beforeAfterTitle: {
    fontSize: typography.sizes.lg,
    fontWeight: typography.weights.semiBold,
    marginBottom: spacing.lg,
    textAlign: 'center',
  },
  beforeAfter: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    alignItems: 'center',
  },
  beforeAfterItem: {
    alignItems: 'center',
  },
  beforeAfterLabel: {
    fontSize: typography.sizes.sm,
    marginBottom: spacing.xs,
  },
  beforeAfterValue: {
    fontSize: typography.sizes.xl,
    fontWeight: typography.weights.bold,
    textTransform: 'capitalize',
  },
  arrow: {
    fontSize: typography.sizes['2xl'],
    color: '#B2BEC3',
  },
  reportCard: {
    marginBottom: spacing.lg,
  },
  reportTitle: {
    fontSize: typography.sizes.lg,
    fontWeight: typography.weights.semiBold,
    marginBottom: spacing.md,
  },
  reportItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: spacing.sm,
  },
  reportLabel: {
    fontSize: typography.sizes.base,
  },
  reportRating: {
    flexDirection: 'row',
  },
  star: {
    fontSize: typography.sizes.base,
    marginLeft: spacing.xs,
  },
  certificateCard: {
    padding: spacing.xl,
    marginBottom: spacing.lg,
  },
  certificateTitle: {
    fontSize: typography.sizes.xl,
    fontWeight: typography.weights.bold,
    color: '#FFFFFF',
    textAlign: 'center',
    marginBottom: spacing.lg,
  },
  certificateBorder: {
    borderWidth: 3,
    borderColor: 'rgba(255, 255, 255, 0.5)',
    borderRadius: 12,
    padding: spacing.xl,
    marginBottom: spacing.lg,
  },
  certificateName: {
    fontSize: typography.sizes['2xl'],
    fontWeight: typography.weights.bold,
    color: '#FFFFFF',
    textAlign: 'center',
    marginBottom: spacing.md,
  },
  certificateDate: {
    fontSize: typography.sizes.base,
    color: 'rgba(255, 255, 255, 0.9)',
    textAlign: 'center',
    marginBottom: spacing.sm,
  },
  certificateFooter: {
    fontSize: typography.sizes.sm,
    color: 'rgba(255, 255, 255, 0.8)',
    textAlign: 'center',
  },
  downloadButton: {
    borderColor: '#FFFFFF',
  },
  nextStepsCard: {
    marginBottom: spacing.lg,
  },
  nextStepsTitle: {
    fontSize: typography.sizes.lg,
    fontWeight: typography.weights.semiBold,
    marginBottom: spacing.md,
  },
  nextStepOption: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: spacing.md,
    marginBottom: spacing.sm,
  },
  nextStepIcon: {
    fontSize: 32,
    marginRight: spacing.md,
  },
  nextStepContent: {
    flex: 1,
  },
  nextStepTitle: {
    fontSize: typography.sizes.base,
    fontWeight: typography.weights.semiBold,
    marginBottom: spacing.xs,
  },
  nextStepDescription: {
    fontSize: typography.sizes.sm,
  },
  nextStepArrow: {
    fontSize: typography.sizes.xl,
  },
  cta: {
    marginTop: spacing.lg,
  },
});

export default CompletionScreen;