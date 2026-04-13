import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  SafeAreaView,
  ScrollView,
  TouchableOpacity,
  Alert,
} from 'react-native';
import { useApp } from '../../context/AppContext';
import { lightColors, darkColors } from '../../theme/colors';
import { typography } from '../../theme/typography';
import { spacing, borderRadius } from '../../theme/spacing';
import firebaseService from '../../services/firebase';
import Card from '../../components/common/Card';
import Button from '../../components/common/Button';

const MyProfileScreen = ({ navigation }) => {
  const { theme, user, signOut } = useApp();
  const colors = theme === 'light' ? lightColors : darkColors;

  const [profile, setProfile] = useState(null);
  const [listings, setListings] = useState([]);
  const [earnings, setEarnings] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  console.log('📱 MyProfileScreen - user:', user);
  console.log('📱 MyProfileScreen - theme:', theme);

  useEffect(() => {
    console.log('📱 MyProfileScreen - useEffect triggered');
    loadProfileData();
  }, []);

  const loadProfileData = async () => {
    try {
      setLoading(true);
      setError(null);
      
      console.log('📱 MyProfileScreen - Loading profile data...');
      
      // Load profile - use demo user if no user logged in
      const userId = user?.userId || 'demo_user';
      console.log('📱 MyProfileScreen - userId:', userId);
      
      const profileData = await firebaseService.getUserProfile(userId);
      console.log('📱 MyProfileScreen - profileData:', profileData);
      setProfile(profileData || user);

      // Load user's listings
      const userListings = await firebaseService.getUserListings(userId);
      console.log('📱 MyProfileScreen - userListings:', userListings);
      setListings(userListings || []);

      // Load earnings
      const earningsData = await firebaseService.getUserEarnings(userId);
      console.log('📱 MyProfileScreen - earningsData:', earningsData);
      setEarnings(earningsData);
    } catch (error) {
      console.error('Load profile error:', error);
      // Set default values on error so UI still renders
      setProfile(user);
      setListings([]);
      setEarnings({ totalEarnings: 0 });
      setError('Unable to load profile data');
    } finally {
      setLoading(false);
      console.log('📱 MyProfileScreen - Loading complete');
    }
  };

  const handleSignOut = () => {
    Alert.alert(
      'Sign Out',
      'Are you sure you want to sign out?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Sign Out',
          style: 'destructive',
          onPress: async () => {
            await signOut();
            navigation.reset({
              index: 0,
              routes: [{ name: 'Auth' }],
            });
          },
        },
      ]
    );
  };

  const displayName = profile?.name || user?.name || 'User';
  const displayEmail = profile?.email || user?.email || '';
  const skillsToSell = profile?.skillsToSell || user?.skillsToSell || [];
  const skillsToLearn = profile?.skillsToLearn || user?.skillsToLearn || [];

  // Show loading state
  if (loading) {
    return (
      <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
        <View style={styles.loadingContainer}>
          <Text style={[styles.loadingText, { color: colors.text }]}>
            Loading Profile...
          </Text>
          <Text style={[styles.loadingSubtext, { color: colors.textSecondary }]}>
            User ID: {user?.userId || 'demo_user'}
          </Text>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Header */}
        <View style={styles.header}>
          <Text style={[styles.headerTitle, { color: colors.text }]}>
            My Profile
          </Text>
        </View>

        {/* Profile Card */}
        <Card style={styles.profileCard}>
          <View style={[styles.avatar, { backgroundColor: colors.primary }]}>
            <Text style={styles.avatarText}>
              {displayName.charAt(0).toUpperCase()}
            </Text>
          </View>
          
          <Text style={[styles.name, { color: colors.text }]}>
            {displayName}
          </Text>
          
          <Text style={[styles.email, { color: colors.textSecondary }]}>
            {displayEmail}
          </Text>

          {profile?.bio && (
            <Text style={[styles.bio, { color: colors.textSecondary }]}>
              {profile.bio}
            </Text>
          )}

          <Button
            title="Edit Profile"
            onPress={() => navigation.navigate('EditProfile')}
            variant="outline"
            size="small"
            style={styles.editButton}
          />
        </Card>

        {/* Stats */}
        <View style={styles.statsGrid}>
          <StatCard
            icon="📚"
            value={listings.length}
            label="Listings"
            onPress={() => navigation.navigate('MyListings')}
            colors={colors}
          />
          <StatCard
            icon="💰"
            value={`$${earnings?.totalEarnings?.toFixed(0) || '0'}`}
            label="Earned"
            onPress={() => navigation.navigate('Earnings')}
            colors={colors}
          />
          <StatCard
            icon="⭐"
            value={profile?.averageRating?.toFixed(1) || '0.0'}
            label="Rating"
            colors={colors}
          />
          <StatCard
            icon="🎯"
            value={profile?.totalSessions || 0}
            label="Sessions"
            colors={colors}
          />
        </View>

        {/* Skills to Sell */}
        <Card style={styles.skillsCard}>
          <View style={styles.skillsHeader}>
            <Text style={[styles.skillsTitle, { color: colors.text }]}>
              💼 Skills I Teach
            </Text>
            <TouchableOpacity
              onPress={() => navigation.navigate('MySkills', { type: 'sell' })}
            >
              <Text style={[styles.manageLink, { color: colors.primary }]}>
                Manage
              </Text>
            </TouchableOpacity>
          </View>

          {skillsToSell.length > 0 ? (
            <View style={styles.skillsList}>
              {skillsToSell.slice(0, 5).map((skill, index) => (
                <View
                  key={index}
                  style={[styles.skillTag, { backgroundColor: colors.primaryLight }]}
                >
                  <Text style={styles.skillTagText}>{skill}</Text>
                </View>
              ))}
              {skillsToSell.length > 5 && (
                <View
                  style={[styles.skillTag, { backgroundColor: colors.backgroundSecondary }]}
                >
                  <Text style={[styles.skillTagText, { color: colors.text }]}>
                    +{skillsToSell.length - 5} more
                  </Text>
                </View>
              )}
            </View>
          ) : (
            <Text style={[styles.emptyText, { color: colors.textTertiary }]}>
              No skills added yet
            </Text>
          )}
        </Card>

        {/* Skills to Learn */}
        <Card style={styles.skillsCard}>
          <View style={styles.skillsHeader}>
            <Text style={[styles.skillsTitle, { color: colors.text }]}>
              🎯 Skills I Want to Learn
            </Text>
            <TouchableOpacity
              onPress={() => navigation.navigate('MySkills', { type: 'learn' })}
            >
              <Text style={[styles.manageLink, { color: colors.primary }]}>
                Manage
              </Text>
            </TouchableOpacity>
          </View>

          {skillsToLearn.length > 0 ? (
            <View style={styles.skillsList}>
              {skillsToLearn.slice(0, 5).map((skill, index) => (
                <View
                  key={index}
                  style={[styles.skillTag, { backgroundColor: colors.secondaryLight }]}
                >
                  <Text style={styles.skillTagText}>{skill}</Text>
                </View>
              ))}
              {skillsToLearn.length > 5 && (
                <View
                  style={[styles.skillTag, { backgroundColor: colors.backgroundSecondary }]}
                >
                  <Text style={[styles.skillTagText, { color: colors.text }]}>
                    +{skillsToLearn.length - 5} more
                  </Text>
                </View>
              )}
            </View>
          ) : (
            <Text style={[styles.emptyText, { color: colors.textTertiary }]}>
              No learning goals yet
            </Text>
          )}
        </Card>

        {/* My Listings */}
        <Card style={styles.listingsCard}>
          <View style={styles.skillsHeader}>
            <Text style={[styles.skillsTitle, { color: colors.text }]}>
              📝 My Skill Listings
            </Text>
            <TouchableOpacity onPress={() => navigation.navigate('MyListings')}>
              <Text style={[styles.manageLink, { color: colors.primary }]}>
                View All
              </Text>
            </TouchableOpacity>
          </View>

          {listings.length > 0 ? (
            <>
              {listings.slice(0, 3).map((listing) => (
                <ListingItem
                  key={listing.id}
                  listing={listing}
                  colors={colors}
                  onPress={() => navigation.navigate('SkillListing', { listingId: listing.id })}
                />
              ))}
              
              <Button
                title="Create New Listing"
                onPress={() => navigation.navigate('CreateListing')}
                variant="outline"
                fullWidth
                size="small"
                style={styles.createButton}
              />
            </>
          ) : (
            <View style={styles.emptyListings}>
              <Text style={[styles.emptyText, { color: colors.textTertiary }]}>
                You haven't created any listings yet
              </Text>
              <Button
                title="Create Your First Listing"
                onPress={() => navigation.navigate('CreateListing')}
                gradient
                style={styles.firstListingButton}
              />
            </View>
          )}
        </Card>

        {/* Account Settings */}
        <Card style={styles.settingsCard}>
          <Text style={[styles.skillsTitle, { color: colors.text }]}>
            ⚙️ Settings
          </Text>
          
          <SettingItem
            icon="🔔"
            label="Notifications"
            onPress={() => {}}
            colors={colors}
          />
          <SettingItem
            icon="🔐"
            label="Privacy & Security"
            onPress={() => {}}
            colors={colors}
          />
          <SettingItem
            icon="💳"
            label="Payment Methods"
            onPress={() => {}}
            colors={colors}
          />
          <SettingItem
            icon="❓"
            label="Help & Support"
            onPress={() => {}}
            colors={colors}
          />
        </Card>

        {/* Sign Out */}
        <Button
          title="Sign Out"
          onPress={handleSignOut}
          variant="ghost"
          fullWidth
          style={styles.signOutButton}
          textStyle={{ color: colors.error }}
        />

        {/* Version */}
        <Text style={[styles.version, { color: colors.textTertiary }]}>
          Version 1.0.0
        </Text>
      </ScrollView>
    </SafeAreaView>
  );
};

