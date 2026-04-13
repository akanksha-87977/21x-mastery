import React, { useState, useEffect } from 'react';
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
import Card from '../../components/common/Card';
import Button from '../../components/common/Button';

const ExpertProfileScreen = ({ navigation, route }) => {
  const { theme } = useApp();
  const colors = theme === 'light' ? lightColors : darkColors;
  
  const { userId } = route.params;
  
  const [expert, setExpert] = useState(null);
  const [listings, setListings] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadExpertData();
  }, [userId]);

  const loadExpertData = async () => {
    try {
      setLoading(true);
      
      const expertData = await firebaseService.getUserProfile(userId);
      setExpert(expertData);
      
      const expertListings = await firebaseService.getUserListings(userId);
      setListings(expertListings);
    } catch (error) {
      console.error('Load expert error:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading || !expert) {
    return (
      <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
        <View style={styles.centered}>
          <Text style={[styles.loadingText, { color: colors.textSecondary }]}>
            Loading...
          </Text>
        </View>
      </SafeAreaView>
    );
  }

  const averageRating = listings.length > 0
    ? listings.reduce((sum, l) => sum + l.rating, 0) / listings.length
    : 0;
  
  const totalBookings = listings.reduce((sum, l) => sum + (l.totalBookings || 0), 0);

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Profile Header */}
        <Card style={styles.profileCard}>
          <View style={[styles.avatar, { backgroundColor: colors.primary }]}>
            <Text style={styles.avatarText}>
              {expert.name?.charAt(0) || '?'}
            </Text>
          </View>
          
          <Text style={[styles.name, { color: colors.text }]}>
            {expert.name || 'Anonymous'}
          </Text>
          
          <Text style={[styles.tagline, { color: colors.textSecondary }]}>
            {expert.tagline || 'Skill Expert'}
          </Text>

          <View style={styles.stats}>
            <StatItem
              icon="⭐"
              value={averageRating.toFixed(1)}
              label="Rating"
              colors={colors}
            />
            <StatItem
              icon="📚"
              value={totalBookings}
              label="Sessions"
              colors={colors}
            />
            <StatItem
              icon="🎓"
              value={listings.length}
              label="Skills"
              colors={colors}
            />
          </View>
        </Card>

        {/* About */}
        {expert.bio && (
          <Card style={styles.bioCard}>
            <Text style={[styles.sectionTitle, { color: colors.text }]}>
              About
            </Text>
            <Text style={[styles.bioText, { color: colors.textSecondary }]}>
              {expert.bio}
            </Text>
          </Card>
        )}

        {/* Skills Offered */}
        <Card style={styles.skillsCard}>
          <Text style={[styles.sectionTitle, { color: colors.text }]}>
            Skills Offered ({listings.length})
          </Text>
          
          {listings.map((listing) => (
            <TouchableOpacity
              key={listing.id}
              onPress={() => navigation.navigate('SkillListing', { listingId: listing.id })}
              style={styles.listingItem}
            >
              <View style={styles.listingContent}>
                <Text style={[styles.listingTitle, { color: colors.text }]}>
                  {listing.title}
                </Text>
                <View style={styles.listingMeta}>
                  <Text style={[styles.listingRating, { color: colors.textSecondary }]}>
                    ⭐ {listing.rating.toFixed(1)}
                  </Text>
                  <Text style={[styles.listingPrice, { color: colors.primary }]}>
                    ${listing.pricePerHour}/hr
                  </Text>
                </View>
              </View>
              <Text style={styles.arrow}>→</Text>
            </TouchableOpacity>
          ))}
        </Card>

        {/* Achievements */}
        {expert.achievements && expert.achievements.length > 0 && (
          <Card style={styles.achievementsCard}>
            <Text style={[styles.sectionTitle, { color: colors.text }]}>
              🏆 Achievements
            </Text>
            {expert.achievements.map((achievement, index) => (
              <View key={index} style={styles.achievement}>
                <Text style={styles.achievementIcon}>✓</Text>
                <Text style={[styles.achievementText, { color: colors.textSecondary }]}>
                  {achievement}
                </Text>
              </View>
            ))}
          </Card>
        )}

        <View style={styles.bottomPadding} />
      </ScrollView>
    </SafeAreaView>
  );
};

const StatItem = ({ icon, value, label, colors }) => (
  <View style={styles.statItem}>
    <Text style={styles.statIcon}>{icon}</Text>
    <Text style={[styles.statValue, { color: colors.text }]}>
      {value}
    </Text>
    <Text style={[styles.statLabel, { color: colors.textSecondary }]}>
      {label}
    </Text>
  </View>
);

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
  centered: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    fontSize: typography.sizes.base,
  },
  profileCard: {
    alignItems: 'center',
    padding: spacing.xl,
    marginBottom: spacing.md,
  },
  avatar: {
    width: 100,
    height: 100,
    borderRadius: 50,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: spacing.md,
  },
  avatarText: {
    color: '#FFFFFF',
    fontSize: typography.sizes['4xl'],
    fontWeight: typography.weights.bold,
  },
  name: {
    fontSize: typography.sizes['3xl'],
    fontWeight: typography.weights.bold,
    marginBottom: spacing.xs,
  },
  tagline: {
    fontSize: typography.sizes.base,
    marginBottom: spacing.lg,
  },
  stats: {
    flexDirection: 'row',
    width: '100%',
    justifyContent: 'space-around',
    borderTopWidth: 1,
    borderTopColor: '#DFE6E9',
    paddingTop: spacing.lg,
  },
  statItem: {
    alignItems: 'center',
  },
  statIcon: {
    fontSize: typography.sizes.xl,
    marginBottom: spacing.xs,
  },
  statValue: {
    fontSize: typography.sizes.xl,
    fontWeight: typography.weights.bold,
    marginBottom: spacing.xs,
  },
  statLabel: {
    fontSize: typography.sizes.xs,
  },
  bioCard: {
    marginBottom: spacing.md,
  },
  sectionTitle: {
    fontSize: typography.sizes.lg,
    fontWeight: typography.weights.semiBold,
    marginBottom: spacing.md,
  },
  bioText: {
    fontSize: typography.sizes.base,
    lineHeight: typography.lineHeights.relaxed * typography.sizes.base,
  },
  skillsCard: {
    marginBottom: spacing.md,
  },
  listingItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: '#DFE6E9',
  },
  listingContent: {
    flex: 1,
  },
  listingTitle: {
    fontSize: typography.sizes.base,
    fontWeight: typography.weights.semiBold,
    marginBottom: spacing.xs,
  },
  listingMeta: {
    flexDirection: 'row',
    gap: spacing.md,
  },
  listingRating: {
    fontSize: typography.sizes.sm,
  },
  listingPrice: {
    fontSize: typography.sizes.sm,
    fontWeight: typography.weights.semiBold,
  },
  arrow: {
    fontSize: typography.sizes.xl,
    color: '#B2BEC3',
  },
  achievementsCard: {
    marginBottom: spacing.md,
  },
  achievement: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: spacing.sm,
  },
  achievementIcon: {
    fontSize: typography.sizes.base,
    color: '#00B894',
    marginRight: spacing.sm,
  },
  achievementText: {
    fontSize: typography.sizes.base,
  },
  bottomPadding: {
    height: spacing.xl,
  },
});

export default ExpertProfileScreen;