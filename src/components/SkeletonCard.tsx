import React, { useContext, useEffect } from 'react';
import { View, StyleSheet, ViewStyle } from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withRepeat,
  withSequence,
  withTiming,
} from 'react-native-reanimated';
import { ThemeContext } from '../context/ThemeContext';
import { ThemeColors, getCardElevation } from '../theme/colors';

interface SkeletonCardProps {
  variant?: 'default' | 'stat' | 'compact';
  style?: ViewStyle;
}

export const SkeletonCard: React.FC<SkeletonCardProps> = ({
  variant = 'default',
  style,
}) => {
  const { theme } = useContext(ThemeContext);
  const styles = getStyles(theme);
  const opacity = useSharedValue(0.45);

  useEffect(() => {
    opacity.value = withRepeat(
      withSequence(
        withTiming(1, { duration: 750 }),
        withTiming(0.45, { duration: 750 })
      ),
      -1,
      true
    );
  }, [opacity]);

  const pulseStyle = useAnimatedStyle(() => ({
    opacity: opacity.value,
  }));

  if (variant === 'stat') {
    return (
      <View style={[styles.statCard, style]}>
        <Animated.View style={[styles.iconPlaceholder, pulseStyle]} />
        <Animated.View style={[styles.line, { width: '45%', height: 24, marginTop: 14 }, pulseStyle]} />
        <Animated.View style={[styles.line, { width: '75%', height: 12, marginTop: 8 }, pulseStyle]} />
      </View>
    );
  }

  if (variant === 'compact') {
    return (
      <View style={[styles.compactCard, style]}>
        <Animated.View style={[styles.avatarPlaceholder, pulseStyle]} />
        <View style={{ flex: 1, marginLeft: 12 }}>
          <Animated.View style={[styles.line, { width: '55%', height: 15 }, pulseStyle]} />
          <Animated.View style={[styles.line, { width: '80%', height: 12, marginTop: 8 }, pulseStyle]} />
        </View>
      </View>
    );
  }

  return (
    <View style={[styles.card, style]}>
      <View style={styles.rowBetween}>
        <Animated.View style={[styles.pillPlaceholder, pulseStyle]} />
        <Animated.View style={[styles.badgePlaceholder, pulseStyle]} />
      </View>
      <Animated.View style={[styles.line, { width: '78%', height: 18, marginTop: 14 }, pulseStyle]} />
      <Animated.View style={[styles.line, { width: '92%', height: 13, marginTop: 10 }, pulseStyle]} />
      <Animated.View style={[styles.line, { width: '40%', height: 12, marginTop: 14 }, pulseStyle]} />
    </View>
  );
};

interface SkeletonListProps {
  count?: number;
  variant?: 'default' | 'stat' | 'compact';
  containerStyle?: ViewStyle;
}

export const SkeletonList: React.FC<SkeletonListProps> = ({
  count = 4,
  variant = 'default',
  containerStyle,
}) => {
  if (variant === 'stat') {
    return (
      <View style={[staticStyles.statGrid, containerStyle]}>
        {Array.from({ length: count }).map((_, idx) => (
          <SkeletonCard key={idx} variant="stat" />
        ))}
      </View>
    );
  }

  return (
    <View style={containerStyle}>
      {Array.from({ length: count }).map((_, idx) => (
        <SkeletonCard key={idx} variant={variant} />
      ))}
    </View>
  );
};

const staticStyles = StyleSheet.create({
  statGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
});

const getStyles = (theme: ThemeColors) => {
  const boneColor = theme.mode === 'dark' ? '#263248' : '#E2E8F0';
  const cardBase = getCardElevation(theme);

  return StyleSheet.create({
    card: {
      ...cardBase,
      borderRadius: 16,
      padding: 18,
      marginBottom: 14,
    },
    compactCard: {
      ...cardBase,
      flexDirection: 'row',
      alignItems: 'center',
      borderRadius: 16,
      padding: 14,
      marginBottom: 12,
    },
    statCard: {
      ...cardBase,
      width: '48%',
      borderRadius: 16,
      padding: 18,
      marginBottom: 14,
    },
    rowBetween: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
    },
    line: {
      borderRadius: 6,
      backgroundColor: boneColor,
    },
    pillPlaceholder: {
      width: 90,
      height: 22,
      borderRadius: 8,
      backgroundColor: boneColor,
    },
    badgePlaceholder: {
      width: 68,
      height: 22,
      borderRadius: 8,
      backgroundColor: boneColor,
    },
    iconPlaceholder: {
      width: 44,
      height: 44,
      borderRadius: 12,
      backgroundColor: boneColor,
    },
    avatarPlaceholder: {
      width: 46,
      height: 46,
      borderRadius: 23,
      backgroundColor: boneColor,
    },
  });
};

export default SkeletonCard;