import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  SafeAreaView,
  ScrollView,
  TouchableOpacity,
  Animated,
} from 'react-native';
import { useApp } from '../../../context/AppContext';
import { useUserProgress } from '../../../context/UserProgressContext';
import { lightColors, darkColors } from '../../../theme/colors';
import { typography } from '../../../theme/typography';
import { spacing, borderRadius } from '../../../theme/spacing';
import Card from '../../../components/common/Card';
import Button from '../../../components/common/Button';
import NeuroSyncMetrics from '../../../components/NeuroSyncMetrics';

const NeuroSyncDashboard = ({ navigation }) => {
  const { theme } = useApp();
  const colors = theme === 'light' ? lightColors : darkColors;
  
  const {
    neuroSyncMetrics,
    analyzeProgress,
    currentJourney,
    loading,
  } = useUserProgress();

  const [adaptations, setAdaptations] = useState([]);
  const fadeAnim = useState(new Animated.Value(0))[0];

  useEffect(() => {
    loadAnalysis();
    
    Animated.timing(fadeAnim, {
      toValue: 1,
      duration: 800,
      useNativeDriver: true,
    }).start();
  }, []);

  const loadAnalysis = async () => {
    const analysis = await analyzeProgress();
    if (analysis?.adaptationType) {
      setAdaptations(analysis.adaptationType);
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
        <Animated.View style={[styles.header, { opacity: fadeAnim }]}>
          <View>
            <Text style={[styles.title, { color: colors.text }]}>
              NeuroSync Engine™
            </Text>
            <Text style={[styles.subtitle, { color: colors.textSecondary }]}>
              AI-powered adaptive learning analysis
            </Text>
          </View>
          <TouchableOpacity onPress={loadAnalysis}>
            <Text style={[styles.refresh, { color: colors.primary }]}>
              🔄 Refresh
            </Text>
          </TouchableOpacity>
        </Animated.View>

        {loading ? (
          <Card style={styles.loadingCard}>
            <Text style={[styles.loadingText, { color: colors.textSecondary }]}>
              Analyzing your learning patterns...
            </Text>
          </Card>
        ) : (
          <>
            {/* Metrics Dashboard */}
            <NeuroSyncMetrics metrics={neuroSyncMetrics} />

            {/* Active Adaptations */}
            {adaptations.length > 0 && (
              <Card
                gradient
                gradientColors={colors.gradient.neural}
                style={styles.adaptationsCard}
              >
                <Text style={styles.adaptationsTitle}>
                  🧠 Active Adaptations
                </Text>
                {adaptations.map((adaptation, index) => (
                  <AdaptationItem
                    key={index}
                    adaptation={adaptation}
                  />
                ))}
              </Card>
            )}

            {/* Performance Insights */}
            <Card style={styles.insightsCard}>
              <Text style={[styles.insightsTitle, { color: colors.text }]}>
                📊 Performance Insights
              </Text>
              
              <InsightRow
                label="Learning Velocity"
                value={calculateVelocity(neuroSyncMetrics)}
                icon="⚡"
                colors={colors}
              />
              <InsightRow
                label="Retention Rate"
                value={calculateRetention(neuroSyncMetrics)}
                icon="🧠"
                colors={colors}
              />
              <InsightRow
                label="Skill Readiness"
                value={calculateReadiness(neuroSyncMetrics)}
                icon="🎯"
                colors={colors}
              />
            </Card>

            {/* Recommendations */}
            {neuroSyncMetrics?.recommendations && (
              <View style={styles.recommendations}>
                <Text style={[styles.recommendationsTitle, { color: colors.text }]}>
                  💡 Personalized Recommendations
                </Text>
                {neuroSyncMetrics.recommendations.map((rec, index) => (
                  <RecommendationCard
                    key={index}
                    recommendation={rec}
                    colors={colors}
                  />
                ))}
              </View>
            )}

            {/* Roadmap Adjustments */}
            <Card style={styles.roadmapCard}>
              <Text style={[styles.roadmapTitle, { color: colors.text }]}>
                🗺️ Adaptive Roadmap Status
              </Text>
              <Text style={[styles.roadmapText, { color: colors.textSecondary }]}>
                Your learning path has been dynamically adjusted{' '}
                {neuroSyncMetrics?.adaptationLevel || 0} times based on your progress.
              </Text>
              <Button
                title="View Updated Roadmap"
                onPress={() => navigation.navigate('Roadmap')}
                variant="outline"
                style={styles.roadmapButton}
              />
            </Card>
          </>
        )}
      </ScrollView>
    </SafeAreaView>
  );
};

const AdaptationItem = ({ adaptation }) => (
  <View style={styles.adaptationItem}>
    <View style={[styles.urgencyBadge, getUrgencyStyle(adaptation.urgency)]}>
      <Text style={styles.urgencyText}>{adaptation.urgency}</Text>
    </View>
    <View style={styles.adaptationContent}>
      <Text style={styles.adaptationType}>{adaptation.type}</Text>
      <Text style={styles.adaptationReason}>{adaptation.reason}</Text>
    </View>
  </View>
);

const InsightRow = ({ label, value, icon, colors }) => (
  <View style={styles.insightRow}>
    <View style={styles.insightLeft}>
      <Text style={styles.insightIcon}>{icon}</Text>
      <Text style={[styles.insightLabel, { color: colors.text }]}>
        {label}
      </Text>
    </View>
    <Text style={[styles.insightValue, { color: colors.primary }]}>
      {value}
    </Text>
  </View>
);

const RecommendationCard = ({ recommendation, colors }) => (
  <Card style={styles.recommendationCard}>
    <Text style={[styles.recommendationType, { color: colors.text }]}>
      {recommendation.title}
    </Text>
    {recommendation.suggestions.map((suggestion, index) => (
      <Text
        key={index}
        style={[styles.suggestionText, { color: colors.textSecondary }]}
      >
        • {suggestion}
      </Text>
    ))}
  </Card>
);

const getUrgencyStyle = (urgency) => {
  switch (urgency) {
    case 'critical':
      return { backgroundColor: '#FF7675' };
    case 'high':
      return { backgroundColor: '#FDCB6E' };
    case 'medium':
      return { backgroundColor: '#74B9FF' };
    default:
      return { backgroundColor: '#00B894' };
  }
};

const calculateVelocity = (metrics) => {
  if (!metrics) return 'N/A';
  const velocity = metrics.accelerationCurve || 0;
  if (velocity > 0.7) return 'Fast 🚀';
  if (velocity > 0.4) return 'Steady 📈';
  return 'Building 🌱';
};

const calculateRetention = (metrics) => {
  if (!metrics) return 'N/A';
  return `${Math.round(metrics.consistencyRate * 100)}%`;
};

const calculateReadiness = (metrics) => {
  if (!metrics) return 'N/A';
  const readiness = (metrics.focusScore + metrics.disciplineScore) / 2;
  if (readiness > 80) return 'Excellent ⭐';
  if (readiness > 60) return 'Good ✓';
  return 'Developing 📚';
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
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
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
  refresh: {
    fontSize: typography.sizes.sm,
    fontWeight: typography.weights.semiBold,
  },
  loadingCard: {
    padding: spacing.xl,
    alignItems: 'center',
  },
  loadingText: {
    fontSize: typography.sizes.base,
  },
  adaptationsCard: {
    padding: spacing.lg,
    marginBottom: spacing.lg,
  },
  adaptationsTitle: {
    fontSize: typography.sizes.xl,
    fontWeight: typography.weights.bold,
    color: '#FFFFFF',
    marginBottom: spacing.md,
  },
  adaptationItem: {
    flexDirection: 'row',
    marginBottom: spacing.md,
    alignItems: 'flex-start',
  },
  urgencyBadge: {
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
    borderRadius: 12,
    marginRight: spacing.sm,
  },
  urgencyText: {
    color: '#FFFFFF',
    fontSize: typography.sizes.xs,
    fontWeight: typography.weights.bold,
    textTransform: 'uppercase',
  },
  adaptationContent: {
    flex: 1,
  },
  adaptationType: {
    color: '#FFFFFF',
    fontSize: typography.sizes.base,
    fontWeight: typography.weights.semiBold,
    marginBottom: spacing.xs,
  },
  adaptationReason: {
    color: 'rgba(255, 255, 255, 0.9)',
    fontSize: typography.sizes.sm,
  },
  insightsCard: {
    marginBottom: spacing.lg,
  },
  insightsTitle: {
    fontSize: typography.sizes.xl,
    fontWeight: typography.weights.bold,
    marginBottom: spacing.md,
  },
  insightRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: '#DFE6E9',
  },
  insightLeft: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  insightIcon: {
    fontSize: typography.sizes.xl,
    marginRight: spacing.sm,
  },
  insightLabel: {
    fontSize: typography.sizes.base,
    fontWeight: typography.weights.medium,
  },
  insightValue: {
    fontSize: typography.sizes.lg,
    fontWeight: typography.weights.bold,
  },
  recommendations: {
    marginBottom: spacing.lg,
  },
  recommendationsTitle: {
    fontSize: typography.sizes.xl,
    fontWeight: typography.weights.bold,
    marginBottom: spacing.md,
  },
  recommendationCard: {
    marginBottom: spacing.md,
    padding: spacing.md,
  },
  recommendationType: {
    fontSize: typography.sizes.base,
    fontWeight: typography.weights.semiBold,
    marginBottom: spacing.sm,
  },
  suggestionText: {
    fontSize: typography.sizes.sm,
    marginBottom: spacing.xs,
    lineHeight: typography.lineHeights.normal * typography.sizes.sm,
  },
  roadmapCard: {
    marginBottom: spacing.lg,
  },
  roadmapTitle: {
    fontSize: typography.sizes.lg,
    fontWeight: typography.weights.semiBold,
    marginBottom: spacing.sm,
  },
  roadmapText: {
    fontSize: typography.sizes.base,
    lineHeight: typography.lineHeights.relaxed * typography.sizes.base,
    marginBottom: spacing.md,
  },
  roadmapButton: {
    marginTop: spacing.sm,
  },
});

export default NeuroSyncDashboard;