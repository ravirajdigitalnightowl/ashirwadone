import Animated, { withRepeat, withTiming, useSharedValue, useAnimatedStyle, withSequence } from 'react-native-reanimated';
import { useEffect } from 'react';
import { View } from 'react-native';

const SkeletonCard = ({ theme, styles }: any) => {
  const opacity = useSharedValue(0.4);

  useEffect(() => {
    opacity.value = withRepeat(
      withSequence(withTiming(0.8, { duration: 800 }), withTiming(0.4, { duration: 800 })),
      -1,
      true
    );
  }, []);

  const animatedStyle = useAnimatedStyle(() => ({ opacity: opacity.value }));

  return (
    <Animated.View style={[styles.skeletonCard, animatedStyle, { backgroundColor: theme.border }]}>
       <View style={[styles.skeletonLine, { width: '40%', backgroundColor: theme.surface }]} />
       <View style={[styles.skeletonLine, { width: '80%', backgroundColor: theme.surface, marginTop: 12 }]} />
    </Animated.View>
  );
}; 