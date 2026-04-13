import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  SafeAreaView,
  FlatList,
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

const MyListingsScreen = ({ navigation }) => {
  const { theme, user } = useApp();
  const colors = theme === 'light' ? lightColors : darkColors;

  const [listings, setListings] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadListings();
  }, []);

  const loadListings = async () => {
    try {
      setLoading(true);
      const userListings = await firebaseService.getUserListings(user.userId);
      setListings(userListings);
    } catch (error) {
      console.error('Load listings error:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleToggleStatus = async (listingId, currentStatus) => {
    const newStatus = currentStatus === 'active' ? 'paused' : 'active';
    
    Alert.alert(
      newStatus === 'active' ? 'Activate Listing' : 'Pause Listing',
      `Are you sure you want to ${newStatus === 'active' ? 'activate' : 'pause'} this listing?`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Confirm',
          onPress: async () => {
            try {
              await firebaseService.updateSkillListing(listingId, {
                status: newStatus,
              });
              await loadListings();
            } catch (error) {
              Alert.alert('Error', 'Failed to update listing status');
            }
          },
        },
      ]
    );
  };

  const renderListingItem = ({ item }) => (
    <Card style={styles.listingCard}>
      <View style={styles.listingHeader}>
        <View
          style={[
            styles.statusBadge,
            {
              backgroundColor:
                item.status === 'active' ? colors.success : colors.warning,
            },
          ]}
        >
          <Text style={styles.statusText}>{item.status}</Text>
        </View>
        <Text style={[styles.category, { color: colors.textSecondary }]}>
          {item.category}
        </Text>
      </View>

      <Text style={[styles.listingTitle, { color: colors.text }]}>
        {item.title}
      </Text>

      <Text
        style={[styles.listingDescription, { color: colors.textSecondary }]}
        numberOfLines={2}
      >
        {item.description}
      </Text>

      <View style={styles.listingStats}>
        <View style={styles.stat}>
          <Text style={styles.statIcon}>⭐</Text>
          <Text style={[styles.statText, { color: colors.textSecondary }]}>
            {item.rating.toFixed(1)} ({item.totalReviews})
          </Text>
        </View>
        <View style={styles.stat}>
          <Text style={styles.statIcon}>📚</Text>
          <Text style={[styles.statText, { color: colors.textSecondary }]}>
            {item.totalBookings} bookings
          </Text>
        </View>
        <View style={styles.stat}>
          <Text style={[styles.price, { color: colors.primary }]}>
            ${item.pricePerHour}/hr
          </Text>
        </View>
      </View>

      <View style={styles.listingActions}>
        <Button
          title="View"
          onPress={() => navigation.navigate('SkillListing', { listingId: item.id })}
          variant="outline"
          size="small"
          style={styles.actionButton}
        />
        <Button
          title={item.status === 'active' ? 'Pause' : 'Activate'}
          onPress={() => handleToggleStatus(item.id, item.status)}
          variant="ghost"
          size="small"
          style={styles.actionButton}
        />
      </View>
    </Card>
  );

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
      <View style={styles.header}>
        <Text style={[styles.title, { color: colors.text }]}>
          My Listings
        </Text>
        <Button
          title="+ New"
          onPress={() => navigation.navigate('CreateListing')}
          size="small"
        />
      </View>

      {loading ? (
        <View style={styles.centered}>
          <Text style={[styles.loadingText, { color: colors.textSecondary }]}>
            Loading...
          </Text>
        </View>
      ) : listings.length > 0 ? (
        <FlatList
          data={listings}
          renderItem={renderListingItem}
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.listContent}
          showsVerticalScrollIndicator={false}
        />
      ) : (
        <View style={styles.centered}>
          <Text style={styles.emptyIcon}>📝</Text>
          <Text style={[styles.emptyText, { color: colors.text }]}>
            No Listings Yet
          </Text>
          <Text style={[styles.emptySubtext, { color: colors.textSecondary }]}>
            Create your first listing to start earning
          </Text>
          <Button
            title="Create Listing"
            onPress={() => navigation.navigate('CreateListing')}
            gradient
            style={styles.createButton}
          />
        </View>
      )}
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: spacing.lg,
  },
  title: {
    fontSize: typography.sizes['2xl'],
    fontWeight: typography.weights.bold,
  },
  listContent: {
    padding: spacing.lg,
  },
  listingCard: {
    marginBottom: spacing.md,
  },
  listingHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.sm,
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
  category: {
    fontSize: typography.sizes.sm,
  },
  listingTitle: {
    fontSize: typography.sizes.lg,
    fontWeight: typography.weights.semiBold,
    marginBottom: spacing.sm,
  },
  listingDescription: {
    fontSize: typography.sizes.sm,
    lineHeight: typography.lineHeights.normal * typography.sizes.sm,
    marginBottom: spacing.md,
  },
  listingStats: {
    flexDirection: 'row',
    gap: spacing.lg,
    marginBottom: spacing.md,
    paddingTop: spacing.sm,
    borderTopWidth: 1,
    borderTopColor: '#DFE6E9',
  },
  stat: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  statIcon: {
    fontSize: typography.sizes.base,
    marginRight: spacing.xs,
  },
  statText: {
    fontSize: typography.sizes.sm,
  },
  price: {
    fontSize: typography.sizes.base,
    fontWeight: typography.weights.bold,
  },
  listingActions: {
    flexDirection: 'row',
    gap: spacing.sm,
  },
  actionButton: {
    flex: 1,
  },
  centered: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: spacing.xl,
  },
  loadingText: {
    fontSize: typography.sizes.base,
  },
  emptyIcon: {
    fontSize: 80,
    marginBottom: spacing.lg,
  },
  emptyText: {
    fontSize: typography.sizes.xl,
    fontWeight: typography.weights.bold,
    marginBottom: spacing.xs,
  },
  emptySubtext: {
    fontSize: typography.sizes.base,
    textAlign: 'center',
    marginBottom: spacing.xl,
  },
  createButton: {
    marginTop: spacing.md,
  },
});

export default MyListingsScreen;