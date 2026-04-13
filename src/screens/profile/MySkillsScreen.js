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
import Input from '../../components/common/Input';
import Button from '../../components/common/Button';
import Card from '../../components/common/Card';

const MySkillsScreen = ({ navigation, route }) => {
  const { theme, user, setUser } = useApp();
  const colors = theme === 'light' ? lightColors : darkColors;
  
  const skillType = route.params?.type || 'sell'; // 'sell' or 'learn'
  const isSell = skillType === 'sell';

  const [skills, setSkills] = useState(
    isSell ? (user?.skillsToSell || []) : (user?.skillsToLearn || [])
  );
  const [newSkill, setNewSkill] = useState('');
  const [loading, setLoading] = useState(false);

  const handleAddSkill = async () => {
    if (!newSkill.trim()) return;

    if (skills.includes(newSkill.trim())) {
      Alert.alert('Duplicate', 'This skill is already in your list');
      return;
    }

    try {
      setLoading(true);
      
      const updatedSkills = [...skills, newSkill.trim()];
      setSkills(updatedSkills);
      setNewSkill('');

      // Update Firebase
      await firebaseService.addSkillToProfile(
        user.userId,
        newSkill.trim(),
        skillType
      );

      // Update local user state
      setUser({
        ...user,
        [isSell ? 'skillsToSell' : 'skillsToLearn']: updatedSkills,
      });
    } catch (error) {
      console.error('Add skill error:', error);
      Alert.alert('Error', 'Failed to add skill. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleRemoveSkill = async (skill) => {
    Alert.alert(
      'Remove Skill',
      `Remove "${skill}" from your list?`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Remove',
          style: 'destructive',
          onPress: async () => {
            try {
              const updatedSkills = skills.filter(s => s !== skill);
              setSkills(updatedSkills);

              // Update Firebase
              await firebaseService.removeSkillFromProfile(
                user.userId,
                skill,
                skillType
              );

              // Update local user state
              setUser({
                ...user,
                [isSell ? 'skillsToSell' : 'skillsToLearn']: updatedSkills,
              });
            } catch (error) {
              console.error('Remove skill error:', error);
              Alert.alert('Error', 'Failed to remove skill.');
            }
          },
        },
      ]
    );
  };

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.header}>
          <Text style={[styles.title, { color: colors.text }]}>
            {isSell ? '💼 Skills I Teach' : '🎯 Skills I Want to Learn'}
          </Text>
          <Text style={[styles.subtitle, { color: colors.textSecondary }]}>
            {isSell
              ? 'Manage skills you can teach to others'
              : 'Track skills you want to master'}
          </Text>
        </View>

        {/* Add New Skill */}
        <Card style={styles.addCard}>
          <Text style={[styles.addTitle, { color: colors.text }]}>
            Add New Skill
          </Text>
          <View style={styles.addInput}>
            <Input
              value={newSkill}
              onChangeText={setNewSkill}
              placeholder="e.g., JavaScript, Piano, Cooking"
              style={{ flex: 1, marginBottom: 0 }}
            />
            <Button
              title="Add"
              onPress={handleAddSkill}
              size="small"
              loading={loading}
              disabled={!newSkill.trim()}
              style={styles.addButton}
            />
          </View>
        </Card>

        {/* Skills List */}
        <Card style={styles.skillsCard}>
          <Text style={[styles.skillsTitle, { color: colors.text }]}>
            Your Skills ({skills.length})
          </Text>

          {skills.length > 0 ? (
            <View style={styles.skillsList}>
              {skills.map((skill, index) => (
                <View
                  key={index}
                  style={[
                    styles.skillItem,
                    {
                      backgroundColor: isSell
                        ? colors.primaryLight
                        : colors.secondaryLight,
                    },
                  ]}
                >
                  <Text style={styles.skillText}>{skill}</Text>
                  <TouchableOpacity
                    onPress={() => handleRemoveSkill(skill)}
                    style={styles.removeButton}
                  >
                    <Text style={styles.removeIcon}>✕</Text>
                  </TouchableOpacity>
                </View>
              ))}
            </View>
          ) : (
            <View style={styles.emptyState}>
              <Text style={styles.emptyIcon}>
                {isSell ? '💼' : '🎯'}
              </Text>
              <Text style={[styles.emptyText, { color: colors.textSecondary }]}>
                {isSell
                  ? 'No teaching skills added yet'
                  : 'No learning goals set yet'}
              </Text>
              <Text style={[styles.emptySubtext, { color: colors.textTertiary }]}>
                Add skills above to get started
              </Text>
            </View>
          )}
        </Card>

        {/* Tips */}
        <Card style={[styles.tipsCard, { backgroundColor: colors.primaryLight + '20' }]}>
          <Text style={[styles.tipsTitle, { color: colors.text }]}>
            💡 Tips
          </Text>
          <Text style={[styles.tipText, { color: colors.textSecondary }]}>
            {isSell
              ? '• Add skills you\'re confident teaching\n• Be specific (e.g., "React Hooks" vs "Programming")\n• You can create paid listings for these skills'
              : '• List skills you want to master\n• We\'ll recommend relevant courses\n• Connect with experts in these areas'}
          </Text>
        </Card>

        {isSell && skills.length > 0 && (
          <Button
            title="Create Listing from Skills"
            onPress={() => navigation.navigate('CreateListing')}
            gradient
            fullWidth
            style={styles.createListingButton}
          />
        )}
      </ScrollView>
    </SafeAreaView>
  );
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
    fontSize: typography.sizes['2xl'],
    fontWeight: typography.weights.bold,
    marginBottom: spacing.xs,
  },
  subtitle: {
    fontSize: typography.sizes.base,
  },
  addCard: {
    marginBottom: spacing.lg,
  },
  addTitle: {
    fontSize: typography.sizes.base,
    fontWeight: typography.weights.semiBold,
    marginBottom: spacing.md,
  },
  addInput: {
    flexDirection: 'row',
    gap: spacing.sm,
    alignItems: 'flex-start',
  },
  addButton: {
    marginTop: 0,
  },
  skillsCard: {
    marginBottom: spacing.lg,
  },
  skillsTitle: {
    fontSize: typography.sizes.lg,
    fontWeight: typography.weights.semiBold,
    marginBottom: spacing.md,
  },
  skillsList: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  skillItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderRadius: borderRadius.full,
    gap: spacing.sm,
  },
  skillText: {
    fontSize: typography.sizes.sm,
    color: '#FFFFFF',
    fontWeight: typography.weights.medium,
  },
  removeButton: {
    width: 20,
    height: 20,
    borderRadius: 10,
    backgroundColor: 'rgba(255, 255, 255, 0.3)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  removeIcon: {
    color: '#FFFFFF',
    fontSize: typography.sizes.xs,
    fontWeight: typography.weights.bold,
  },
  emptyState: {
    alignItems: 'center',
    paddingVertical: spacing.xl,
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
  tipsCard: {
    marginBottom: spacing.lg,
  },
  tipsTitle: {
    fontSize: typography.sizes.base,
    fontWeight: typography.weights.semiBold,
    marginBottom: spacing.sm,
  },
  tipText: {
    fontSize: typography.sizes.sm,
    lineHeight: typography.lineHeights.relaxed * typography.sizes.sm,
  },
  createListingButton: {
    marginBottom: spacing.xl,
  },
});

export default MySkillsScreen;