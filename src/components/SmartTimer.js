import React, { useState, useEffect, useRef } from 'react';
import { View, Text, StyleSheet, Animated, TouchableOpacity } from 'react-native';
import { useApp } from '../context/AppContext';
import { lightColors, darkColors } from '../theme/colors';
import { typography } from '../theme/typography';
import { spacing } from '../theme/spacing';
import ProgressRing from './common/ProgressRing';

const SmartTimer = ({ duration = 30, onComplete, onTick }) => {
  const { theme } = useApp();
  const colors = theme === 'light' ? lightColors : darkColors;
  
  const [timeLeft, setTimeLeft] = useState(duration * 60); // Convert to seconds
  const [isActive, setIsActive] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  
  const pulseAnim = useRef(new Animated.Value(1)).current;
  const intervalRef = useRef(null);

  useEffect(() => {
    if (isActive && !isPaused) {
      intervalRef.current = setInterval(() => {
        setTimeLeft((prev) => {
          const newTime = prev - 1;
          
          if (newTime <= 0) {
            clearInterval(intervalRef.current);
            setIsActive(false);
            onComplete?.();
            return 0;
          }
          
          onTick?.(duration * 60 - newTime);
          return newTime;
        });
      }, 1000);
    } else {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
    }

    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
    };
  }, [isActive, isPaused]);

  useEffect(() => {
    if (isActive) {
      Animated.loop(
        Animated.sequence([
          Animated.timing(pulseAnim, {
            toValue: 1.05,
            duration: 1000,
            useNativeDriver: true,
          }),
          Animated.timing(pulseAnim, {
            toValue: 1,
            duration: 1000,
            useNativeDriver: true,
          }),
        ])
      ).start();
    }
  }, [isActive]);

  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const progress = ((duration * 60 - timeLeft) / (duration * 60)) * 100;

  const handleStart = () => {
    setIsActive(true);
    setIsPaused(false);
  };

  const handlePause = () => {
    setIsPaused(true);
  };

  const handleResume = () => {
    setIsPaused(false);
  };

  const handleReset = () => {
    setIsActive(false);
    setIsPaused(false);
    setTimeLeft(duration * 60);
  };

  return (
    <View style={styles.container}>
      <Animated.View style={{ transform: [{ scale: pulseAnim }] }}>
        <ProgressRing
          progress={progress}
          size={220}
          strokeWidth={12}
          color={isActive ? colors.primary : colors.textTertiary}
          showPercentage={false}
        >
          <View style={styles.timerContent}>
            <Text style={[styles.time, { color: colors.text }]}>
              {formatTime(timeLeft)}
            </Text>
            <Text style={[styles.label, { color: colors.textSecondary }]}>
              {isActive ? (isPaused ? 'Paused' : 'Focus Time') : 'Ready'}
            </Text>
          </View>
        </ProgressRing>
      </Animated.View>

      <View style={styles.controls}>
        {!isActive ? (
          <TouchableOpacity
            style={[styles.controlButton, { backgroundColor: colors.primary }]}
            onPress={handleStart}
          >
            <Text style={styles.controlButtonText}>Start</Text>
          </TouchableOpacity>
        ) : (
          <>
            <TouchableOpacity
              style={[styles.controlButton, { backgroundColor: colors.warning }]}
              onPress={isPaused ? handleResume : handlePause}
            >
              <Text style={styles.controlButtonText}>
                {isPaused ? 'Resume' : 'Pause'}
              </Text>
            </TouchableOpacity>
            
            <TouchableOpacity
              style={[styles.controlButton, { backgroundColor: colors.error }]}
              onPress={handleReset}
            >
              <Text style={styles.controlButtonText}>Reset</Text>
            </TouchableOpacity>
          </>
        )}
      </View>

      {/* Motivational Messages */}
      {isActive && (
        <View style={styles.motivation}>
          <Text style={[styles.motivationText, { color: colors.textSecondary }]}>
            {getMotivationalMessage(progress)}
          </Text>
        </View>
      )}
    </View>
  );
};

const getMotivationalMessage = (progress) => {
  if (progress < 25) return "🎯 You've got this! Stay focused.";
  if (progress < 50) return "💪 Great start! Keep going.";
  if (progress < 75) return "🔥 Halfway there! You're doing amazing.";
  if (progress < 90) return "🚀 Almost done! Finish strong.";
  return "⭐ Final push! Excellence ahead.";
};

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    paddingVertical: spacing.xl,
  },
  timerContent: {
    alignItems: 'center',
  },
  time: {
    fontSize: typography.sizes['5xl'],
    fontWeight: typography.weights.bold,
    letterSpacing: typography.letterSpacing.tight,
  },
  label: {
    fontSize: typography.sizes.base,
    fontWeight: typography.weights.medium,
    marginTop: spacing.sm,
  },
  controls: {
    flexDirection: 'row',
    marginTop: spacing.xl,
    gap: spacing.md,
  },
  controlButton: {
    paddingHorizontal: spacing.xl,
    paddingVertical: spacing.md,
    borderRadius: 25,
    minWidth: 120,
    alignItems: 'center',
  },
  controlButtonText: {
    color: '#FFFFFF',
    fontSize: typography.sizes.base,
    fontWeight: typography.weights.semiBold,
  },
  motivation: {
    marginTop: spacing.lg,
    paddingHorizontal: spacing.lg,
  },
  motivationText: {
    fontSize: typography.sizes.base,
    textAlign: 'center',
    fontWeight: typography.weights.medium,
  },
});

export default SmartTimer;