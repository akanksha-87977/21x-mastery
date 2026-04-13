import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  SafeAreaView,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
  TouchableOpacity,
} from 'react-native';
import { useApp } from '../../context/AppContext';
import { lightColors, darkColors } from '../../theme/colors';
import { typography } from '../../theme/typography';
import { spacing } from '../../theme/spacing';
import firebaseService from '../../services/firebase';
import marketplaceService from '../../services/marketplaceService';
import Input from '../../components/common/Input';
import Button from '../../components/common/Button';
import Card from '../../components/common/Card';

const CreateListingScreen = ({ navigation }) => {
  const { theme, user } = useApp();
  const colors = theme === 'light' ? lightColors : darkColors;

  const [formData, setFormData] = useState({
    title: '',
    description: '',
    category: '',
    pricePerHour: '',
    experienceLevel: 'intermediate',
    skills: [],
    availability: 'flexible',
  });

  const [currentSkill, setCurrentSkill] = useState('');
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);

  const handleAddSkill = () => {
    if (currentSkill.trim()) {
      setFormData({
        ...formData,
        skills: [...formData.skills, currentSkill.trim()],
      });
      setCurrentSkill('');
    }
  };

  const handleRemoveSkill = (index) => {
    setFormData({
      ...formData,
      skills: formData.skills.filter((_, i) => i !== index),
    });
  };

  const handleSubmit = async () => {
    // Validate
    const validation = marketplaceService.validateListing(formData);
    
    if (!validation.isValid) {
      setErrors(validation.errors);
      return;
    }

    try {
      setLoading(true);
      
      const listingData = {
        ...formData,
        pricePerHour: parseFloat(formData.pricePerHour),
      };

      await firebaseService.createSkillListing(user.userId, listingData);
      
      alert('✅ Listing created successfully!');
      navigation.goBack();
    } catch (error) {
      console.error('Create listing error:', error);
      alert('Failed to create listing. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={styles.keyboardView}
      >
        <ScrollView
          style={styles.scrollView}
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
        >
          <View style={styles.header}>
            <Text style={[styles.title, { color: colors.text }]}>
              Create Skill Listing
            </Text>
            <Text style={[styles.subtitle, { color: colors.textSecondary }]}>
              Share your expertise and start earning
            </Text>
          </View>

          {/* Title */}
          <Input
            label="Listing Title *"
            value={formData.title}
            onChangeText={(text) => setFormData({ ...formData, title: text })}
            placeholder="e.g., Expert Python Programming Tutor"
            error={errors.title}
          />

          {/* Description */}
          <Input
            label="Description *"
            value={formData.description}
            onChangeText={(text) => setFormData({ ...formData, description: text })}
            placeholder="Describe what you'll teach and your experience..."
            multiline
            numberOfLines={6}
            error={errors.description}
          />

          {/* Category */}
          <View style={styles.fieldContainer}>
            <Text style={[styles.label, { color: colors.text }]}>
              Category *
            </Text>
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              style={styles.categoryScroll}
            >
              {marketplaceService.categories.map((cat) => (
                <TouchableOpacity
                  key={cat}
                  onPress={() => setFormData({ ...formData, category: cat })}
                  style={[
                    styles.categoryOption,
                    {
                      backgroundColor:
                        formData.category === cat ? colors.primary : colors.surface,
                      borderColor: colors.border,
                    },
                  ]}
                >
                  <Text
                    style={[
                      styles.categoryOptionText,
                      {
                        color: formData.category === cat ? '#FFFFFF' : colors.text,
                      },
                    ]}
                  >
                    {cat}
                  </Text>
                </TouchableOpacity>
              ))}
            </ScrollView>
            {errors.category && (
              <Text style={[styles.errorText, { color: colors.error }]}>
                {errors.category}
              </Text>
            )}
          </View>

          {/* Price */}
          <Input
            label="Price per Hour (USD) *"
            value={formData.pricePerHour}
            onChangeText={(text) => setFormData({ ...formData, pricePerHour: text })}
            placeholder="25"
            keyboardType="numeric"
            error={errors.pricePerHour}
          />

          {/* Experience Level */}
          <View style={styles.fieldContainer}>
            <Text style={[styles.label, { color: colors.text }]}>
              Your Experience Level
            </Text>
            <View style={styles.experienceOptions}>
              {['beginner', 'intermediate', 'expert'].map((level) => (
                <TouchableOpacity
                  key={level}
                  onPress={() => setFormData({ ...formData, experienceLevel: level })}
                  style={[
                    styles.experienceOption,
                    {
                      backgroundColor:
                        formData.experienceLevel === level
                          ? colors.primary
                          : colors.surface,
                      borderColor: colors.border,
                    },
                  ]}
                >
                  <Text
                    style={[
                      styles.experienceOptionText,
                      {
                        color:
                          formData.experienceLevel === level ? '#FFFFFF' : colors.text,
                      },
                    ]}
                  >
                    {level.charAt(0).toUpperCase() + level.slice(1)}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>

          {/* Skills */}
          <View style={styles.fieldContainer}>
            <Text style={[styles.label, { color: colors.text }]}>
              Skills You'll Teach *
            </Text>
            <View style={styles.skillInput}>
              <Input
                value={currentSkill}
                onChangeText={setCurrentSkill}
                placeholder="Add a skill"
                style={{ marginBottom: 0 }}
              />
              <Button
                title="Add"
                onPress={handleAddSkill}
                size="small"
                style={styles.addButton}
              />
            </View>
            
            <View style={styles.skillsList}>
              {formData.skills.map((skill, index) => (
                <View
                  key={index}
                  style={[styles.skillChip, { backgroundColor: colors.primary }]}
                >
                  <Text style={styles.skillChipText}>{skill}</Text>
                  <TouchableOpacity onPress={() => handleRemoveSkill(index)}>
                    <Text style={styles.removeSkill}>✕</Text>
                  </TouchableOpacity>
                </View>
              ))}
            </View>
            {errors.skills && (
              <Text style={[styles.errorText, { color: colors.error }]}>
                {errors.skills}
              </Text>
            )}
          </View>

          {/* Fee Info */}
          <Card style={styles.feeInfo}>
            <Text style={[styles.feeTitle, { color: colors.text }]}>
              💰 Earnings Breakdown
            </Text>
            {formData.pricePerHour && (
              <>
                <FeeRow
                  label="Student pays"
                  value={`$${formData.pricePerHour}`}
                  colors={colors}
                />
                <FeeRow
                  label="Platform fee (15%)"
                  value={`-$${(parseFloat(formData.pricePerHour) * 0.15).toFixed(2)}`}
                  colors={colors}
                />
                <FeeRow
                  label="You earn"
                  value={`$${(parseFloat(formData.pricePerHour) * 0.85).toFixed(2)}`}
                  colors={colors}
                  highlight
                />
              </>
            )}
          </Card>

          {/* Submit */}
          <Button
            title="Create Listing"
            onPress={handleSubmit}
            gradient
            fullWidth
            size="large"
            loading={loading}
            style={styles.submitButton}
          />
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
};

const FeeRow = ({ label, value, colors, highlight }) => (
  <View style={styles.feeRow}>
    <Text
      style={[
        styles.feeLabel,
        { color: highlight ? colors.text : colors.textSecondary },
        highlight && { fontWeight: typography.weights.bold },
      ]}
    >
      {label}
    </Text>
    <Text
      style={[
        styles.feeValue,
        { color: highlight ? colors.primary : colors.text },
        highlight && { fontWeight: typography.weights.bold },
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
  keyboardView: {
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
    fontSize: typography.sizes['2xl'],
    fontWeight: typography.weights.bold,
  },
  subtitle: {
    fontSize: typography.sizes.sm,
    marginTop: spacing.xs,
  },
  fieldContainer: {
    marginBottom: spacing.md,
  },
  label: {
    fontSize: typography.sizes.sm,
    fontWeight: typography.weights.semiBold,
    marginBottom: spacing.sm,
  },
  categoryScroll: {
    marginVertical: spacing.sm,
  },
  categoryOption: {
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderRadius: 20,
    marginRight: spacing.sm,
    borderWidth: 1,
  },
  categoryOptionText: {
    fontSize: typography.sizes.sm,
    fontWeight: typography.weights.medium,
  },
  experienceOptions: {
    flexDirection: 'row',
    gap: spacing.sm,
  },
  experienceOption: {
    flex: 1,
    paddingVertical: spacing.md,
    borderRadius: 8,
    alignItems: 'center',
    borderWidth: 1,
  },
  experienceOptionText: {
    fontSize: typography.sizes.sm,
    fontWeight: typography.weights.medium,
  },
  skillInput: {
    flexDirection: 'row',
    gap: spacing.sm,
    alignItems: 'flex-start',
  },
  addButton: {
    marginTop: 0,
  },
  skillsList: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
    marginTop: spacing.sm,
  },
  skillChip: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
    borderRadius: 16,
    gap: spacing.xs,
  },
  skillChipText: {
    color: '#FFFFFF',
    fontSize: typography.sizes.sm,
  },
  removeSkill: {
    color: '#FFFFFF',
    fontSize: typography.sizes.base,
    fontWeight: typography.weights.bold,
  },
  feeInfo: {
    marginVertical: spacing.lg,
    padding: spacing.md,
    backgroundColor: 'rgba(108, 92, 231, 0.05)',
  },
  feeTitle: {
    fontSize: typography.sizes.base,
    fontWeight: typography.weights.semiBold,
    marginBottom: spacing.md,
  },
  feeRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: spacing.sm,
  },
  feeLabel: {
    fontSize: typography.sizes.sm,
  },
  feeValue: {
    fontSize: typography.sizes.sm,
  },
  errorText: {
    fontSize: typography.sizes.xs,
    marginTop: spacing.xs,
  },
  submitButton: {
    marginTop: spacing.lg,
    marginBottom: spacing.xl,
  },
});

export default CreateListingScreen;