import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  SafeAreaView,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
} from 'react-native';
import { useApp } from '../../context/AppContext';
import { lightColors, darkColors } from '../../theme/colors';
import { typography } from '../../theme/typography';
import { spacing } from '../../theme/spacing';
import Input from '../../components/common/Input';
import Button from '../../components/common/Button';

const GoalOutcomeScreen = ({ navigation, route }) => {
  const { theme } = useApp();
  const colors = theme === 'light' ? lightColors : darkColors;
  
  const [goalOutcome, setGoalOutcome] = useState('');
  const [error, setError] = useState('');

  const handleContinue = () => {
    if (!goalOutcome.trim()) {
      setError('Please describe your desired outcome');
      return;
    }

    navigation.navigate('SkillLevel', {
      ...route.params,
      goalOutcome: goalOutcome.trim(),
    });
  };

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={styles.keyboardView}
      >
        <ScrollView
          style={styles.scrollView}
          contentContainerStyle={styles.scrollContent}
        >
          {/* Progress */}
          <View style={styles.progress}>
            <Text style={[styles.progressText, { color: colors.textSecondary }]}>
              Step 2 of 6
            </Text>
            <View style={[styles.progressBar, { backgroundColor: colors.border }]}>
              <View
                style={[
                  styles.progressFill,
                  { width: '33%', backgroundColor: colors.primary },
                ]}
              />
            </View>
          </View>

          {/* Header */}
          <View style={styles.header}>
            <Text style={[styles.title, { color: colors.text }]}>
              What's your goal outcome?
            </Text>
            <Text style={[styles.subtitle, { color: colors.textSecondary }]}>
              Describe what success looks like after 21 days
            </Text>
          </View>

          {/* Input */}
          <Input
            label="Your Goal"
            value={goalOutcome}
            onChangeText={(text) => {
              setGoalOutcome(text);
              setError('');
            }}
            placeholder="e.g., Confidently present ideas in team meetings"
            multiline
            numberOfLines={4}
            error={error}
            autoFocus
          />

          {/* Examples */}
          <View style={styles.examples}>
            <Text style={[styles.examplesTitle, { color: colors.textSecondary }]}>
              💡 Good examples:
            </Text>
            <ExampleItem
              text="Play 3 songs on guitar from memory"
              colors={colors}
            />
            <ExampleItem
              text="Write a 1000-word article daily"
              colors={colors}
            />
            <ExampleItem
              text="Have a 5-minute conversation in Spanish"
              colors={colors}
            />
          </View>
        </ScrollView>

        {/* Footer */}
        <View style={styles.footer}>
          <Button
            title="Continue"
            onPress={handleContinue}
            gradient
            fullWidth
            disabled={!goalOutcome.trim()}
          />
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
};

const ExampleItem = ({ text, colors }) => (
  <View style={styles.exampleItem}>
    <Text style={styles.exampleBullet}>•</Text>
    <Text style={[styles.exampleText, { color: colors.textSecondary }]}>
      {text}
    </Text>
  </View>
);

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  keyboardView: {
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
  examples: {
    marginTop: spacing.xl,
    padding: spacing.md,
    backgroundColor: 'rgba(108, 92, 231, 0.05)',
    borderRadius: 12,
  },
  examplesTitle: {
    fontSize: typography.sizes.sm,
    fontWeight: typography.weights.semiBold,
    marginBottom: spacing.sm,
  },
  exampleItem: {
    flexDirection: 'row',
    marginTop: spacing.xs,
  },
  exampleBullet: {
    marginRight: spacing.sm,
    color: '#6C5CE7',
  },
  exampleText: {
    flex: 1,
    fontSize: typography.sizes.sm,
  },
  footer: {
    padding: spacing.lg,
    borderTopWidth: 1,
    borderTopColor: '#DFE6E9',
  },
});

export default GoalOutcomeScreen;