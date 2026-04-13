import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  SafeAreaView,
  ScrollView,
  TouchableOpacity,
  Calendar,
} from 'react-native';
import { useApp } from '../../context/AppContext';
import { lightColors, darkColors } from '../../theme/colors';
import { typography } from '../../theme/typography';
import { spacing, borderRadius } from '../../theme/spacing';
import firebaseService from '../../services/firebase';
import paymentService from '../../services/paymentService';
import marketplaceService from '../../services/marketplaceService';
import Card from '../../components/common/Card';
import Button from '../../components/common/Button';
import Input from '../../components/common/Input';

const BookingScreen = ({ navigation, route }) => {
  const { theme, user } = useApp();
  const colors = theme === 'light' ? lightColors : darkColors;
  
  const { listing, expert } = route.params;
  
  const [selectedDate, setSelectedDate] = useState(new Date());
  const [selectedTime, setSelectedTime] = useState(null);
  const [duration, setDuration] = useState(1);
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(false);

  const timeSlots = marketplaceService.generateTimeSlots(selectedDate);
  const totalCost = listing.pricePerHour * duration;
  const breakdown = marketplaceService.calculateFee(totalCost);

  const handleBooking = async () => {
    if (!selectedTime) {
      alert('Please select a time slot');
      return;
    }

    try {
      setLoading(true);

      // Process payment
      const payment = await paymentService.processPayment(
        user.paymentMethodId,
        totalCost
      );

      if (!payment.success) {
        throw new Error('Payment failed');
      }

      // Create booking
      const bookingData = {
        listingId: listing.id,
        sellerId: listing.userId,
        buyerId: user.userId,
        date: selectedDate.toISOString(),
        time: selectedTime,
        duration,
        totalCost,
        expertEarnings: breakdown.expertEarnings,
        platformFee: breakdown.fee,
        message,
        transactionId: payment.transactionId,
      };

      await firebaseService.createBooking(bookingData);

      // Update expert earnings
      await firebaseService.updateEarnings(
        listing.userId,
        breakdown.expertEarnings,
        'add'
      );

      alert('🎉 Booking confirmed! Check your email for details.');
      navigation.navigate('MarketplaceHome');
    } catch (error) {
      console.error('Booking error:', error);
      alert('Booking failed. Please try again.');
    } finally {
      setLoading(false);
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
        <View style={styles.header}>
          <Text style={[styles.title, { color: colors.text }]}>
            Book a Session
          </Text>
          <Text style={[styles.subtitle, { color: colors.textSecondary }]}>
            with {expert?.name}
          </Text>
        </View>

        {/* Listing Summary */}
        <Card style={styles.summaryCard}>
          <Text style={[styles.listingTitle, { color: colors.text }]}>
            {listing.title}
          </Text>
          <View style={styles.priceRow}>
            <Text style={[styles.price, { color: colors.primary }]}>
              ${listing.pricePerHour}
            </Text>
            <Text style={[styles.priceUnit, { color: colors.textSecondary }]}>
              per hour
            </Text>
          </View>
        </Card>

        {/* Duration Selection */}
        <Card style={styles.durationCard}>
          <Text style={[styles.sectionTitle, { color: colors.text }]}>
            Session Duration
          </Text>
          <View style={styles.durationOptions}>
            {[1, 2, 3, 4].map((hours) => (
              <TouchableOpacity
                key={hours}
                onPress={() => setDuration(hours)}
                style={[
                  styles.durationOption,
                  {
                    backgroundColor: duration === hours ? colors.primary : colors.surface,
                    borderColor: colors.border,
                  },
                ]}
              >
                <Text
                  style={[
                    styles.durationText,
                    { color: duration === hours ? '#FFFFFF' : colors.text },
                  ]}
                >
                  {hours} {hours === 1 ? 'hour' : 'hours'}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </Card>

        {/* Date Selection */}
        <Card style={styles.dateCard}>
          <Text style={[styles.sectionTitle, { color: colors.text }]}>
            Select Date
          </Text>
          {/* Simplified date selector - in production, use react-native-calendars */}
          <View style={styles.dateSelector}>
            <Text style={[styles.selectedDate, { color: colors.text }]}>
              📅 {selectedDate.toLocaleDateString('en-US', {
                weekday: 'long',
                year: 'numeric',
                month: 'long',
                day: 'numeric',
              })}
            </Text>
          </View>
        </Card>

        {/* Time Slots */}
        <Card style={styles.timeCard}>
          <Text style={[styles.sectionTitle, { color: colors.text }]}>
            Available Time Slots
          </Text>
          <View style={styles.timeSlots}>
            {timeSlots.map((slot, index) => (
              <TouchableOpacity
                key={index}
                onPress={() => slot.available && setSelectedTime(slot.time)}
                disabled={!slot.available}
                style={[
                  styles.timeSlot,
                  {
                    backgroundColor:
                      selectedTime === slot.time
                        ? colors.primary
                        : slot.available
                        ? colors.surface
                        : colors.backgroundSecondary,
                    borderColor: colors.border,
                  },
                ]}
              >
                <Text
                  style={[
                    styles.timeSlotText,
                    {
                      color:
                        selectedTime === slot.time
                          ? '#FFFFFF'
                          : slot.available
                          ? colors.text
                          : colors.textTertiary,
                    },
                  ]}
                >
                  {slot.display}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </Card>

        {/* Message to Expert */}
        <Card style={styles.messageCard}>
          <Input
            label="Message to Expert (Optional)"
            value={message}
            onChangeText={setMessage}
            placeholder="Let them know what you want to learn..."
            multiline
            numberOfLines={4}
          />
        </Card>

        {/* Price Breakdown */}
        <Card style={styles.breakdownCard}>
          <Text style={[styles.sectionTitle, { color: colors.text }]}>
            Price Breakdown
          </Text>
          
          <PriceRow
            label={`${duration} hour session`}
            value={`$${totalCost.toFixed(2)}`}
            colors={colors}
          />
          <PriceRow
            label="Platform fee"
            value="Included"
            colors={colors}
          />
          
          <View style={styles.divider} />
          
          <PriceRow
            label="Total"
            value={`$${totalCost.toFixed(2)}`}
            colors={colors}
            bold
          />
        </Card>

        {/* Terms */}
        <Card style={styles.termsCard}>
          <Text style={[styles.termsTitle, { color: colors.text }]}>
            📋 Booking Terms
          </Text>
          <Text style={[styles.termsText, { color: colors.textSecondary }]}>
            • Full refund if cancelled 24 hours before session
          </Text>
          <Text style={[styles.termsText, { color: colors.textSecondary }]}>
            • Expert will contact you to confirm details
          </Text>
          <Text style={[styles.termsText, { color: colors.textSecondary }]}>
            • Session conducted via video call
          </Text>
        </Card>

        {/* Submit */}
        <Button
          title={`Confirm Booking - $${totalCost.toFixed(2)}`}
          onPress={handleBooking}
          gradient
          fullWidth
          size="large"
          loading={loading}
          disabled={!selectedTime}
          style={styles.submitButton}
        />

        <View style={styles.bottomPadding} />
      </ScrollView>
    </SafeAreaView>
  );
};

const PriceRow = ({ label, value, colors, bold }) => (
  <View style={styles.priceRowContainer}>
    <Text
      style={[
        styles.priceLabel,
        { color: colors.textSecondary },
        bold && { fontWeight: typography.weights.bold, color: colors.text },
      ]}
    >
      {label}
    </Text>
    <Text
      style={[
        styles.priceValue,
        { color: colors.text },
        bold && { fontWeight: typography.weights.bold, fontSize: typography.sizes.xl },
      ]}
    >
      {value}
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
  header: {
    marginBottom: spacing.xl,
  },
  title: {
    fontSize: typography.sizes['3xl'],
    fontWeight: typography.weights.bold,
  },
  subtitle: {
    fontSize: typography.sizes.base,
    marginTop: spacing.xs,
  },
  summaryCard: {
    marginBottom: spacing.md,
  },
  listingTitle: {
    fontSize: typography.sizes.lg,
    fontWeight: typography.weights.semiBold,
    marginBottom: spacing.sm,
  },
  priceRow: {
    flexDirection: 'row',
    alignItems: 'baseline',
  },
  price: {
    fontSize: typography.sizes['2xl'],
    fontWeight: typography.weights.bold,
  },
  priceUnit: {
    fontSize: typography.sizes.sm,
    marginLeft: spacing.xs,
  },
  durationCard: {
    marginBottom: spacing.md,
  },
  sectionTitle: {
    fontSize: typography.sizes.base,
    fontWeight: typography.weights.semiBold,
    marginBottom: spacing.md,
  },
  durationOptions: {
    flexDirection: 'row',
    gap: spacing.sm,
  },
  durationOption: {
    flex: 1,
    paddingVertical: spacing.md,
    borderRadius: borderRadius.md,
    alignItems: 'center',
    borderWidth: 2,
  },
  durationText: {
    fontSize: typography.sizes.sm,
    fontWeight: typography.weights.medium,
  },
  dateCard: {
    marginBottom: spacing.md,
  },
  dateSelector: {
    padding: spacing.md,
    backgroundColor: 'rgba(108, 92, 231, 0.1)',
    borderRadius: borderRadius.md,
  },
  selectedDate: {
    fontSize: typography.sizes.base,
    fontWeight: typography.weights.medium,
  },
  timeCard: {
    marginBottom: spacing.md,
  },
  timeSlots: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  timeSlot: {
    width: '30%',
    paddingVertical: spacing.md,
    borderRadius: borderRadius.md,
    alignItems: 'center',
    borderWidth: 1,
  },
  timeSlotText: {
    fontSize: typography.sizes.sm,
    fontWeight: typography.weights.medium,
  },
  messageCard: {
    marginBottom: spacing.md,
  },
  breakdownCard: {
    marginBottom: spacing.md,
  },
  priceRowContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: spacing.sm,
  },
  priceLabel: {
    fontSize: typography.sizes.base,
  },
  priceValue: {
    fontSize: typography.sizes.base,
  },
  divider: {
    height: 1,
    backgroundColor: '#DFE6E9',
    marginVertical: spacing.sm,
  },
  termsCard: {
    marginBottom: spacing.md,
    backgroundColor: 'rgba(108, 92, 231, 0.05)',
  },
  termsTitle: {
    fontSize: typography.sizes.base,
    fontWeight: typography.weights.semiBold,
    marginBottom: spacing.sm,
  },
  termsText: {
    fontSize: typography.sizes.sm,
    marginBottom: spacing.xs,
    lineHeight: typography.lineHeights.normal * typography.sizes.sm,
  },
  submitButton: {
    marginTop: spacing.lg,
  },
  bottomPadding: {
    height: spacing.xl,
  },
});

export default BookingScreen;