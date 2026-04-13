import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  SafeAreaView,
  ScrollView,
} from 'react-native';
import { useApp } from '../context/AppContext';
import { useUserProgress } from '../context/UserProgressContext';
import { lightColors, darkColors } from '../theme/colors';
import { typography } from '../theme/typography';
import { spacing } from '../theme/spacing';
import Card from '../components/common/Card';
import Button from '../components/common/Button';
import BrainAnimation from '../components/BrainAnimation';

const RecoveryModeScreen = ({ navigation, route }) => {
  const { theme } = useApp();
  const colors = theme === 'light' ? lightColors : darkColors;
  
  const { mode } = route.params || { mode: 'CATCH_UP' };

  const getModeConfig = () => {
    switch (mode) {
      case 'MOMENTUM_RESET':
        return {
          title: 'Momentum Reset Mode',
          icon: '🔄',
          description: 'Let\'s rebuild your learning momentum together',
          color: colors.error,
        };
      case 'COMPRESS':
        return {
          title: 'Compression Mode',
          icon: '⚡',
          description: 'We\'ll streamline your roadmap to get you back on track',
          color: colors.warning,
        };
      default:
        return {
          title: '24-Hour Catch-Up',
          icon: '⏰',
          description: 'You have 24 hours to catch up. You\'ve got this!',
          color: colors.info,
        };
    }
  };

  const config = getModeConfig();

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Header */}
        <View style={styles.header}>
          <Text style={styles.icon}>{config.icon}</Text>
          <Text style={[styles.title, { color: colors.text }]}>
            {config.title}
          </Text>
          <Text style={[styles.description, { color: colors.textSecondary }]}>
            {config.description}
          </Text>
        </View>

        {/* Brain Animation */}
        <View style={styles.animation}>
          <BrainAnimation size={140} />
        </View>

        {/* Lesson Card */}
        {mode === 'MOMENTUM_RESET' && (
          <Card style={styles.lessonCard}>
            <Text style={[styles.lessonTitle, { color: colors.text }]}>
              The Science of Momentum
            </Text>
            <Text style={[styles.lessonText, { color: colors.textSecondary }]}>
              Missing a few days doesn't erase your progress. Your brain has already 
              formed new neural pathways. The key is to restart with compassion, not guilt.
            </Text>
            
            <View style={styles.lessonPoints}>
              <LessonPoint
                text="Skill retention remains for 72 hours"
                colors={colors}
              />
              <LessonPoint
                text="One missed day ≠ starting over"
                colors={colors}
              />
              <LessonPoint
                text="Consistent restart > perfect streak"
                colors={colors}
              />
            </View>
          </Card>
        )}

        {/* Action Plan */}
        <Card
          gradient
          gradientColors={[config.color, colors.primary]}
          style={styles.actionCard}
        >
          <Text style={styles.actionTitle}>Your Recovery Plan</Text>
          
          {mode === 'CATCH_UP' && (
            <>
              <ActionStep
                number="1"
                text="Complete today's session within 24 hours"
              />
              <ActionStep
                number="2"
                text="Set a specific time reminder"
              />
              <ActionStep
                number="3"
                text="Prepare your learning space now"
              />
            </>
          )}

          {mode === 'COMPRESS' && (
            <>
              <ActionStep
                number="1"
                text="Next session simplified to essentials only"
              />
              <ActionStep
                number="2"
                text="Focus on core concepts (20 minutes)"
              />
              <ActionStep
                number="3"
                text="Quick review, no pressure"
              />
            </>
          )}

          {mode === 'MOMENTUM_RESET' && (
            <>
              <ActionStep
                number="1"
                text="Start with just 15 minutes today"
              />
              <ActionStep
                number="2"
                text="Review what you've already learned"
              />
              <ActionStep
                number="3"
                text="Rebuild with gentle progression"
              />
            </>
          )}
        </Card>

        {/* Motivation */}
        <Card style={styles.motivationCard}>
          <Text style={[styles.motivationText, { color: colors.text }]}>
            "Success is not final, failure is not fatal: it is the courage to 
            continue that counts."
          </Text>
          <Text style={[styles.motivationAuthor, { color: colors.textSecondary }]}>
            — Winston Churchill
          </Text>
        </Card>

        {/* CTA */}
        <View style={styles.cta}>
          <Button
            title={mode === 'MOMENTUM_RESET' ? "Let's Restart" : "Continue Journey"}
            onPress={() => navigation.goBack()}
            gradient
            fullWidth
            size="large"
          />
          <Button
            title="Talk to AI Coach"
            onPress={() => navigation.navigate('AICoach')}
            variant="outline"
            fullWidth
            style={styles.coachButton}
          />
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};

