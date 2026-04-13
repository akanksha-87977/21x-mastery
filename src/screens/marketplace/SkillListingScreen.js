import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  SafeAreaView,
  ScrollView,
  TouchableOpacity,
  Image,
} from 'react-native';
import { useApp } from '../../context/AppContext';
import { lightColors, darkColors } from '../../theme/colors';
import { typography } from '../../theme/typography';
import { spacing, borderRadius } from '../../theme/spacing';
import firebaseService from '../../services/firebase';
import Card from '../../components/common/Card';
import Button from '../../components/common/Button';

const SkillListingScreen = ({ navigation, route }) => {
  const { theme, user } = useApp();
  const colors = theme === 'light' ? lightColors : darkColors;
  
  const { listingId } = route.params;
  
  const [listing, setListing] = useState(null);
  const [expert, setExpert] = useState(null);
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadListingData();
  }, [listingId]);

  const loadListingData = async () => {
    try {
      setLoading(true);
      
      // Load listing
      const listingData = await firebaseService.getSkillListing(listingId);
      setListing(listingData);
      
      // Load expert profile
      const expertData = await firebaseService.getUserProfile(listingData.userId);
      setExpert(expertData);
      
      // Load reviews
      const reviewsData = await firebaseService.getListingReviews(listingId);
      setReviews(reviewsData);
    } catch (error) {
      console.error('Load listing error:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleBookNow = () => {
    navigation.navigate('Booking', {
      listing,
      expert,
    });
  };

  const handleContactExpert = async () => {
    try {
      const conversation = await firebaseService.getOrCreateConversation(
        user.userId,
        listing.userId
      );
      
      navigation.navigate('Chat', {
        conversationId: conversation.id,
        expertName: expert?.name,
      });
    } catch (error) {
      console.error('Contact expert error:', error);
    }
  };

  if (loading || !listing) {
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

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Expert Header */}
        <Card style={styles.expertCard}>
          <View style={styles.expertHeader}>
            <View style={[styles.avatar, { backgroundColor: colors.primary }]}>
              <Text style={styles.avatarText}>
                {expert?.name?.charAt(0) || '?'}
              </Text>
            </View>
            <View style={styles.expertInfo}>
              <Text style={[styles.expertName, { color: colors.text }]}>
                {expert?.name || 'Anonymous'}
              </Text>
              <View style={styles.rating}>
                <Text style={styles.ratingStars}>
                  {'⭐'.repeat(Math.round(listing.rating))}
                </Text>
                <Text style={[styles.ratingText, { color: colors.textSecondary }]}>
                  {listing.rating.toFixed(1)} ({listing.totalReviews} reviews)
                </Text>
              </View>
              <View style={styles.badges}>
                <View style={[styles.badge, { backgroundColor: colors.primaryLight }]}>
                  <Text style={styles.badgeText}>
                    {listing.experienceLevel}
                  </Text>
                </View>
                <View style={[styles.badge, { backgroundColor: colors.secondaryLight }]}>
                  <Text style={styles.badgeText}>
                    {listing.totalBookings} sessions
                  </Text>
                </View>
              </View>
            </View>
          </View>

          <TouchableOpacity
            onPress={() => navigation.navigate('ExpertProfile', { userId: listing.userId })}
            style={styles.viewProfileButton}
          >
            <Text style={[styles.viewProfileText, { color: colors.primary }]}>
              View Full Profile →
            </Text>
          </TouchableOpacity>
        </Card>

        {/* Title & Category */}
        <Card style={styles.titleCard}>
          <View style={[styles.categoryBadge, { backgroundColor: colors.primary }]}>
            <Text style={styles.categoryText}>{listing.category}</Text>
          </View>
          <Text style={[styles.title, { color: colors.text }]}>
            {listing.title}
          </Text>
        </Card>

        {/* Description */}
        <Card style={styles.descriptionCard}>
          <Text style={[styles.sectionTitle, { color: colors.text }]}>
            About This Session
          </Text>
          <Text style={[styles.description, { color: colors.textSecondary }]}>
            {listing.description}
          </Text>
        </Card>

        {/* Skills */}
        <Card style={styles.skillsCard}>
          <Text style={[styles.sectionTitle, { color: colors.text }]}>
            What You'll Learn
          </Text>
          <View style={styles.skillsList}>
            {listing.skills?.map((skill, index) => (
              <View
                key={index}
                style={[styles.skillTag, { backgroundColor: colors.backgroundSecondary }]}
              >
                <Text style={styles.skillIcon}>✓</Text>
                <Text style={[styles.skillText, { color: colors.text }]}>
                  {skill}
                </Text>
              </View>
            ))}
          </View>
        </Card>

        {/* Pricing */}
        <Card
          gradient
          gradientColors={colors.gradient.primary}
          style={styles.pricingCard}
        >
          <View style={styles.pricingContent}>
            <View>
              <Text style={styles.pricingLabel}>Price</Text>
              <View style={styles.priceRow}>
                <Text style={styles.price}>${listing.pricePerHour}</Text>
                <Text style={styles.priceUnit}>/hour</Text>
              </View>
            </View>
            <View style={styles.pricingFeatures}>
              <PricingFeature text="1-on-1 session" />
              <PricingFeature text="Personalized guidance" />
              <PricingFeature text="Flexible scheduling" />
            </View>
          </View>
        </Card>

        {/* Reviews */}
        {reviews.length > 0 && (
          <Card style={styles.reviewsCard}>
            <Text style={[styles.sectionTitle, { color: colors.text }]}>
              Student Reviews ({reviews.length})
            </Text>
            
            {reviews.slice(0, 3).map((review, index) => (
              <ReviewCard key={index} review={review} colors={colors} />
            ))}

            {reviews.length > 3 && (
              <TouchableOpacity style={styles.viewAllReviews}>
                <Text style={[styles.viewAllText, { color: colors.primary }]}>
                  View All {reviews.length} Reviews →
                </Text>
              </TouchableOpacity>
            )}
          </Card>
        )}

        {/* Availability */}
        <Card style={styles.availabilityCard}>
          <Text style={[styles.sectionTitle, { color: colors.text }]}>
            Availability
          </Text>
          <View style={styles.availabilityBadge}>
            <Text style={styles.availabilityIcon}>📅</Text>
            <Text style={[styles.availabilityText, { color: colors.text }]}>
              {listing.availability === 'flexible' ? 'Flexible scheduling' : listing.availability}
            </Text>
          </View>
        </Card>

        {/* Bottom Padding */}
        <View style={styles.bottomPadding} />
      </ScrollView>

      {/* Bottom Action Bar */}
      <View style={[styles.actionBar, { backgroundColor: colors.surface }]}>
        <TouchableOpacity
          onPress={handleContactExpert}
          style={[styles.contactButton, { borderColor: colors.primary }]}
        >
          <Text style={[styles.contactButtonText, { color: colors.primary }]}>
            💬 Message
          </Text>
        </TouchableOpacity>
        
        <Button
          title="Book Session"
          onPress={handleBookNow}
          gradient
          style={styles.bookButton}
        />
      </View>
    </SafeAreaView>
  );
};

