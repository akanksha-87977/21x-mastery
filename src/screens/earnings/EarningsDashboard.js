import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  SafeAreaView,
  ScrollView,
  TouchableOpacity,
  FlatList,
} from 'react-native';
import { useApp } from '../../context/AppContext';
import { lightColors, darkColors } from '../../theme/colors';
import { typography } from '../../theme/typography';
import { spacing, borderRadius } from '../../theme/spacing';
import firebaseService from '../../services/firebase';
import Card from '../../components/common/Card';
import Button from '../../components/common/Button';

const EarningsDashboard = ({ navigation }) => {
  const { theme, user } = useApp();
  const colors = theme === 'light' ? lightColors : darkColors;
  
  const [earnings, setEarnings] = useState(null);
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);

  // Use demo user ID if user is null
  const userId = user?.userId || 'demo_user_001';

  useEffect(() => {
    loadEarningsData();
  }, [userId]);

  const loadEarningsData = async () => {
    try {
      setLoading(true);
      
      const earningsData = await firebaseService.getUserEarnings(userId);
      setEarnings(earningsData);
      
      const bookingsData = await firebaseService.getExpertBookings(userId);
      setBookings(bookingsData);
    } catch (error) {
      console.error('Load earnings error:', error);
    } finally {
      setLoading(false);
    }
  };

  const renderBookingItem = ({ item }) => (
    <Card style={styles.bookingCard}>
      <View style={styles.bookingHeader}>
        <View>
          <Text style={[styles.bookingDate, { color: colors.text }]}>
            {new Date(item.date).toLocaleDateString()}
          </Text>
          <Text style={[styles.bookingTime, { color: colors.textSecondary }]}>
            {item.time} • {item.duration}h session
          </Text>
        </View>
        <View
          style={[
            styles.statusBadge,
            { backgroundColor: getStatusColor(item.status, colors) },
          ]}
        >
          <Text style={styles.statusText}>{item.status}</Text>
        </View>
      </View>
      
      <View style={styles.bookingFooter}>
        <Text style={[styles.bookingEarnings, { color: colors.primary }]}>
          +${item.expertEarnings?.toFixed(2)}
        </Text>
      </View>
    </Card>
  );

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
            Your Earnings
          </Text>
          <Text style={[styles.subtitle, { color: colors.textSecondary }]}>
            Track your teaching income
          </Text>
        </View>

        {/* Balance Card */}
        <Card
          gradient
          gradientColors={colors.gradient.primary}
          style={styles.balanceCard}
        >
          <Text style={styles.balanceLabel}>Available Balance</Text>
          <Text style={styles.balance}>
            ${earnings?.availableBalance?.toFixed(2) || '0.00'}
          </Text>
          
          <Button
            title="Withdraw Funds"
            onPress={() => navigation.navigate('Payout')}
            variant="outline"
            style={styles.withdrawButton}
            textStyle={{ color: '#FFFFFF' }}
            disabled={!earnings?.availableBalance || earnings.availableBalance < 10}
          />
          
          {earnings?.availableBalance < 10 && (
            <Text style={styles.minBalanceText}>
              Minimum withdrawal: $10
            </Text>
          )}
        </Card>

        {/* Stats */}
        <View style={styles.statsGrid}>
          <StatCard
            title="Total Earned"
            value={`$${earnings?.totalEarnings?.toFixed(2) || '0'}`}
            icon="💰"
            colors={colors}
          />
          <StatCard
            title="Pending"
            value={`$${earnings?.pendingBalance?.toFixed(2) || '0'}`}
            icon="⏳"
            colors={colors}
          />
          <StatCard
            title="Withdrawn"
            value={`$${earnings?.totalPayouts?.toFixed(2) || '0'}`}
            icon="💵"
            colors={colors}
          />
          <StatCard
            title="Sessions"
            value={bookings.length}
            icon="📚"
            colors={colors}
          />
        </View>

        {/* Recent Bookings */}
        <View style={styles.bookingsSection}>
          <Text style={[styles.sectionTitle, { color: colors.text }]}>
            Recent Sessions
          </Text>
          
          {bookings.length === 0 ? (
            <Card style={styles.emptyCard}>
              <Text style={styles.emptyIcon}>📚</Text>
              <Text style={[styles.emptyText, { color: colors.textSecondary }]}>
                No sessions yet
              </Text>
              <Text style={[styles.emptySubtext, { color: colors.textTertiary }]}>
                Create a listing to start earning
              </Text>
            </Card>
          ) : (
            <FlatList
              data={bookings}
              renderItem={renderBookingItem}
              keyExtractor={(item) => item.id}
              scrollEnabled={false}
            />
          )}
        </View>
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

const getStatusColor = (status, colors) => {
  switch (status) {
    case 'completed':
      return colors.success;
    case 'pending':
      return colors.warning;
    case 'cancelled':
      return colors.error;
    default:
      return colors.info;
  }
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
  balanceCard: {
    padding: spacing.xl,
    alignItems: 'center',
    marginBottom: spacing.lg,
  },
  balanceLabel: {
    fontSize: typography.sizes.sm,
    color: 'rgba(255, 255, 255, 0.8)',
    marginBottom: spacing.xs,
  },
  balance: {
    fontSize: typography.sizes['5xl'],
    fontWeight: typography.weights.bold,
    color: '#FFFFFF',
    marginBottom: spacing.lg,
  },
  withdrawButton: {
    borderColor: '#FFFFFF',
    borderWidth: 2,
  },
  minBalanceText: {
    fontSize: typography.sizes.xs,
    color: 'rgba(255, 255, 255, 0.7)',
    marginTop: spacing.sm,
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
    fontSize: typography.sizes.xl,
    fontWeight: typography.weights.bold,
    marginBottom: spacing.xs,
  },
  statTitle: {
    fontSize: typography.sizes.xs,
    textAlign: 'center',
  },
  bookingsSection: {
    marginBottom: spacing.lg,
  },
  sectionTitle: {
    fontSize: typography.sizes.lg,
    fontWeight: typography.weights.semiBold,
    marginBottom: spacing.md,
  },
  bookingCard: {
    marginBottom: spacing.md,
  },
  bookingHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: spacing.sm,
  },
  bookingDate: {
    fontSize: typography.sizes.base,
    fontWeight: typography.weights.semiBold,
  },
  bookingTime: {
    fontSize: typography.sizes.sm,
    marginTop: spacing.xs,
  },
  statusBadge: {
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
    borderRadius: borderRadius.sm,
  },
  statusText: {
    fontSize: typography.sizes.xs,
    color: '#FFFFFF',
    fontWeight: typography.weights.semiBold,
    textTransform: 'capitalize',
  },
  bookingFooter: {
    borderTopWidth: 1,
    borderTopColor: '#DFE6E9',
    paddingTop: spacing.sm,
  },
  bookingEarnings: {
    fontSize: typography.sizes.lg,
    fontWeight: typography.weights.bold,
  },
  emptyCard: {
    alignItems: 'center',
    padding: spacing.xl,
  },
  emptyIcon: {
    fontSize: 64,
    marginBottom: spacing.md,
  },
  emptyText: {
    fontSize: typography.sizes.base,
    fontWeight: typography.weights.semiBold,
    marginBottom: spacing.xs,
  },
  emptySubtext: {
    fontSize: typography.sizes.sm,
  },
});

export default EarningsDashboard;