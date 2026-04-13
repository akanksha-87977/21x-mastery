import React from 'react';
import { View, Text, StyleSheet, ScrollView } from 'react-native';
import { useApp } from '../context/AppContext';
import { lightColors, darkColors } from '../theme/colors';
import { typography } from '../theme/typography';
import { spacing, borderRadius } from '../theme/spacing';
import { format, subDays } from 'date-fns';

const StreakTracker = ({ sessions = [], currentStreak = 0 }) => {
  const { theme } = useApp();
  const colors = theme === 'light' ? lightColors : darkColors;

  const getDayStatus = (date) => {
    const dateStr = format(date, 'yyyy-MM-dd');
    const session = sessions.find(s => 
      format(new Date(s.date), 'yyyy-MM-dd') === dateStr
    );
    
    if (session?.completed) return 'completed';
    if (date > new Date()) return 'future';
    return 'missed';
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'completed':
        return colors.success;
      case 'missed':
        return colors.error;
      default:
        return colors.border;
    }
  };

  const renderDay = (daysAgo) => {
    const date = subDays(new Date(), daysAgo);
    const status = getDayStatus(date);
    const dayName = format(date, 'EEE');
    const dayNumber = format(date, 'd');

    return (
      <View key={daysAgo} style={styles.dayContainer}>
        <Text style={[styles.dayName, { color: colors.textSecondary }]}>
          {dayName}
        </Text>
        <View
          style={[
            styles.dayCircle,
            {
              backgroundColor: getStatusColor(status),
              borderColor: colors.border,
            },
            status === 'future' && styles.dayCircleFuture,
          ]}
        >
          <Text
            style={[
              styles.dayNumber,
              {
                color: status === 'completed' || status === 'missed' 
                  ? '#FFFFFF' 
                  : colors.textTertiary,
              },
            ]}
          >
            {status === 'completed' ? '✓' : dayNumber}
          </Text>
        </View>
      </View>
    );
  };

  return (
    <View style={styles.container}>
      {/* Streak Header */}
      <View style={styles.header}>
        <View style={styles.streakBadge}>
          <Text style={styles.streakNumber}>{currentStreak}</Text>
          <Text style={[styles.streakLabel, { color: colors.textSecondary }]}>
            Day Streak 🔥
          </Text>
        </View>
      </View>

      {/* Last 7 Days */}
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.daysContainer}
      >
        {Array.from({ length: 7 }, (_, i) => renderDay(6 - i))}
      </ScrollView>

      {/* Stats */}
      <View style={styles.stats}>
        <View style={styles.statItem}>
          <Text style={[styles.statValue, { color: colors.text }]}>
            {sessions.filter(s => s.completed).length}
          </Text>
          <Text style={[styles.statLabel, { color: colors.textSecondary }]}>
            Completed
          </Text>
        </View>
        
        <View style={styles.statDivider} />
        
        <View style={styles.statItem}>
          <Text style={[styles.statValue, { color: colors.text }]}>
            {Math.round((sessions.filter(s => s.completed).length / sessions.length) * 100) || 0}%
          </Text>
          <Text style={[styles.statLabel, { color: colors.textSecondary }]}>
            Success Rate
          </Text>
        </View>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    paddingVertical: spacing.lg,
  },
  header: {
    alignItems: 'center',
    marginBottom: spacing.lg,
  },
  streakBadge: {
    alignItems: 'center',
  },
  streakNumber: {
    fontSize: typography.sizes['4xl'],
    fontWeight: typography.weights.bold,
    color: '#FF6B6B',
  },
  streakLabel: {
    fontSize: typography.sizes.sm,
    fontWeight: typography.weights.medium,
    marginTop: spacing.xs,
  },
  daysContainer: {
    paddingHorizontal: spacing.md,
    gap: spacing.sm,
  },
  dayContainer: {
    alignItems: 'center',
    marginHorizontal: spacing.xs,
  },
  dayName: {
    fontSize: typography.sizes.xs,
    fontWeight: typography.weights.medium,
    marginBottom: spacing.xs,
  },
  dayCircle: {
    width: 44,
    height: 44,
    borderRadius: 22,
    borderWidth: 2,
    justifyContent: 'center',
    alignItems: 'center',
  },
  dayCircleFuture: {
    borderStyle: 'dashed',
  },
  dayNumber: {
    fontSize: typography.sizes.sm,
    fontWeight: typography.weights.semiBold,
  },
  stats: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    marginTop: spacing.lg,
    paddingTop: spacing.lg,
  },
  statItem: {
    alignItems: 'center',
  },
  statValue: {
    fontSize: typography.sizes['2xl'],
    fontWeight: typography.weights.bold,
  },
  statLabel: {
    fontSize: typography.sizes.sm,
    marginTop: spacing.xs,
  },
  statDivider: {
    width: 1,
    backgroundColor: '#DFE6E9',
  },
});

export default StreakTracker;