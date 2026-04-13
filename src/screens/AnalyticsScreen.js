import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  SafeAreaView,
  ScrollView,
  Dimensions,
} from 'react-native';
import { LineChart, BarChart } from 'react-native-chart-kit';
import { useApp } from '../context/AppContext';
import { useUserProgress } from '../context/UserProgressContext';
import { lightColors, darkColors } from '../theme/colors';
import { typography } from '../theme/typography';
import { spacing, borderRadius } from '../theme/spacing';
import Card from '../components/common/Card';
import { format } from 'date-fns';

const { width } = Dimensions.get('window');

const AnalyticsScreen = () => {
  const { theme } = useApp();
  const colors = theme === 'light' ? lightColors : darkColors;
  
  const { sessions, currentJourney, getCurrentDay } = useUserProgress();

  const chartWidth = width - spacing.lg * 4;

  // Prepare consistency data
  const consistencyData = {
    labels: sessions.slice(-7).map(s => format(new Date(s.date), 'EEE')),
    datasets: [
      {
        data: sessions.slice(-7).map(s => s.completed ? 1 : 0),
      },
    ],
  };

  // Prepare time invested data
  const timeData = {
    labels: sessions.slice(-7).map(s => format(new Date(s.date), 'dd')),
    datasets: [
      {
        data: sessions.slice(-7).map(s => s.completionTime || 0),
      },
    ],
  };

  // Calculate statistics
  const totalTime = sessions.reduce((sum, s) => sum + (s.completionTime || 0), 0);
  const avgEnergy = sessions.reduce((sum, s) => sum + (s.energyLevel || 0), 0) / sessions.length || 0;
  const completionRate = (sessions.filter(s => s.completed).length / sessions.length) * 100 || 0;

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
    propsForDots: {
      r: '5',
      strokeWidth: '2',
      stroke: colors.primary,
    },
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
            Advanced Analytics
          </Text>
          <Text style={[styles.subtitle, { color: colors.textSecondary }]}>
            Track your mastery journey
          </Text>
        </View>

        {/* Overview Stats */}
        <View style={styles.statsGrid}>
          <StatCard
            title="Total Time"
            value={`${Math.round(totalTime)}m`}
            icon="⏱️"
            colors={colors}
          />
          <StatCard
            title="Current Day"
            value={`${getCurrentDay()}/21`}
            icon="📅"
            colors={colors}
          />
          <StatCard
            title="Completion Rate"
            value={`${Math.round(completionRate)}%`}
            icon="✅"
            colors={colors}
          />
          <StatCard
            title="Avg Energy"
            value={`${avgEnergy.toFixed(1)}/5`}
            icon="⚡"
            colors={colors}
          />
        </View>

        {/* Consistency Graph */}
        <Card style={styles.chartCard}>
          <Text style={[styles.chartTitle, { color: colors.text }]}>
            21-Day Consistency
          </Text>
          <Text style={[styles.chartSubtitle, { color: colors.textSecondary }]}>
            Your daily completion pattern
          </Text>
          {sessions.length > 0 ? (
            <BarChart
              data={consistencyData}
              width={chartWidth}
              height={220}
              chartConfig={chartConfig}
              style={styles.chart}
              showValuesOnTopOfBars
              fromZero
            />
          ) : (
            <Text style={[styles.noData, { color: colors.textSecondary }]}>
              No data available yet
            </Text>
          )}
        </Card>

        {/* Time Invested */}
        <Card style={styles.chartCard}>
          <Text style={[styles.chartTitle, { color: colors.text }]}>
            Time Invested (minutes)
          </Text>
          <Text style={[styles.chartSubtitle, { color: colors.textSecondary }]}>
            Last 7 days
          </Text>
          {sessions.length > 0 ? (
            <LineChart
              data={timeData}
              width={chartWidth}
              height={220}
              chartConfig={chartConfig}
              bezier
              style={styles.chart}
            />
          ) : (
            <Text style={[styles.noData, { color: colors.textSecondary }]}>
              No data available yet
            </Text>
          )}
        </Card>

        {/* Self-Rating Chart */}
        <Card style={styles.chartCard}>
          <Text style={[styles.chartTitle, { color: colors.text }]}>
            Skill Improvement Self-Rating
          </Text>
          <Text style={[styles.chartSubtitle, { color: colors.textSecondary }]}>
            How you feel you're progressing
          </Text>
          
          <View style={styles.ratingBars}>
            {sessions.slice(-5).map((session, index) => (
              <RatingBar
                key={index}
                day={format(new Date(session.date), 'MMM dd')}
                rating={session.selfRating || 3}
                colors={colors}
              />
            ))}
          </View>
        </Card>

        {/* AI Confidence Score */}
        <Card
          gradient
          gradientColors={colors.gradient.primary}
          style={styles.confidenceCard}
        >
          <Text style={styles.confidenceTitle}>
            🎯 AI Confidence Score
          </Text>
          <Text style={styles.confidenceScore}>
            {calculateConfidenceScore(sessions)}%
          </Text>
          <Text style={styles.confidenceDescription}>
            Based on consistency, energy, and completion patterns
          </Text>
        </Card>

        {/* Skill Readiness Index */}
        <Card style={styles.readinessCard}>
          <Text style={[styles.readinessTitle, { color: colors.text }]}>
            📊 Skill Readiness Index
          </Text>
          
          <ReadinessMetric
            label="Knowledge Foundation"
            value={calculateKnowledge(sessions)}
            colors={colors}
          />
          <ReadinessMetric
            label="Practical Application"
            value={calculatePractical(sessions)}
            colors={colors}
          />
          <ReadinessMetric
            label="Consistency Habit"
            value={completionRate}
            colors={colors}
          />
          <ReadinessMetric
            label="Mastery Confidence"
            value={calculateConfidenceScore(sessions)}
            colors={colors}
          />
        </Card>
      </ScrollView>
    </SafeAreaView>
  );
};