const StatCard = ({ icon, value, label, onPress, colors }) => (
  <TouchableOpacity
    onPress={onPress}
    disabled={!onPress}
    style={styles.statCard}
    activeOpacity={0.7}
  >
    <Card style={styles.statCardInner}>
      <Text style={styles.statIcon}>{icon}</Text>
      <Text style={[styles.statValue, { color: colors.text }]}>
        {value}
      </Text>
      <Text style={[styles.statLabel, { color: colors.textSecondary }]}>
        {label}
      </Text>
    </Card>
  </TouchableOpacity>
);

const ListingItem = ({ listing, colors, onPress }) => (
  <TouchableOpacity onPress={onPress} style={styles.listingItem}>
    <View style={styles.listingContent}>
      <Text style={[styles.listingTitle, { color: colors.text }]}>
        {listing.title}
      </Text>
      <View style={styles.listingMeta}>
        <Text style={[styles.listingPrice, { color: colors.primary }]}>
          ${listing.pricePerHour}/hr
        </Text>
        <Text style={[styles.listingRating, { color: colors.textSecondary }]}>
          ⭐ {listing.rating.toFixed(1)} • {listing.totalBookings} sessions
        </Text>
      </View>
    </View>
    <Text style={styles.arrow}>→</Text>
  </TouchableOpacity>
);

