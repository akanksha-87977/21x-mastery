import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  SafeAreaView,
  ScrollView,
  TextInput,
  TouchableOpacity,
  FlatList,
} from 'react-native';
import { useApp } from '../../context/AppContext';
import { lightColors, darkColors } from '../../theme/colors';
import { typography } from '../../theme/typography';
import { spacing, borderRadius } from '../../theme/spacing';
import firebaseService from '../../services/firebase';
import marketplaceService from '../../services/marketplaceService';
import Card from '../../components/common/Card';
import Button from '../../components/common/Button';

const MarketplaceHomeScreen = ({ navigation }) => {
  const { theme, user } = useApp();
  const colors = theme === 'light' ? lightColors : darkColors;

  const [listings, setListings] = useState([]);
  const [filteredListings, setFilteredListings] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadListings();
  }, []);

  useEffect(() => {
    filterAndSearch();
  }, [searchTerm, selectedCategory, listings]);

  const loadListings = async () => {
    try {
      setLoading(true);
      const data = await firebaseService.getSkillListings();
      
      // Fetch user data for each listing
      const listingsWithUsers = await Promise.all(
        data.map(async (listing) => {
          const userData = await firebaseService.getUserProfile(listing.userId);
          return { ...listing, expert: userData };
        })
      );
      
      setListings(listingsWithUsers);
    } catch (error) {
      console.error('Load listings error:', error);
    } finally {
      setLoading(false);
    }
  };

  const filterAndSearch = () => {
    let result = listings;

    // Search
    if (searchTerm) {
      result = marketplaceService.searchListings(result, searchTerm);
    }

    // Filter by category
    if (selectedCategory !== 'all') {
      result = result.filter(l => l.category === selectedCategory);
    }

    setFilteredListings(result);
  };

  const renderSkillCard = ({ item }) => (
    <TouchableOpacity
      onPress={() => navigation.navigate('SkillListing', { listingId: item.id })}
      activeOpacity={0.9}
    >
      <Card style={styles.skillCard}>
        <View style={styles.skillHeader}>
          <View style={styles.expertInfo}>
            <View style={[styles.avatar, { backgroundColor: colors.primary }]}>
              <Text style={styles.avatarText}>
                {item.expert?.name?.charAt(0) || '?'}
              </Text>
            </View>
            <View style={styles.expertDetails}>
              <Text style={[styles.expertName, { color: colors.text }]}>
                {item.expert?.name || 'Anonymous'}
              </Text>
              <View style={styles.rating}>
                <Text style={styles.ratingText}>⭐ {item.rating.toFixed(1)}</Text>
                <Text style={[styles.reviewCount, { color: colors.textSecondary }]}>
                  ({item.totalReviews})
                </Text>
              </View>
            </View>
          </View>
          <View style={[styles.categoryBadge, { backgroundColor: colors.primaryLight }]}>
            <Text style={styles.categoryText}>{item.category}</Text>
          </View>
        </View>

        <Text style={[styles.skillTitle, { color: colors.text }]}>
          {item.title}
        </Text>
        
        <Text
          style={[styles.skillDescription, { color: colors.textSecondary }]}
          numberOfLines={2}
        >
          {item.description}
        </Text>

        <View style={styles.skillFooter}>
          <View style={styles.skills}>
            {item.skills?.slice(0, 3).map((skill, index) => (
              <View
                key={index}
                style={[styles.skillTag, { backgroundColor: colors.backgroundSecondary }]}
              >
                <Text style={[styles.skillTagText, { color: colors.text }]}>
                  {skill}
                </Text>
              </View>
            ))}
          </View>
          
          <View style={styles.priceContainer}>
            <Text style={[styles.price, { color: colors.primary }]}>
              ${item.pricePerHour}
            </Text>
            <Text style={[styles.priceUnit, { color: colors.textSecondary }]}>
              /hour
            </Text>
          </View>
        </View>

        <View style={styles.stats}>
          <Text style={[styles.statText, { color: colors.textSecondary }]}>
            📚 {item.totalBookings} sessions
          </Text>
        </View>
      </Card>
    </TouchableOpacity>
  );

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={[styles.title, { color: colors.text }]}>
          Skill Marketplace
        </Text>
        <Text style={[styles.subtitle, { color: colors.textSecondary }]}>
          Learn from experts, earn by teaching
        </Text>
      </View>

      {/* Search Bar */}
      <View style={[styles.searchContainer, { backgroundColor: colors.surface }]}>
        <Text style={styles.searchIcon}>🔍</Text>
        <TextInput
          style={[styles.searchInput, { color: colors.text }]}
          placeholder="Search skills..."
          placeholderTextColor={colors.textTertiary}
          value={searchTerm}
          onChangeText={setSearchTerm}
        />
      </View>

      {/* Categories */}
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        style={styles.categoriesContainer}
        contentContainerStyle={styles.categories}
      >
        <CategoryChip
          label="All"
          value="all"
          selected={selectedCategory === 'all'}
          onPress={() => setSelectedCategory('all')}
          colors={colors}
        />
        {marketplaceService.categories.map((category) => (
          <CategoryChip
            key={category}
            label={category}
            value={category}
            selected={selectedCategory === category}
            onPress={() => setSelectedCategory(category)}
            colors={colors}
          />
        ))}
      </ScrollView>

      {/* Create Listing CTA */}
      <Card
        gradient
        gradientColors={colors.gradient.primary}
        style={styles.ctaCard}
      >
        <Text style={styles.ctaTitle}>Share Your Expertise 🎓</Text>
        <Text style={styles.ctaText}>
          Teach what you know and earn money
        </Text>
        <Button
          title="Create Listing"
          onPress={() => navigation.navigate('CreateListing')}
          variant="outline"
          style={styles.ctaButton}
          textStyle={{ color: '#FFFFFF' }}
        />
      </Card>

      {/* Listings */}
      {loading ? (
        <View style={styles.centered}>
          <Text style={[styles.loadingText, { color: colors.textSecondary }]}>
            Loading skills...
          </Text>
        </View>
      ) : filteredListings.length === 0 ? (
        <View style={styles.centered}>
          <Text style={styles.emptyIcon}>🔍</Text>
          <Text style={[styles.emptyText, { color: colors.textSecondary }]}>
            No skills found
          </Text>
          <Text style={[styles.emptySubtext, { color: colors.textTertiary }]}>
            Try adjusting your search or filters
          </Text>
        </View>
      ) : (
        <FlatList
          data={filteredListings}
          renderItem={renderSkillCard}
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.listContent}
          showsVerticalScrollIndicator={false}
        />
      )}
    </SafeAreaView>
  );
};

