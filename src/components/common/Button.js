import React from 'react';
import {
  TouchableOpacity,
  Text,
  StyleSheet,
  ActivityIndicator,
  View,
} from 'react-native';
import LinearGradient from 'react-native-linear-gradient';
import { useApp } from '../../context/AppContext';
import { lightColors, darkColors } from '../../theme/colors';
import { typography } from '../../theme/typography';
import { spacing, borderRadius, elevation } from '../../theme/spacing';

const Button = ({
  title,
  onPress,
  variant = 'primary', // primary, secondary, outline, ghost
  size = 'medium', // small, medium, large
  loading = false,
  disabled = false,
  icon = null,
  fullWidth = false,
  gradient = false,
  style,
  textStyle,
}) => {
  const { theme } = useApp();
  const colors = theme === 'light' ? lightColors : darkColors;

  const getButtonStyle = () => {
    const baseStyle = [styles.button];

    // Size
    if (size === 'small') baseStyle.push(styles.buttonSmall);
    if (size === 'large') baseStyle.push(styles.buttonLarge);

    // Variant
    if (variant === 'primary' && !gradient) {
      baseStyle.push({ backgroundColor: colors.primary });
    } else if (variant === 'secondary') {
      baseStyle.push({ backgroundColor: colors.secondary });
    } else if (variant === 'outline') {
      baseStyle.push({
        backgroundColor: 'transparent',
        borderWidth: 2,
        borderColor: colors.primary,
      });
    } else if (variant === 'ghost') {
      baseStyle.push({ backgroundColor: 'transparent' });
    }

    // State
    if (disabled) {
      baseStyle.push({ opacity: 0.5 });
    }

    // Full width
    if (fullWidth) {
      baseStyle.push({ width: '100%' });
    }

    return baseStyle;
  };

  const getTextStyle = () => {
    const baseStyle = [styles.text];

    if (variant === 'outline' || variant === 'ghost') {
      baseStyle.push({ color: colors.primary });
    } else {
      baseStyle.push({ color: '#FFFFFF' });
    }

    if (size === 'small') baseStyle.push({ fontSize: typography.sizes.sm });
    if (size === 'large') baseStyle.push({ fontSize: typography.sizes.lg });

    return baseStyle;
  };

  const renderContent = () => (
    <View style={styles.content}>
      {loading ? (
        <ActivityIndicator color="#FFFFFF" />
      ) : (
        <>
          {icon && <View style={styles.icon}>{icon}</View>}
          <Text style={[getTextStyle(), textStyle]}>{title}</Text>
        </>
      )}
    </View>
  );

  if (gradient && variant === 'primary') {
    return (
  <TouchableOpacity
        onPress={() => {
          console.log('🔥 Button GRADIENT onPress fired!', title);
          if (onPress) onPress();
        }}
        disabled={disabled || loading}
        style={[styles.button, fullWidth && { width: '100%' }, style]}
        activeOpacity={0.8}
      >
        <LinearGradient
          colors={colors.gradient.primary}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 0 }}
          style={[styles.gradient, size === 'small' && styles.buttonSmall]}
        >
          {renderContent()}
        </LinearGradient>
      </TouchableOpacity>
    );
  }

  return (
  <TouchableOpacity
        onPress={() => {
          console.log('🔥 Button NON-GRADIENT onPress fired!', title);
          if (onPress) onPress();
        }}
        disabled={disabled || loading}
        style={[getButtonStyle(), style]}
        activeOpacity={0.8}
      >
      {renderContent()}
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  button: {
    borderRadius: borderRadius.md,
    paddingVertical: spacing.md,
    paddingHorizontal: spacing.lg,
    alignItems: 'center',
    justifyContent: 'center',
    ...elevation.md,
  },
  buttonSmall: {
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.md,
  },
  buttonLarge: {
    paddingVertical: spacing.lg,
    paddingHorizontal: spacing.xl,
  },
  gradient: {
    borderRadius: borderRadius.md,
    paddingVertical: spacing.md,
    paddingHorizontal: spacing.lg,
  },
  content: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  text: {
    fontSize: typography.sizes.base,
    fontWeight: typography.weights.semiBold,
    letterSpacing: typography.letterSpacing.wide,
  },
  icon: {
    marginRight: spacing.sm,
  },
});

export default Button;