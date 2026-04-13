import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  SafeAreaView,
  ScrollView,
} from 'react-native';
import { useApp } from '../../context/AppContext';
import { lightColors, darkColors } from '../../theme/colors';
import { typography } from '../../theme/typography';
import { spacing } from '../../theme/spacing';
import Button from '../../components/common/Button';
import Card from '../../components/common/Card';

const TimeCommitmentScreen = ({ navigation, route }) => {
  const { theme } = useApp();
  const colors = theme === 'light' ? lightColors : darkColors;
  
  const [dailyTime] = useState(30); // Fixed at 30 minutes

  const handleContinue = () => {
    console.log('🔥 TimeCommitment handleContinue called!');
    console.log('route.params:', route.params);
    console.log('navigation:', navigation);
    alert('Button pressed! Navigating to Why21Days...');
    navigation.navigate('Why21Days', {
      ...route.params,
      dailyTime,
    });
  };

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
      >
        {/* Progress */}
        <View style={styles.progress}>
          <Text style={[styles.progressText, { color: colors.textSecondary }]}>
            Step 5 of 6
          </Text>
          <View style={[styles.progressBar, { backgroundColor: colors.border }]}>
            <View
              style={[
                styles.progressFill,
                { width: '83%', backgroundColor: colors.primary },
              ]}
            />
          </View>
        </View>

        {/* Header */}
        <View style={styles.header}>
          <Text style={[styles.title, { color: colors.text }]}>
            Your daily commitment
          </Text>
          <Text style={[styles.subtitle, { color: colors.textSecondary }]}>
            Optimized for maximum retention and minimal burnout
          </Text>
        </View>

        {/* Time Display */}
        <Card
          gradient
          gradientColors={colors.gradient.primary}
          style={styles.timeCard}
        >
          <Text style={styles.timeNumber}>30</Text>
          <Text style={styles.timeLabel}>Minutes Per Day</Text>
          <Text style={styles.timeDescription}>
            Science-backed optimal learning duration
          </Text>
        </Card>

        {/* Benefits */}
        <View style={styles.benefits}>
          <Text style={[styles.benefitsTitle, { color: colors.text }]}>
            Why 30 minutes?
          </Text>
          
          <BenefitItem
            icon="🧠"
            title="Peak Focus Window"
            description="Maximizes concentration before mental fatigue"
            colors={colors}
          />
          <BenefitItem
            icon="💡"
            title="Optimal Retention"
            description="Perfect for deep learning and skill encoding"
            colors={colors}
          />
          <BenefitItem
            icon="🔄"
            title="Sustainable Habit"
            description="Easy to maintain for 21 days straight"
            colors={colors}
          />
          <BenefitItem
            icon="⚡"
            title="Prevents Burnout"
            description="Short enough to stay energized and motivated"
            colors={colors}
          />
        </View>

        {/* Research Note */}
        <Card style={styles.researchNote}>
          <Text style={[styles.researchTitle, { color: colors.text }]}>
            📚 Research-Backed
          </Text>
          <Text style={[styles.researchText, { color: colors.textSecondary }]}>
            Studies show 25-30 minute focused sessions (Pomodoro technique) yield 
            the highest productivity and retention rates.
          </Text>
        </Card>
      </ScrollView>

      {/* Footer */}
      <View style={styles.footer}>
        <Button
          title="I'm Ready!"
          onPress={handleContinue}
          gradient={false}
          fullWidth
        />
        <Button
          title="DEBUG DIRECT"
          onPress={() => {
            alert('Direct call!');
            handleContinue();
          }}
          variant="outline"
          fullWidth
          style={{ marginTop: 10 }}
        />
      </View>
    </SafeAreaView>
  );
};

const BenefitItem = ({ icon, title, description, colors }) => (
  <View style={styles.benefitItem}>
    <Text style={styles.benefitIcon}>{icon}</Text>
    <View style={styles.benefitContent}>
      <Text style={[styles.benefitTitle, { color: colors.text }]}>
        {title}
      </Text>
      <Text style={[styles.benefitDescription, { color: colors.textSecondary }]}>
        {description}
      </Text>
    </View>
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
    marginBottom: spacing.xl,
  },
  title: {
    fontSize: typography.sizes['2xl'],
    fontWeight: typography.weights.bold,
    marginBottom: spacing.sm,
  },
  subtitle: {
    fontSize: typography.sizes.base,
    lineHeight: typography.lineHeights.relaxed * typography.sizes.base,
  },
  timeCard: {
    alignItems: 'center',
    paddingVertical: spacing['3xl'],
    marginBottom: spacing.xl,
  },
  timeNumber: {
    fontSize: typography.sizes['6xl'],
    fontWeight: typography.weights.bold,
    color: '#FFFFFF',
  },
  timeLabel: {
    fontSize: typography.sizes.lg,
    fontWeight: typography.weights.semiBold,
    color: '#FFFFFF',
    marginTop: spacing.sm,
  },
  timeDescription: {
    fontSize: typography.sizes.sm,
    color: 'rgba(255, 255, 255, 0.9)',
    marginTop: spacing.xs,
  },
  benefits: {
    marginBottom: spacing.xl,
  },
  benefitsTitle: {
    fontSize: typography.sizes.xl,
    fontWeight: typography.weights.bold,
    marginBottom: spacing.md,
  },
  benefitItem: {
    flexDirection: 'row',
    marginBottom: spacing.md,
  },
  benefitIcon: {
    fontSize: 32,
    marginRight: spacing.md,
  },
  benefitContent: {
    flex: 1,
  },
  benefitTitle: {
    fontSize: typography.sizes.base,
    fontWeight: typography.weights.semiBold,
    marginBottom: spacing.xs,
  },
  benefitDescription: {
    fontSize: typography.sizes.sm,
    lineHeight: typography.lineHeights.normal * typography.sizes.sm,
  },
  researchNote: {
    backgroundColor: 'rgba(108, 92, 231, 0.05)',
    padding: spacing.md,
  },
  researchTitle: {
    fontSize: typography.sizes.base,
    fontWeight: typography.weights.semiBold,
    marginBottom: spacing.xs,
  },
  researchText: {
    fontSize: typography.sizes.sm,
    lineHeight: typography.lineHeights.relaxed * typography.sizes.sm,
  },
  footer: {
    padding: spacing.lg,
    borderTopWidth: 1,
    borderTopColor: '#DFE6E9',
  },
});

export default TimeCommitmentScreen;