const StatCard = ({ title, value, icon, colors }) => (
  <Card style={styles.statCard}>
    <Text style={styles.statIcon}>{icon}</Text>
    <Text style={[styles.statValue, { color: colors.text }]}>
      {value}
    </Text>
    <Text style={[styles.statTitle, { color: colors.textSecondary }]}>
      {title}
    </Text>
  </Card>
);

const RatingBar = ({ day, rating, colors }) => (
  <View style={styles.ratingBarContainer}>
    <Text style={[styles.ratingDay, { color: colors.textSecondary }]}>
      {day}
    </Text>
    <View style={[styles.ratingBarTrack, { backgroundColor: colors.border }]}>
      <View
        style={[
          styles.ratingBarFill,
          {
            width: `${(rating / 5) * 100}%`,
            backgroundColor: colors.primary,
          },
        ]}
      />
    </View>
    <Text style={[styles.ratingValue, { color: colors.text }]}>
      {rating}/5
    </Text>
  </View>
);

const ReadinessMetric = ({ label, value, colors }) => (
  <View style={styles.readinessMetric}>
    <Text style={[styles.readinessLabel, { color: colors.text }]}>
      {label}
    </Text>
    <View style={styles.readinessBarContainer}>
      <View style={[styles.readinessBarTrack, { backgroundColor: colors.border }]}>
        <View
          style={[
            styles.readinessBarFill,
            {
              width: `${value}%`,
              backgroundColor: getReadinessColor(value, colors),
            },
          ]}
        />
      </View>
      <Text style={[styles.readinessValue, { color: colors.text }]}>
        {Math.round(value)}%
      </Text>
    </View>
  </View>
);

