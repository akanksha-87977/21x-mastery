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
import { spacing } from '../../theme/spacing';
import { LEARNING_PREFERENCES } from '../../utils/constants';
import Button from '../../components/common/Button';
import Card from '../../components/common/Card';

const LearningPreferenceScreen = ({ navigation, route }) => {
  const { theme } = useApp();
  const colors = theme === 'light' ? lightColors : darkColors;
  
  const [selectedPreference, setSelectedPreference] = useState(null);

  const handleContinue = () => {
    if (!selectedPreference) return;

    navigation.navigate('TimeCommitment', {
      ...route.params,
      learningPreference: selectedPreference,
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
            Step 4 of 6
          </Text>
          <View style={[styles.progressBar, { backgroundColor: colors.border }]}>
            <View
              style={[
                styles.progressFill,
                { width: '67%', backgroundColor: colors.primary },
              ]}
            />
          </View>
        </View>

        {/* Header */}
        <View style={styles.header}>
          <Text style={[styles.title, { color: colors.text }]}>
            How do you learn best?
          </Text>
          <Text style={[styles.subtitle, { color: colors.textSecondary }]}>
            We'll tailor your roadmap to match your style
          </Text>
        </View>

        {/* Learning Preferences */}
        <View style={styles.preferences}>
          {LEARNING_PREFERENCES.map((preference) => (
            <TouchableOpacity
              key={preference.id}
              onPress={() => setSelectedPreference(preference.id)}
              activeOpacity={0.8}
            >
              <Card
                style={[
                  styles.preferenceCard,
                  selectedPreference === preference.id && {
                    borderWidth: 3,
                    borderColor: colors.primary,
                  },
                ]}
              >
                <Text style={styles.preferenceIcon}>{preference.icon}</Text>
                <Text style={[styles.preferenceLabel, { color: colors.text }]}>
                  {preference.label}
                </Text>
                <Text style={[styles.preferenceDescription, { color: colors.textSecondary }]}>
                  {preference.description}
                </Text>
                {selectedPreference === preference.id && (
                  <View
                    style={[
                      styles.selectedBadge,
                      { backgroundColor: colors.primary },
                    ]}
                  >
                    <Text style={styles.selectedText}>Selected ✓</Text>
                  </View>
                )}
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
          disabled={!selectedPreference}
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
  preferences: {
    gap: spacing.md,
  },
  preferenceCard: {
    padding: spacing.lg,
    alignItems: 'center',
  },
  preferenceIcon: {
    fontSize: 48,
    marginBottom: spacing.md,
  },
  preferenceLabel: {
    fontSize: typography.sizes.xl,
    fontWeight: typography.weights.bold,
    marginBottom: spacing.xs,
  },
  preferenceDescription: {
    fontSize: typography.sizes.sm,
    textAlign: 'center',
  },
  selectedBadge: {
    marginTop: spacing.md,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs,
    borderRadius: 20,
  },
  selectedText: {
    color: '#FFFFFF',
    fontSize: typography.sizes.sm,
    fontWeight: typography.weights.semiBold,
  },
  footer: {
    padding: spacing.lg,
    borderTopWidth: 1,
    borderTopColor: '#DFE6E9',
  },
});

export default LearningPreferenceScreen;