const LessonPoint = ({ text, colors }) => (
  <View style={styles.lessonPoint}>
    <Text style={[styles.bullet, { color: colors.primary }]}>✓</Text>
    <Text style={[styles.lessonPointText, { color: colors.textSecondary }]}>
      {text}
    </Text>
  </View>
);

const ActionStep = ({ number, text }) => (
  <View style={styles.actionStep}>
    <View style={styles.actionNumber}>
      <Text style={styles.actionNumberText}>{number}</Text>
    </View>
    <Text style={styles.actionText}>{text}</Text>
  </View>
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
  header: {
    alignItems: 'center',
    marginBottom: spacing.xl,
  },
  icon: {
    fontSize: 64,
    marginBottom: spacing.md,
  },
  title: {
    fontSize: typography.sizes['3xl'],
    fontWeight: typography.weights.bold,
    textAlign: 'center',
    marginBottom: spacing.sm,
  },
  description: {
    fontSize: typography.sizes.base,
    textAlign: 'center',
    lineHeight: typography.lineHeights.relaxed * typography.sizes.base,
  },
  animation: {
    alignItems: 'center',
    marginVertical: spacing.xl,
  },
  lessonCard: {
    marginBottom: spacing.lg,
  },
  lessonTitle: {
    fontSize: typography.sizes.xl,
    fontWeight: typography.weights.bold,
    marginBottom: spacing.md,
  },
  lessonText: {
    fontSize: typography.sizes.base,
    lineHeight: typography.lineHeights.relaxed * typography.sizes.base,
    marginBottom: spacing.md,
  },
  lessonPoints: {
    marginTop: spacing.md,
  },
  lessonPoint: {
    flexDirection: 'row',
    marginBottom: spacing.sm,
  },
  bullet: {
    fontSize: typography.sizes.base,
    marginRight: spacing.sm,
    fontWeight: typography.weights.bold,
  },
  lessonPointText: {
    flex: 1,
    fontSize: typography.sizes.base,
  },
  actionCard: {
    padding: spacing.xl,
    marginBottom: spacing.lg,
  },
  actionTitle: {
    fontSize: typography.sizes.xl,
    fontWeight: typography.weights.bold,
    color: '#FFFFFF',
    marginBottom: spacing.lg,
    textAlign: 'center',
  },
  actionStep: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: spacing.md,
  },
  actionNumber: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: 'rgba(255, 255, 255, 0.3)',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: spacing.md,
  },
  actionNumberText: {
    color: '#FFFFFF',
    fontSize: typography.sizes.base,
    fontWeight: typography.weights.bold,
  },
  actionText: {
    flex: 1,
    color: '#FFFFFF',
    fontSize: typography.sizes.base,
    lineHeight: typography.lineHeights.normal * typography.sizes.base,
  },
  motivationCard: {
    marginBottom: spacing.lg,
    padding: spacing.lg,
    backgroundColor: 'rgba(108, 92, 231, 0.05)',
  },
  motivationText: {
    fontSize: typography.sizes.base,
    fontStyle: 'italic',
    lineHeight: typography.lineHeights.relaxed * typography.sizes.base,
    marginBottom: spacing.sm,
  },
  motivationAuthor: {
    fontSize: typography.sizes.sm,
    textAlign: 'right',
  },
  cta: {
    gap: spacing.md,
  },
  coachButton: {
    marginTop: spacing.sm,
  },
});

export default RecoveryModeScreen;