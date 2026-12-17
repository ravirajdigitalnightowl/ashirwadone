import React, { useContext, useEffect } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Platform,
} from 'react-native';
import { BottomTabBarProps } from '@react-navigation/bottom-tabs';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSpring,
} from 'react-native-reanimated';
import { ThemeContext } from '../context/ThemeContext';
import { ThemeColors } from '../theme/colors';

interface TabItemProps {
  isFocused: boolean;
  label: string;
  icon: React.ReactNode;
  onPress: () => void;
  onLongPress: () => void;
  theme: ThemeColors;
  isCompact: boolean;
}

const TabItem: React.FC<TabItemProps> = ({
  isFocused,
  label,
  icon,
  onPress,
  onLongPress,
  theme,
  isCompact,
}) => {
  const scale = useSharedValue(isFocused ? 1 : 0.94);

  useEffect(() => {
    scale.value = withSpring(isFocused ? 1 : 0.94, {
      damping: 14,
      stiffness: 160,
    });
  }, [isFocused, scale]);

  const animatedIconStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  return (
    <TouchableOpacity
      accessibilityRole="button"
      accessibilityState={isFocused ? { selected: true } : {}}
      onPress={onPress}
      onLongPress={onLongPress}
      activeOpacity={0.75}
      style={styles.tabButton}
    >
      <Animated.View
        style={[
          styles.pillContainer,
          isCompact && styles.pillContainerCompact,
          isFocused && { backgroundColor: theme.primaryLight },
          animatedIconStyle,
        ]}
      >
        {icon}
      </Animated.View>

      <Text
        numberOfLines={1}
        style={[
          styles.label,
          isCompact && styles.labelCompact,
          {
            color: isFocused ? theme.primary : theme.textMuted,
            fontWeight: isFocused ? '700' : '500',
          },
        ]}
      >
        {label}
      </Text>
    </TouchableOpacity>
  );
};

const CustomTabBar: React.FC<BottomTabBarProps> = ({
  state,
  descriptors,
  navigation,
}) => {
  const { theme } = useContext(ThemeContext);
  const insets = useSafeAreaInsets();
  const isCompact = state.routes.length >= 5;

  const bottomOffset = Math.max(insets.bottom, Platform.OS === 'ios' ? 16 : 10);

  return (
    <View
      pointerEvents="box-none"
      style={[styles.outerWrapper, { paddingBottom: bottomOffset }]}
    >
      <View
        style={[
          styles.barContainer,
          {
            backgroundColor: theme.tabBarBg,
            borderColor: theme.cardBorder,
            shadowColor: theme.shadow,
          },
        ]}
      >
        {state.routes.map((route, index) => {
          const { options } = descriptors[route.key];
          const label =
            options.tabBarLabel !== undefined
              ? String(options.tabBarLabel)
              : options.title !== undefined
              ? options.title
              : route.name;

          const isFocused = state.index === index;

          const onPress = () => {
            const event = navigation.emit({
              type: 'tabPress',
              target: route.key,
              canPreventDefault: true,
            });

            if (!isFocused && !event.defaultPrevented) {
              navigation.navigate(route.name);
            }
          };

          const onLongPress = () => {
            navigation.emit({
              type: 'tabLongPress',
              target: route.key,
            });
          };

          const icon = options.tabBarIcon
            ? options.tabBarIcon({
                focused: isFocused,
                color: isFocused ? theme.primary : theme.textMuted,
                size: isCompact ? 22 : 24,
              })
            : null;

          return (
            <TabItem
              key={route.key}
              isFocused={isFocused}
              label={label}
              icon={icon}
              onPress={onPress}
              onLongPress={onLongPress}
              theme={theme}
              isCompact={isCompact}
            />
          );
        })}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  outerWrapper: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    paddingHorizontal: 14,
    paddingTop: 6,
  },
  barContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-around',
    borderRadius: 24,
    borderWidth: 1,
    paddingVertical: 8,
    paddingHorizontal: 6,
    ...Platform.select({
      ios: {
        shadowOffset: { width: 0, height: 8 },
        shadowOpacity: 0.1,
        shadowRadius: 18,
      },
      android: {
        elevation: 10,
      },
    }),
  },
  tabButton: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pillContainer: {
    paddingHorizontal: 18,
    paddingVertical: 6,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 3,
  },
  pillContainerCompact: {
    paddingHorizontal: 12,
    paddingVertical: 5,
    borderRadius: 14,
  },
  label: {
    fontSize: 11.5,
    letterSpacing: 0.2,
  },
  labelCompact: {
    fontSize: 10,
  },
});

export default CustomTabBar;