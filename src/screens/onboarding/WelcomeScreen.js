import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  SafeAreaView,
  StatusBar,
  TouchableOpacity,
} from 'react-native';
import LinearGradient from 'react-native-linear-gradient';
import { useApp } from '../../context/AppContext';
import { lightColors, darkColors } from '../../theme/colors';
import { typography } from '../../theme/typography';
import { spacing } from '../../theme/spacing';
import Button from '../../components/common/Button';
import BrainAnimation from '../../components/BrainAnimation';

const WelcomeScreen = ({ navigation }) => {
  const { theme } = useApp();
  const colors = theme === 'light' ? lightColors : darkColors;

  const handleStartJourney = () => {
    navigation.navigate('SkillInput');
  };

  const handleSignIn = () => {
    navigation.navigate('Auth', { screen: 'SignIn' });
  };

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
      <StatusBar barStyle={theme === 'light' ? 'dark-content' : 'light-content'} />
      
      <LinearGradient
        colors={colors.gradient.primary}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={styles.gradientHeader}
      >
        <BrainAnimation size={180} />
      </LinearGradient>

      <View style={styles.content}>
        <Text style={[styles.title, { color: colors.text }]}>
          Welcome to 21X Mastery
        </Text>
        
        <Text style={[styles.subtitle, { color: colors.textSecondary }]}>
          Master any skill in 21 days with AI-powered adaptive learning
        </Text>

        <View style={styles.features}>
          <Feature
            icon="🎯"
            title="Personalized Roadmap"
            description="AI creates your custom 21-day plan"
            colors={colors}
          />
          <Feature
            icon="🧠"
            title="NeuroSync Engine™"
            description="Adapts to your learning patterns"
            colors={colors}
          />
          <Feature
            icon="📈"
            title="Smart Analytics"
            description="Track your mastery journey"
            colors={colors}
          />
          <Feature
            icon="💰"
            title="Earn While Teaching"
            description="Share your expertise and get paid"
            colors={colors}
          />
        </View>
      </View>

      <View style={styles.footer}>
        <Button
          title="Start Your Journey"
          onPress={handleStartJourney}
          gradient
          fullWidth
          size="large"
        />
        
        <TouchableOpacity
          onPress={handleSignIn}
          style={styles.signInPrompt}
        >
          <Text style={[styles.signInText, { color: colors.textSecondary }]}>
            Already have an account?{' '}
            <Text style={[styles.signInLink, { color: colors.primary }]}>
              Sign In
            </Text>
          </Text>
        </TouchableOpacity>
        
        <Text style={[styles.disclaimer, { color: colors.textTertiary }]}>
          Just 30 minutes a day • Science-backed • Elite performance
        </Text>
      </View>
    </SafeAreaView>
  );
};

const Feature = ({ icon, title, description, colors }) => (
  <View style={styles.feature}>
    <Text style={styles.featureIcon}>{icon}</Text>
    <View style={styles.featureContent}>
      <Text style={[styles.featureTitle, { color: colors.text }]}>
        {title}
      </Text>
      <Text style={[styles.featureDescription, { color: colors.textSecondary }]}>
        {description}
      </Text>
    </View>
  </View>
);

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  gradientHeader: {
    height: 280,
    justifyContent: 'center',
    alignItems: 'center',
  },
  content: {
    flex: 1,
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.xl,
  },
  title: {
    fontSize: typography.sizes['3xl'],
    fontWeight: typography.weights.bold,
    textAlign: 'center',
    marginBottom: spacing.lg,
    lineHeight: typography.sizes['3xl'] * 1.1,
  },
  subtitle: {
    fontSize: typography.sizes.base,
    textAlign: 'center',
    lineHeight: (typography.lineHeights.relaxed * typography.sizes.base) * 1.4,
    marginBottom: spacing.xl * 1.2,
  },
  features: {
    gap: spacing.xl,
  },
  feature: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  featureIcon: {
    fontSize: 40,
    marginRight: spacing.md,
  },
  featureContent: {
    flex: 1,
  },
  featureTitle: {
    fontSize: typography.sizes.lg,
    fontWeight: typography.weights.semiBold,
    lineHeight: typography.sizes.lg * 1.3,
    marginBottom: spacing.sm,
  },
  featureDescription: {
    fontSize: typography.sizes.sm,
    lineHeight: (typography.lineHeights.normal * typography.sizes.sm) * 1.4,
  },
  footer: {
    paddingHorizontal: spacing.lg,
    paddingBottom: spacing.xl,
  },
  signInPrompt: {
    alignItems: 'center',
    marginTop: spacing.lg,
    paddingVertical: spacing.md,
  },
  signInText: {
    fontSize: typography.sizes.base,
  },
  signInLink: {
    fontWeight: typography.weights.semiBold,
  },
  disclaimer: {
    fontSize: typography.sizes.xs,
    textAlign: 'center',
    marginTop: spacing.md,
  },
});

export default WelcomeScreen;