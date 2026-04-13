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
import Card from '../../components/common/Card';

const SkillInputScreen = ({ navigation, route }) => {
  const { theme } = useApp();
  const colors = theme === 'light' ? lightColors : darkColors;
  
  const [skill, setSkill] = useState('');
  const [error, setError] = useState('');

  const suggestedSkills = [
    '🎨 Digital illustration',
    '💻 Web development',
    '🎸 Guitar playing',
    '📸 Photography',
    '✍️ Creative writing',
    '🗣️ Public speaking',
    '🧘 Meditation',
    '📊 Data analysis',
  ];

  const handleContinue = () => {
    if (!skill.trim()) {
      setError('Please enter a skill to master');
      return;
    }

    navigation.navigate('GoalOutcome', {
      ...route.params,
      skill: skill.trim(),
    });
  };

  const selectSuggestedSkill = (suggestedSkill) => {
    const cleanSkill = suggestedSkill.replace(/[^\w\s]/g, '').trim();
    setSkill(cleanSkill);
    setError('');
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
          showsVerticalScrollIndicator={false}
        >
          {/* Progress */}
          <View style={styles.progress}>
            <Text style={[styles.progressText, { color: colors.textSecondary }]}>
              Step 1 of 6
            </Text>
            <View style={[styles.progressBar, { backgroundColor: colors.border }]}>
              <View
                style={[
                  styles.progressFill,
                  { width: '16%', backgroundColor: colors.primary },
                ]}
              />
            </View>
          </View>

          {/* Header */}
          <View style={styles.header}>
            <Text style={[styles.title, { color: colors.text }]}>
              What skill do you want to master?
            </Text>
            <Text style={[styles.subtitle, { color: colors.textSecondary }]}>
              Be specific. The clearer your goal, the better your roadmap.
            </Text>
          </View>

          {/* Input */}
          <Input
            label="Your Skill"
            value={skill}
            onChangeText={(text) => {
              setSkill(text);
              setError('');
            }}
            placeholder="e.g., Master conversational Spanish"
            error={error}
            autoFocus
          />

          {/* Suggestions */}
          <View style={styles.suggestions}>
            <Text style={[styles.suggestionsTitle, { color: colors.textSecondary }]}>
              Popular Skills
            </Text>
            <View style={styles.suggestionsGrid}>
              {suggestedSkills.map((suggested, index) => (
                <Card
                  key={index}
                  onPress={() => selectSuggestedSkill(suggested)}
                  style={styles.suggestionCard}
                >
                  <Text style={[styles.suggestionText, { color: colors.text }]}>
                    {suggested}
                  </Text>
                </Card>
              ))}
            </View>
          </View>
        </ScrollView>

        {/* Footer */}
        <View style={styles.footer}>
          <Button
            title="Continue"
            onPress={handleContinue}
            gradient
            fullWidth
            disabled={!skill.trim()}
          />
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
};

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
  suggestions: {
    marginTop: spacing.xl,
  },
  suggestionsTitle: {
    fontSize: typography.sizes.sm,
    fontWeight: typography.weights.semiBold,
    marginBottom: spacing.md,
  },
  suggestionsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  suggestionCard: {
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.md,
  },
  suggestionText: {
    fontSize: typography.sizes.sm,
  },
  footer: {
    padding: spacing.lg,
    borderTopWidth: 1,
    borderTopColor: '#DFE6E9',
  },
});

export default SkillInputScreen;