import React from 'react';
import { View, Text, StyleSheet, Dimensions } from 'react-native';
import { LineChart } from 'react-native-chart-kit';
import { useApp } from '../context/AppContext';
import { lightColors, darkColors } from '../theme/colors';
import { typography } from '../theme/typography';
import { spacing, borderRadius } from '../theme/spacing';
import Card from './common/Card';

const { width } = Dimensions.get('window');

const NeuroSyncMetrics = ({ metrics }) => {
  const { theme } = useApp();
  const colors = theme === 'light' ? lightColors : darkColors;

  if (!metrics) {
    return (
      <Card>
        <Text style={[styles.emptyText, { color: colors.textSecondary }]}>
          Complete your first session to see NeuroSync metrics
        </Text>
      </Card>
    );
  }

  const MetricCard = ({ label, value, maxValue = 100, color, icon }) => (
    <View style={[styles.metricCard, { backgroundColor: colors.backgroundSecondary }]}>
      <View style={styles.metricHeader}>
        <Text style={styles.metricIcon}>{icon}</Text>
        <Text style={[styles.metricLabel, { color: colors.textSecondary }]}>
          {label}
        </Text>
      </View>
      
      <Text style={[styles.metricValue, { color }]}>
        {Math.round(value)}
      </Text>
      
      {/* Progress Bar */}
      <View style={[styles.progressBar, { backgroundColor: colors.border }]}>
        <View
          style={[
            styles.progressFill,
            { width: `${(value / maxValue) * 100}%`, backgroundColor: color },
          ]}
        />
      </View>
    </View>
  );

  const chartData = {
    labels: ['Week 1', 'Week 2', 'Week 3'],
    datasets: [
      {
        data: [
          metrics.accelerationCurve[0] || 0,
          metrics.accelerationCurve[1] || 0,
          metrics.accelerationCurve[2] || 0,
        ],
        color: () => colors.primary,
        strokeWidth: 3,
      },
    ],
  };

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
      r: '6',
      strokeWidth: '2',
      stroke: colors.primary,
    },
  };

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={[styles.title, { color: colors.text }]}>
          NeuroSync Analysis
        </Text>
        <Text style={[styles.subtitle, { color: colors.textSecondary }]}>
          AI-powered performance insights
        </Text>
      </View>

      {/* Core Metrics */}
      <View style={styles.metricsGrid}>
        <MetricCard
          label="Focus Score"
          value={metrics.focusScore}
          icon="🎯"
          color={colors.primary}
        />
        <MetricCard
          label="Discipline Score"
          value={metrics.disciplineScore}
          icon="💪"
          color={colors.secondary}
        />
        <MetricCard
          label="Consistency"
          value={metrics.consistencyRate * 100}
          icon="📊"
          color={colors.info}
        />
        <MetricCard
          label="Adaptation Level"
          value={metrics.adaptationLevel}
          icon="🧠"
          color={colors.accent}
        />
      </View>

      {/* Acceleration Curve */}
      <Card style={styles.chartCard}>
        <Text style={[styles.chartTitle, { color: colors.text }]}>
          Skill Acceleration Curve
        </Text>
        <Text style={[styles.chartSubtitle, { color: colors.textSecondary }]}>
          Your learning velocity over time
        </Text>
        
        <LineChart
          data={chartData}
          width={width - spacing.lg * 4}
          height={180}
          chartConfig={chartConfig}
          bezier
          style={styles.chart}
        />
      </Card>

      {/* AI Insights */}
      <Card
        gradient
        gradientColors={colors.gradient.neural}
        style={styles.insightsCard}
      >
        <Text style={styles.insightsTitle}>🤖 AI Insights</Text>
        <Text style={styles.insightsText}>
          {generateInsight(metrics)}
        </Text>
      </Card>
    </View>
  );
};

const generateInsight = (metrics) => {
  if (metrics.focusScore > 80 && metrics.disciplineScore > 80) {
    return "Outstanding performance! You're in the top tier of learners. Your consistency and focus are exceptional.";
  }
  
  if (metrics.consistencyRate > 0.8) {
    return "Your consistency is remarkable! This steady approach is building lasting neural pathways.";
  }
  
  if (metrics.adaptationLevel > 50) {
    return "You're adapting well to challenges. Your brain is becoming more efficient at learning this skill.";
  }
  
  if (metrics.focusScore < 60) {
    return "Consider optimizing your environment for better focus. Small changes can lead to significant improvements.";
  }
  
  return "You're making solid progress. Every session strengthens your skill foundation.";
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    marginBottom: spacing.lg,
  },
  title: {
    fontSize: typography.sizes['2xl'],
    fontWeight: typography.weights.bold,
  },
  subtitle: {
    fontSize: typography.sizes.sm,
    marginTop: spacing.xs,
  },
  metricsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.md,
    marginBottom: spacing.lg,
  },
  metricCard: {
    flex: 1,
    minWidth: '45%',
    padding: spacing.md,
    borderRadius: borderRadius.md,
  },
  metricHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: spacing.sm,
  },
  metricIcon: {
    fontSize: typography.sizes.lg,
    marginRight: spacing.xs,
  },
  metricLabel: {
    fontSize: typography.sizes.xs,
    fontWeight: typography.weights.medium,
  },
  metricValue: {
    fontSize: typography.sizes['3xl'],
    fontWeight: typography.weights.bold,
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
  insightsCard: {
    padding: spacing.lg,
  },
  insightsTitle: {
    fontSize: typography.sizes.lg,
    fontWeight: typography.weights.bold,
    color: '#FFFFFF',
    marginBottom: spacing.sm,
  },
  insightsText: {
    fontSize: typography.sizes.base,
    color: '#FFFFFF',
    lineHeight: typography.lineHeights.relaxed * typography.sizes.base,
  },
  emptyText: {
    textAlign: 'center',
    fontSize: typography.sizes.base,
    padding: spacing.xl,
  },
});

export default NeuroSyncMetrics;