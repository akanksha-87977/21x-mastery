import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  SafeAreaView,
  ScrollView,
  TouchableOpacity,
} from 'react-native';
import { useApp } from '../../context/AppContext';
import { lightColors, darkColors } from '../../theme/colors';
import { typography } from '../../theme/typography';
import { spacing, borderRadius } from '../../theme/spacing';
import { SKILL_LEVELS } from '../../utils/constants';
import Button from '../../components/common/Button';
import Card from '../../components/common/Card';

const SkillLevelScreen = ({ navigation, route }) => {
  const { theme } = useApp();
  const colors = theme === 'light' ? lightColors : darkColors;
  
  const [selectedLevel, setSelectedLevel] = useState(null);

  const handleContinue = () => {
    if (!selectedLevel) return;

    navigation.navigate('LearningPreference', {
      ...route.params,
      skillLevel: selectedLevel,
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
            Step 3 of 6
          </Text>
          <View style={[styles.progressBar, { backgroundColor: colors.border }]}>
            <View
              style={[
                styles.progressFill,
                { width: '50%', backgroundColor: colors.primary },
              ]}
            />
          </View>
        </View>

        {/* Header */}
        <View style={styles.header}>
          <Text style={[styles.title, { color: colors.text }]}>
            What's your current level?
          </Text>
          <Text style={[styles.subtitle, { color: colors.textSecondary }]}>
            This helps us create the perfect starting point
          </Text>
        </View>

        {/* Skill Levels */}
        <View style={styles.levels}>
          {SKILL_LEVELS.map((level) => (
            <TouchableOpacity
              key={level.id}
              onPress={() => setSelectedLevel(level.id)}
              activeOpacity={0.8}
            >
              <Card
                style={[
                  styles.levelCard,
                  selectedLevel === level.id && {
                    borderWidth: 3,
                    borderColor: colors.primary,
                  },
                ]}
              >
                <View style={styles.levelHeader}>
                  <Text style={[styles.levelLabel, { color: colors.text }]}>
                    {level.label}
                  </Text>
                  {selectedLevel === level.id && (
                    <View
                      style={[
                        styles.checkmark,
                        { backgroundColor: colors.primary },
                      ]}
                    >
                      <Text style={styles.checkmarkText}>✓</Text>
                    </View>
                  )}
                </View>
                <Text style={[styles.levelDescription, { color: colors.textSecondary }]}>
                  {level.description}
                </Text>
              </Card>
            </TouchableOpacity>
          ))}
        </View>
      </ScrollView>

      {/* Footer */}
      <View style={styles.footer}>
        <Button
          title="Continue"
          onPress={handleContinue}
          gradient
          fullWidth
          disabled={!selectedLevel}
        />
      </View>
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
  levels: {
    gap: spacing.md,
  },
  levelCard: {
    padding: spacing.lg,
  },
  levelHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.sm,
  },
  levelLabel: {
    fontSize: typography.sizes.xl,
    fontWeight: typography.weights.bold,
  },
  levelDescription: {
    fontSize: typography.sizes.base,
  },
  checkmark: {
    width: 28,
    height: 28,
    borderRadius: 14,
    justifyContent: 'center',
    alignItems: 'center',
  },
  checkmarkText: {
    color: '#FFFFFF',
    fontSize: typography.sizes.sm,
    fontWeight: typography.weights.bold,
  },
  footer: {
    padding: spacing.lg,
    borderTopWidth: 1,
    borderTopColor: '#DFE6E9',
  },
});

export default SkillLevelScreen;