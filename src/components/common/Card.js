import React from 'react';
import { View, StyleSheet, TouchableOpacity } from 'react-native';
import LinearGradient from 'react-native-linear-gradient';
import { useApp } from '../../context/AppContext';
import { lightColors, darkColors } from '../../theme/colors';
import { spacing, borderRadius, elevation } from '../../theme/spacing';

const Card = ({
  children,
  onPress,
  gradient = false,
  gradientColors = null,
  style,
  elevated = true,
}) => {
  const { theme } = useApp();
  const colors = theme === 'light' ? lightColors : darkColors;

  const cardStyle = [
    styles.card,
    { backgroundColor: colors.surface },
    elevated && elevation.md,
    style,
  ];

  if (gradient) {
    const bgColors = gradientColors || colors.gradient.primary;
    
    if (onPress) {
      return (
        <TouchableOpacity onPress={onPress} activeOpacity={0.9}>
          <LinearGradient
            colors={bgColors}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={cardStyle}
          >
            {children}
          </LinearGradient>
        </TouchableOpacity>
      );
    }
    
    return (
      <LinearGradient
        colors={bgColors}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={cardStyle}
      >
        {children}
      </LinearGradient>
    );
  }

  if (onPress) {
    return (
      <TouchableOpacity onPress={onPress} style={cardStyle} activeOpacity={0.9}>
        {children}
      </TouchableOpacity>
    );
  }

  return <View style={cardStyle}>{children}</View>;
};

const styles = StyleSheet.create({
  card: {
    borderRadius: borderRadius.lg,
    padding: spacing.lg,
  },
});

export default Card;