const calculateConfidenceScore = (sessions) => {
  if (sessions.length === 0) return 0;
  
  const completionRate = (sessions.filter(s => s.completed).length / sessions.length) * 40;
  const avgEnergy = (sessions.reduce((sum, s) => sum + (s.energyLevel || 0), 0) / sessions.length) * 12;
  const avgMotivation = (sessions.reduce((sum, s) => sum + (s.motivationLevel || 0), 0) / sessions.length) * 12;
  const consistency = (sessions.length / 21) * 36;
  
  return Math.round(completionRate + avgEnergy + avgMotivation + consistency);
};

const calculateKnowledge = (sessions) => {
  return Math.min((sessions.length / 21) * 100, 100);
};

const calculatePractical = (sessions) => {
  const practiceTime = sessions.reduce((sum, s) => sum + (s.completionTime || 0), 0);
  return Math.min((practiceTime / (21 * 30)) * 100, 100);
};

const getReadinessColor = (value, colors) => {
  if (value >= 80) return colors.success;
  if (value >= 60) return colors.info;
  if (value >= 40) return colors.warning;
  return colors.error;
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
    fontSize: typography.sizes['3xl'],
    fontWeight: typography.weights.bold,
  },
  subtitle: {
    fontSize: typography.sizes.sm,
    marginTop: spacing.xs,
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
  statTitle: {
    fontSize: typography.sizes.xs,
    textAlign: 'center',
  },
  chartCard: {
    marginBottom: spacing.lg,
  },
  chartTitle: {
    fontSize: typography.sizes.lg,
    fontWeight: typography.weights.semiBold,
    marginBottom: spacing.xs,
  },
  chartSubtitle: {
    fontSize: typography.sizes.sm,
    marginBottom: spacing.md,
  },
  chart: {
    marginVertical: spacing.sm,
    borderRadius: borderRadius.md,
  },
  noData: {
    textAlign: 'center',
    paddingVertical: spacing.xl,
    fontSize: typography.sizes.base,
  },
  ratingBars: {
    marginTop: spacing.md,
  },
  ratingBarContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: spacing.md,
    gap: spacing.sm,
  },
  ratingDay: {
    fontSize: typography.sizes.xs,
    width: 60,
  },
  ratingBarTrack: {
    flex: 1,
    height: 8,
    borderRadius: 4,
    overflow: 'hidden',
  },
  ratingBarFill: {
    height: '100%',
  },
  ratingValue: {
    fontSize: typography.sizes.xs,
    width: 40,
    textAlign: 'right',
  },
  confidenceCard: {
    padding: spacing.xl,
    alignItems: 'center',
    marginBottom: spacing.lg,
  },
  confidenceTitle: {
    fontSize: typography.sizes.lg,
    fontWeight: typography.weights.semiBold,
    color: '#FFFFFF',
    marginBottom: spacing.md,
  },
  confidenceScore: {
    fontSize: typography.sizes['6xl'],
    fontWeight: typography.weights.bold,
    color: '#FFFFFF',
    marginBottom: spacing.sm,
  },
  confidenceDescription: {
    fontSize: typography.sizes.sm,
    color: 'rgba(255, 255, 255, 0.9)',
    textAlign: 'center',
  },
  readinessCard: {
    marginBottom: spacing.lg,
  },
  readinessTitle: {
    fontSize: typography.sizes.lg,
    fontWeight: typography.weights.semiBold,
    marginBottom: spacing.lg,
  },
  readinessMetric: {
    marginBottom: spacing.md,
  },
  readinessLabel: {
    fontSize: typography.sizes.sm,
    fontWeight: typography.weights.medium,
    marginBottom: spacing.xs,
  },
  readinessBarContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  readinessBarTrack: {
    flex: 1,
    height: 12,
    borderRadius: 6,
    overflow: 'hidden',
  },
  readinessBarFill: {
    height: '100%',
  },
  readinessValue: {
    fontSize: typography.sizes.sm,
    fontWeight: typography.weights.semiBold,
    width: 50,
    textAlign: 'right',
  },
});

export default AnalyticsScreen;