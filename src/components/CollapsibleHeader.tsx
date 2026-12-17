import React, { useContext } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
} from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedScrollHandler,
  useAnimatedStyle,
  withTiming,
  SharedValue,
} from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import { ThemeContext } from '../context/ThemeContext';

export const SLIM_HEADER_HEIGHT = 52;

interface UseCollapsibleHeaderOptions {
  headerHeight?: number;
  subHeaderHeight?: number;
  hideSubHeader?: boolean; // true = poora header + filters chhupenge, false = sirf title chhupega aur filters sticky rahenge
}

export const useCollapsibleHeader = ({
  headerHeight = SLIM_HEADER_HEIGHT,
  subHeaderHeight = 0,
  hideSubHeader = false,
}: UseCollapsibleHeaderOptions = {}) => {
  const insets = useSafeAreaInsets();
  const translateY = useSharedValue(0);
  const prevY = useSharedValue(0);

  const hideDistance = hideSubHeader
    ? headerHeight + subHeaderHeight
    : headerHeight;

  const scrollHandler = useAnimatedScrollHandler({
    onScroll: (event) => {
      const currentY = event.contentOffset.y;

      // Top par ya iOS overscroll bounce par header hamesha visible rahe
      if (currentY <= 0) {
        translateY.value = 0;
        prevY.value = 0;
        return;
      }

      const diff = currentY - prevY.value;
      prevY.value = currentY;

      const nextY = translateY.value - diff;
      translateY.value = Math.max(-hideDistance, Math.min(0, nextY));
    },
    onEndDrag: (event) => {
      if (event.contentOffset.y <= 0) {
        translateY.value = withTiming(0, { duration: 180 });
        return;
      }
      const shouldHide = translateY.value < -hideDistance / 2;
      translateY.value = withTiming(shouldHide ? -hideDistance : 0, {
        duration: 180,
      });
    },
    onMomentumEnd: (event) => {
      if (event.contentOffset.y <= 0) {
        translateY.value = withTiming(0, { duration: 180 });
        return;
      }
      const shouldHide = translateY.value < -hideDistance / 2;
      translateY.value = withTiming(shouldHide ? -hideDistance : 0, {
        duration: 180,
      });
    },
  });

  // List/ScrollView ke contentContainerStyle mein dene ke liye exact top padding
  const contentTopPadding = insets.top + headerHeight + subHeaderHeight + 12;

  return {
    translateY,
    scrollHandler,
    contentTopPadding,
    headerHeight,
  };
};

interface CollapsibleHeaderProps {
  title: string;
  subtitle?: string;
  onBack?: () => void;
  rightElement?: React.ReactNode;
  subHeader?: React.ReactNode;
  translateY: SharedValue<number>;
  headerHeight?: number;
}

export const CollapsibleHeader: React.FC<CollapsibleHeaderProps> = ({
  title,
  subtitle,
  onBack,
  rightElement,
  subHeader,
  translateY,
  headerHeight = SLIM_HEADER_HEIGHT,
}) => {
  const { theme } = useContext(ThemeContext);
  const insets = useSafeAreaInsets();

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: translateY.value }],
  }));

  return (
    <>
      {/* Status Bar Shield: Scrolled cards status bar icons ke peeche clash nahi karenge */}
      <View
        style={[
          styles.statusBarShield,
          {
            height: insets.top,
            backgroundColor: theme.surface,
          },
        ]}
      />

      {/* Sliding Slim Header + Optional SubHeader (Filters/Search) */}
      <Animated.View
        style={[
          styles.animatedWrapper,
          {
            top: insets.top,
            backgroundColor: theme.surface,
            borderBottomColor: theme.cardBorder,
          },
          animatedStyle,
        ]}
      >
        <View style={[styles.topRow, { height: headerHeight }]}>
          <View style={styles.leftRow}>
            {onBack && (
              <TouchableOpacity
                onPress={onBack}
                style={[styles.backBtn, { backgroundColor: theme.background }]}
                activeOpacity={0.75}
              >
                <MaterialCommunityIcons
                  name="arrow-left"
                  size={20}
                  color={theme.textMain}
                />
              </TouchableOpacity>
            )}

            <View style={{ flex: 1 }}>
              <Text
                numberOfLines={1}
                style={[styles.title, { color: theme.textMain }]}
              >
                {title}
              </Text>
              {subtitle ? (
                <Text
                  numberOfLines={1}
                  style={[styles.subtitle, { color: theme.textMuted }]}
                >
                  {subtitle}
                </Text>
              ) : null}
            </View>
          </View>

          {rightElement ? <View style={styles.rightSlot}>{rightElement}</View> : null}
        </View>

        {subHeader ? <View>{subHeader}</View> : null}
      </Animated.View>
    </>
  );
};

const styles = StyleSheet.create({
  statusBarShield: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    zIndex: 30,
  },
  animatedWrapper: {
    position: 'absolute',
    left: 0,
    right: 0,
    zIndex: 20,
    borderBottomWidth: 1,
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 18,
  },
  leftRow: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
    paddingRight: 8,
  },
  backBtn: {
    width: 34,
    height: 34,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  title: {
    fontSize: 20,
    fontWeight: '800',
    letterSpacing: -0.2,
  },
  subtitle: {
    fontSize: 11.5,
    fontWeight: '500',
    marginTop: 1,
  },
  rightSlot: {
    flexDirection: 'row',
    alignItems: 'center',
  },
});