const CategoryChip = ({ label, value, selected, onPress, colors }) => (
  <TouchableOpacity
    onPress={onPress}
    style={[
      styles.categoryChip,
      {
        backgroundColor: selected ? colors.primary : colors.surface,
        borderColor: selected ? colors.primary : colors.border,
      },
    ]}
  >
    <Text
      style={[
        styles.categoryChipText,
        { color: selected ? '#FFFFFF' : colors.text },
      ]}
    >
      {label}
    </Text>
  </TouchableOpacity>
);

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    padding: spacing.lg,
    paddingBottom: spacing.md,
  },
  title: {
    fontSize: typography.sizes['3xl'],
    fontWeight: typography.weights.bold,
  },
  subtitle: {
    fontSize: typography.sizes.sm,
    marginTop: spacing.xs,
  },
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginHorizontal: spacing.lg,
    marginBottom: spacing.md,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderRadius: borderRadius.md,
  },
  searchIcon: {
    fontSize: typography.sizes.xl,
    marginRight: spacing.sm,
  },
  searchInput: {
    flex: 1,
    fontSize: typography.sizes.base,
    paddingVertical: spacing.sm,
  },
  categoriesContainer: {
    marginBottom: spacing.md,
  },
  categories: {
    paddingHorizontal: spacing.lg,
    gap: spacing.sm,
  },
  categoryChip: {
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderRadius: borderRadius.full,
    borderWidth: 1,
  },
  categoryChipText: {
    fontSize: typography.sizes.sm,
    fontWeight: typography.weights.medium,
  },
  ctaCard: {
    marginHorizontal: spacing.lg,
    marginBottom: spacing.md,
    padding: spacing.lg,
    alignItems: 'center',
  },
  ctaTitle: {
    fontSize: typography.sizes.lg,
    fontWeight: typography.weights.bold,
    color: '#FFFFFF',
    marginBottom: spacing.xs,
  },
  ctaText: {
    fontSize: typography.sizes.sm,
    color: 'rgba(255, 255, 255, 0.9)',
    marginBottom: spacing.md,
  },
  ctaButton: {
    borderColor: '#FFFFFF',
    borderWidth: 2,
  },
  listContent: {
    padding: spacing.lg,
  },
  skillCard: {
    marginBottom: spacing.md,
  },
  skillHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: spacing.md,
  },
  expertInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  avatar: {
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: spacing.sm,
  },
  avatarText: {
    color: '#FFFFFF',
    fontSize: typography.sizes.lg,
    fontWeight: typography.weights.bold,
  },
  expertDetails: {
    flex: 1,
  },
  expertName: {
    fontSize: typography.sizes.base,
    fontWeight: typography.weights.semiBold,
  },
  rating: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: spacing.xs,
  },
  ratingText: {
    fontSize: typography.sizes.sm,
    marginRight: spacing.xs,
  },
  reviewCount: {
    fontSize: typography.sizes.xs,
  },
  categoryBadge: {
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
    borderRadius: borderRadius.sm,
  },
  categoryText: {
    fontSize: typography.sizes.xs,
    fontWeight: typography.weights.semiBold,
    color: '#FFFFFF',
  },
  skillTitle: {
    fontSize: typography.sizes.lg,
    fontWeight: typography.weights.bold,
    marginBottom: spacing.sm,
  },
  skillDescription: {
    fontSize: typography.sizes.sm,
    lineHeight: typography.lineHeights.normal * typography.sizes.sm,
    marginBottom: spacing.md,
  },
  skillFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.sm,
  },
  skills: {
    flexDirection: 'row',
    flex: 1,
    gap: spacing.xs,
    flexWrap: 'wrap',
  },
  skillTag: {
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
    borderRadius: borderRadius.sm,
  },
  skillTagText: {
    fontSize: typography.sizes.xs,
  },
  priceContainer: {
    flexDirection: 'row',
    alignItems: 'baseline',
    marginLeft: spacing.sm,
  },
  price: {
    fontSize: typography.sizes['2xl'],
    fontWeight: typography.weights.bold,
  },
  priceUnit: {
    fontSize: typography.sizes.xs,
    marginLeft: spacing.xs,
  },
  stats: {
    borderTopWidth: 1,
    borderTopColor: '#DFE6E9',
    paddingTop: spacing.sm,
  },
  statText: {
    fontSize: typography.sizes.xs,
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
    fontSize: 64,
    marginBottom: spacing.md,
  },
  emptyText: {
    fontSize: typography.sizes.lg,
    fontWeight: typography.weights.semiBold,
    marginBottom: spacing.xs,
  },
  emptySubtext: {
    fontSize: typography.sizes.sm,
    textAlign: 'center',
  },
});

export default MarketplaceHomeScreen;