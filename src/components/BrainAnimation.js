import React, { useEffect, useRef } from 'react';
import { View, StyleSheet, Animated } from 'react-native';
import Svg, { Path, Circle, G } from 'react-native-svg';
import { useApp } from '../context/AppContext';
import { lightColors, darkColors } from '../theme/colors';

const AnimatedCircle = Animated.createAnimatedComponent(Circle);

const BrainAnimation = ({ size = 200, animate = true }) => {
  const { theme } = useApp();
  const colors = theme === 'light' ? lightColors : darkColors;
  
  const pulse1 = useRef(new Animated.Value(1)).current;
  const pulse2 = useRef(new Animated.Value(1)).current;
  const pulse3 = useRef(new Animated.Value(1)).current;
  const rotation = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (animate) {
      // Pulsing neurons
      Animated.loop(
        Animated.stagger(200, [
          Animated.sequence([
            Animated.timing(pulse1, {
              toValue: 1.3,
              duration: 800,
              useNativeDriver: true,
            }),
            Animated.timing(pulse1, {
              toValue: 1,
              duration: 800,
              useNativeDriver: true,
            }),
          ]),
          Animated.sequence([
            Animated.timing(pulse2, {
              toValue: 1.3,
              duration: 800,
              useNativeDriver: true,
            }),
            Animated.timing(pulse2, {
              toValue: 1,
              duration: 800,
              useNativeDriver: true,
            }),
          ]),
          Animated.sequence([
            Animated.timing(pulse3, {
              toValue: 1.3,
              duration: 800,
              useNativeDriver: true,
            }),
            Animated.timing(pulse3, {
              toValue: 1,
              duration: 800,
              useNativeDriver: true,
            }),
          ]),
        ])
      ).start();

      // Rotation
      Animated.loop(
        Animated.timing(rotation, {
          toValue: 1,
          duration: 20000,
          useNativeDriver: true,
        })
      ).start();
    }
  }, [animate]);

  const spin = rotation.interpolate({
    inputRange: [0, 1],
    outputRange: ['0deg', '360deg'],
  });

  return (
    <Animated.View style={[styles.container, { transform: [{ rotate: spin }] }]}>
      <Svg width={size} height={size} viewBox="0 0 200 200">
        {/* Brain outline */}
        <Path
          d="M100,30 Q150,30 160,70 Q170,90 160,110 Q165,130 150,150 Q140,170 100,170 Q60,170 50,150 Q35,130 40,110 Q30,90 40,70 Q50,30 100,30 Z"
          fill="none"
          stroke={colors.primary}
          strokeWidth="3"
          opacity="0.6"
        />
        
        {/* Neural pathways */}
        <Path
          d="M70,80 Q100,90 130,80"
          fill="none"
          stroke={colors.secondary}
          strokeWidth="2"
          opacity="0.4"
        />
        <Path
          d="M60,110 Q100,120 140,110"
          fill="none"
          stroke={colors.secondary}
          strokeWidth="2"
          opacity="0.4"
        />
        <Path
          d="M70,140 Q100,130 130,140"
          fill="none"
          stroke={colors.secondary}
          strokeWidth="2"
          opacity="0.4"
        />

        {/* Animated neurons */}
        <G>
          <AnimatedCircle
            cx="80"
            cy="80"
            r="6"
            fill={colors.primary}
            opacity={pulse1}
          />
          <AnimatedCircle
            cx="120"
            cy="100"
            r="6"
            fill={colors.accent}
            opacity={pulse2}
          />
          <AnimatedCircle
            cx="100"
            cy="130"
            r="6"
            fill={colors.secondary}
            opacity={pulse3}
          />
        </G>

        {/* Connection nodes */}
        <Circle cx="70" cy="110" r="4" fill={colors.primary} opacity="0.6" />
        <Circle cx="130" cy="110" r="4" fill={colors.primary} opacity="0.6" />
        <Circle cx="100" cy="90" r="4" fill={colors.primary} opacity="0.6" />
      </Svg>
    </Animated.View>
  );
};

const styles = StyleSheet.create({
  container: {
    justifyContent: 'center',
    alignItems: 'center',
  },
});

export default BrainAnimation;