const PricingFeature = ({ text }) => (
  <View style={styles.pricingFeature}>
    <Text style={styles.featureIcon}>✓</Text>
    <Text style={styles.featureText}>{text}</Text>
  </View>
);

const ReviewCard = ({ review, colors }) => (
  <View style={styles.reviewCard}>
    <View style={styles.reviewHeader}>
      <View style={[styles.reviewAvatar, { backgroundColor: colors.primary }]}>
        <Text style={styles.reviewAvatarText}>
          {review.studentName?.charAt(0) || 'A'}
        </Text>
      </View>
      <View style={styles.reviewInfo}>
        <Text style={[styles.reviewName, { color: colors.text }]}>
          {review.studentName || 'Anonymous'}
        </Text>
        <Text style={styles.reviewRating}>
          {'⭐'.repeat(review.rating)}
        </Text>
      </View>
      <Text style={[styles.reviewDate, { color: colors.textTertiary }]}>
        {new Date(review.createdAt?.toDate()).toLocaleDateString()}
      </Text>
    </View>
    <Text style={[styles.reviewText, { color: colors.textSecondary }]}>
      {review.comment}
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
  expertCard: {
    marginBottom: spacing.md,
  },
  expertHeader: {
    flexDirection: 'row',
    marginBottom: spacing.md,
  },
  avatar: {
    width: 64,
    height: 64,
    borderRadius: 32,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: spacing.md,
  },
  avatarText: {
    color: '#FFFFFF',
    fontSize: typography.sizes['2xl'],
    fontWeight: typography.weights.bold,
  },
  expertInfo: {
    flex: 1,
  },
  expertName: {
    fontSize: typography.sizes.xl,
    fontWeight: typography.weights.bold,
    marginBottom: spacing.xs,
  },
  rating: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: spacing.sm,
  },
  ratingStars: {
    fontSize: typography.sizes.sm,
    marginRight: spacing.xs,
  },
  ratingText: {
    fontSize: typography.sizes.sm,
  },
  badges: {
    flexDirection: 'row',
    gap: spacing.xs,
  },
  badge: {
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
    borderRadius: borderRadius.sm,
  },
  badgeText: {
    fontSize: typography.sizes.xs,
    color: '#FFFFFF',
    fontWeight: typography.weights.semiBold,
    textTransform: 'capitalize',
  },
  viewProfileButton: {
    alignItems: 'center',
    paddingTop: spacing.sm,
    borderTopWidth: 1,
    borderTopColor: '#DFE6E9',
  },
  viewProfileText: {
    fontSize: typography.sizes.sm,
    fontWeight: typography.weights.semiBold,
  },
  titleCard: {
    marginBottom: spacing.md,
  },
  categoryBadge: {
    alignSelf: 'flex-start',
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs,
    borderRadius: borderRadius.full,
    marginBottom: spacing.md,
  },
  categoryText: {
    color: '#FFFFFF',
    fontSize: typography.sizes.sm,
    fontWeight: typography.weights.semiBold,
  },
  title: {
    fontSize: typography.sizes['2xl'],
    fontWeight: typography.weights.bold,
    lineHeight: typography.lineHeights.tight * typography.sizes['2xl'],
  },
  descriptionCard: {
    marginBottom: spacing.md,
  },
  sectionTitle: {
    fontSize: typography.sizes.lg,
    fontWeight: typography.weights.semiBold,
    marginBottom: spacing.md,
  },
  description: {
    fontSize: typography.sizes.base,
    lineHeight: typography.lineHeights.relaxed * typography.sizes.base,
  },
  skillsCard: {
    marginBottom: spacing.md,
  },
  skillsList: {
    gap: spacing.sm,
  },
  skillTag: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: spacing.md,
    borderRadius: borderRadius.md,
  },
  skillIcon: {
    fontSize: typography.sizes.base,
    marginRight: spacing.sm,
    color: '#00B894',
  },
  skillText: {
    fontSize: typography.sizes.base,
    fontWeight: typography.weights.medium,
  },
  pricingCard: {
    marginBottom: spacing.md,
    padding: spacing.xl,
  },
  pricingContent: {
    gap: spacing.lg,
  },
  pricingLabel: {
    fontSize: typography.sizes.sm,
    color: 'rgba(255, 255, 255, 0.8)',
    marginBottom: spacing.xs,
  },
  priceRow: {
    flexDirection: 'row',
    alignItems: 'baseline',
  },
  price: {
    fontSize: typography.sizes['4xl'],
    fontWeight: typography.weights.bold,
    color: '#FFFFFF',
  },
  priceUnit: {
    fontSize: typography.sizes.base,
    color: 'rgba(255, 255, 255, 0.9)',
    marginLeft: spacing.xs,
  },
  pricingFeatures: {
    gap: spacing.sm,
  },
  pricingFeature: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  featureIcon: {
    color: '#FFFFFF',
    fontSize: typography.sizes.base,
    marginRight: spacing.sm,
  },
  featureText: {
    color: '#FFFFFF',
    fontSize: typography.sizes.sm,
  },
  reviewsCard: {
    marginBottom: spacing.md,
  },
  reviewCard: {
    paddingVertical: spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: '#DFE6E9',
  },
  reviewHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: spacing.sm,
  },
  reviewAvatar: {
    width: 32,
    height: 32,
    borderRadius: 16,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: spacing.sm,
  },
  reviewAvatarText: {
    color: '#FFFFFF',
    fontSize: typography.sizes.sm,
    fontWeight: typography.weights.bold,
  },
  reviewInfo: {
    flex: 1,
  },
  reviewName: {
    fontSize: typography.sizes.sm,
    fontWeight: typography.weights.semiBold,
  },
  reviewRating: {
    fontSize: typography.sizes.xs,
    marginTop: spacing.xs,
  },
  reviewDate: {
    fontSize: typography.sizes.xs,
  },
  reviewText: {
    fontSize: typography.sizes.sm,
    lineHeight: typography.lineHeights.normal * typography.sizes.sm,
  },
  viewAllReviews: {
    paddingTop: spacing.md,
    alignItems: 'center',
  },
  viewAllText: {
    fontSize: typography.sizes.sm,
    fontWeight: typography.weights.semiBold,
  },
  availabilityCard: {
    marginBottom: spacing.md,
  },
  availabilityBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: spacing.md,
    backgroundColor: 'rgba(108, 92, 231, 0.1)',
    borderRadius: borderRadius.md,
  },
  availabilityIcon: {
    fontSize: typography.sizes.xl,
    marginRight: spacing.sm,
  },
  availabilityText: {
    fontSize: typography.sizes.base,
  },
  bottomPadding: {
    height: 100,
  },
  actionBar: {
    flexDirection: 'row',
    padding: spacing.lg,
    borderTopWidth: 1,
    borderTopColor: '#DFE6E9',
    gap: spacing.md,
  },
  contactButton: {
    flex: 1,
    paddingVertical: spacing.md,
    borderRadius: borderRadius.md,
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  contactButtonText: {
    fontSize: typography.sizes.base,
    fontWeight: typography.weights.semiBold,
  },
  bookButton: {
    flex: 2,
  },
});

export default SkillListingScreen;