const SettingItem = ({ icon, label, onPress, colors }) => (
  <TouchableOpacity onPress={onPress} style={styles.settingItem}>
    <View style={styles.settingLeft}>
      <Text style={styles.settingIcon}>{icon}</Text>
      <Text style={[styles.settingLabel, { color: colors.text }]}>
        {label}
      </Text>
    </View>
    <Text style={styles.arrow}>→</Text>
  </TouchableOpacity>
);

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: spacing.xl,
  },
  loadingText: {
    fontSize: typography.sizes.xl,
    fontWeight: typography.weights.semiBold,
    marginBottom: spacing.md,
  },
  loadingSubtext: {
    fontSize: typography.sizes.sm,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    padding: spacing.lg,
  },
  header: {
    marginBottom: spacing.lg,
  },
  headerTitle: {
    fontSize: typography.sizes['3xl'],
    fontWeight: typography.weights.bold,
  },
  profileCard: {
    alignItems: 'center',
    padding: spacing.xl,
    marginBottom: spacing.lg,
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
    fontSize: typography.sizes['2xl'],
    fontWeight: typography.weights.bold,
    marginBottom: spacing.xs,
  },
  email: {
    fontSize: typography.sizes.base,
    marginBottom: spacing.sm,
  },
  bio: {
    fontSize: typography.sizes.sm,
    textAlign: 'center',
    lineHeight: typography.lineHeights.relaxed * typography.sizes.sm,
    marginTop: spacing.sm,
    marginBottom: spacing.md,
  },
  editButton: {
    marginTop: spacing.md,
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
  },
  statCardInner: {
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
  statLabel: {
    fontSize: typography.sizes.xs,
  },
  skillsCard: {
    marginBottom: spacing.lg,
  },
  skillsHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.md,
  },
  skillsTitle: {
    fontSize: typography.sizes.lg,
    fontWeight: typography.weights.semiBold,
  },
  manageLink: {
    fontSize: typography.sizes.sm,
    fontWeight: typography.weights.semiBold,
  },
  skillsList: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  skillTag: {
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderRadius: borderRadius.full,
  },
  skillTagText: {
    fontSize: typography.sizes.sm,
    color: '#FFFFFF',
    fontWeight: typography.weights.medium,
  },
  emptyText: {
    fontSize: typography.sizes.sm,
    fontStyle: 'italic',
  },
  listingsCard: {
    marginBottom: spacing.lg,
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
  listingPrice: {
    fontSize: typography.sizes.sm,
    fontWeight: typography.weights.semiBold,
  },
  listingRating: {
    fontSize: typography.sizes.sm,
  },
  arrow: {
    fontSize: typography.sizes.xl,
    color: '#B2BEC3',
  },
  emptyListings: {
    alignItems: 'center',
    paddingVertical: spacing.xl,
  },
  createButton: {
    marginTop: spacing.md,
  },
  firstListingButton: {
    marginTop: spacing.md,
  },
  settingsCard: {
    marginBottom: spacing.lg,
  },
  settingItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: '#DFE6E9',
  },
  settingLeft: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  settingIcon: {
    fontSize: typography.sizes.xl,
    marginRight: spacing.md,
  },
  settingLabel: {
    fontSize: typography.sizes.base,
  },
  signOutButton: {
    marginVertical: spacing.lg,
  },
  version: {
    fontSize: typography.sizes.xs,
    textAlign: 'center',
    marginBottom: spacing.xl,
  },
});

export default MyProfileScreen;