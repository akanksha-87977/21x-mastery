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
import firebaseService from '../../services/firebase';
import Input from '../../components/common/Input';
import Button from '../../components/common/Button';
import Card from '../../components/common/Card';

const ProfileSetupScreen = ({ navigation, route }) => {
  const { theme, completeOnboarding } = useApp();
  const colors = theme === 'light' ? lightColors : darkColors;
  
  const { userId, email, name } = route.params;

  const [formData, setFormData] = useState({
    bio: '',
    skillsToSell: '',
    skillsToLearn: '',
  });
  const [loading, setLoading] = useState(false);

  const handleComplete = async () => {
    try {
      setLoading(true);

      // Parse skills
      const skillsToSellArray = formData.skillsToSell
        .split(',')
        .map(s => s.trim())
        .filter(s => s.length > 0);

      const skillsToLearnArray = formData.skillsToLearn
        .split(',')
        .map(s => s.trim())
        .filter(s => s.length > 0);

      // Create profile
      const profileData = {
        name,
        email,
        bio: formData.bio,
        skillsToSell: skillsToSellArray,
        skillsToLearn: skillsToLearnArray,
      };

      await firebaseService.createUserProfile(userId, profileData);

      // Complete onboarding
      await completeOnboarding({
        userId,
        ...profileData,
      });

      // Navigate to onboarding to start a journey
      navigation.reset({
        index: 0,
        routes: [{ name: 'Onboarding' }],
      });

    } catch (error) {
      console.error('Profile setup error:', error);
      alert('Error setting up profile. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleSkipForNow = async () => {
    try {
      setLoading(true);

      await firebaseService.createUserProfile(userId, {
        name,
        email,
        bio: '',
        skillsToSell: [],
        skillsToLearn: [],
      });

      await completeOnboarding({
        userId,
        name,
        email,
        skillsToSell: [],
        skillsToLearn: [],
      });

      // Navigate to onboarding to start a journey
      navigation.reset({
        index: 0,
        routes: [{ name: 'Onboarding' }],
      });
    } catch (error) {
      console.error('Skip error:', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Header */}
        <View style={styles.header}>
          <Text style={[styles.title, { color: colors.text }]}>
            Complete Your Profile
          </Text>
          <Text style={[styles.subtitle, { color: colors.textSecondary }]}>
            Tell us about yourself and your skills
          </Text>
        </View>

        {/* Bio */}
        <Input
          label="About You (Optional)"
          value={formData.bio}
          onChangeText={(text) => setFormData({ ...formData, bio: text })}
          placeholder="I'm a passionate developer who loves teaching..."
          multiline
          numberOfLines={4}
        />

        {/* Skills to Sell */}
        <Card style={styles.skillCard}>
          <Text style={[styles.skillTitle, { color: colors.text }]}>
            💼 Skills You Can Teach
          </Text>
          <Text style={[styles.skillDescription, { color: colors.textSecondary }]}>
            What can you teach others? (comma separated)
          </Text>
          <Input
            value={formData.skillsToSell}
            onChangeText={(text) => setFormData({ ...formData, skillsToSell: text })}
            placeholder="JavaScript, React, Node.js"
            style={{ marginTop: spacing.sm }}
          />
          <Text style={[styles.hint, { color: colors.textTertiary }]}>
            💡 These skills will appear in the marketplace
          </Text>
        </Card>

        {/* Skills to Learn */}
        <Card style={styles.skillCard}>
          <Text style={[styles.skillTitle, { color: colors.text }]}>
            🎯 Skills You Want to Learn
          </Text>
          <Text style={[styles.skillDescription, { color: colors.textSecondary }]}>
            What do you want to master? (comma separated)
          </Text>
          <Input
            value={formData.skillsToLearn}
            onChangeText={(text) => setFormData({ ...formData, skillsToLearn: text })}
            placeholder="Python, Machine Learning, Design"
            style={{ marginTop: spacing.sm }}
          />
          <Text style={[styles.hint, { color: colors.textTertiary }]}>
            💡 We'll suggest relevant courses and experts
          </Text>
        </Card>

        {/* Actions */}
        <Button
          title="Complete Setup"
          onPress={handleComplete}
          gradient
          fullWidth
          size="large"
          loading={loading}
          style={styles.completeButton}
        />

        <TouchableOpacity onPress={handleSkipForNow} style={styles.skipButton}>
          <Text style={[styles.skipText, { color: colors.textSecondary }]}>
            Skip for now
          </Text>
        </TouchableOpacity>
      </ScrollView>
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
    marginBottom: spacing.xl,
  },
  title: {
    fontSize: typography.sizes['2xl'],
    fontWeight: typography.weights.bold,
    marginBottom: spacing.xs,
  },
  subtitle: {
    fontSize: typography.sizes.base,
  },
  skillCard: {
    marginBottom: spacing.lg,
  },
  skillTitle: {
    fontSize: typography.sizes.lg,
    fontWeight: typography.weights.semiBold,
    marginBottom: spacing.xs,
  },
  skillDescription: {
    fontSize: typography.sizes.sm,
    marginBottom: spacing.sm,
  },
  hint: {
    fontSize: typography.sizes.xs,
    marginTop: spacing.xs,
  },
  completeButton: {
    marginTop: spacing.lg,
  },
  skipButton: {
    alignItems: 'center',
    paddingVertical: spacing.md,
    marginTop: spacing.md,
  },
  skipText: {
    fontSize: typography.sizes.base,
  },
});

export default ProfileSetupScreen;