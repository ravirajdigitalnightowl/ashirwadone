import React, { useEffect, useRef, useContext } from 'react';
import { View, Text, Image, ActivityIndicator, Animated, StyleSheet } from 'react-native';
import { ThemeContext } from '../context/ThemeContext';

const SplashScreen = () => {
  const { theme } = useContext(ThemeContext);
  const fadeAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.timing(fadeAnim, {
      toValue: 1,
      duration: 800,
      useNativeDriver: true,
    }).start();
  }, [fadeAnim]);

  return (
    <View style={[styles.splashContainer, { backgroundColor: theme.background }]}>
      <Animated.View style={{ alignItems: 'center', opacity: fadeAnim }}>
        <Image
          source={require('../assets/images/ashirwadoneicon.png')}
          style={styles.splashLogo}
          resizeMode="contain"
        />
        <Text style={[styles.splashTitle, { color: theme.textMain }]}>AshirwadOne</Text>
        <Text style={[styles.splashSubtitle, { color: theme.textMuted }]}>
          Loading your digital community...
        </Text>
        <ActivityIndicator size="large" color={theme.primary} style={{ marginTop: 40 }} />
      </Animated.View>
    </View>
  );
};

const styles = StyleSheet.create({
  splashContainer: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: 20 },
  splashLogo: { width: 150, height: 150, marginBottom: 24, borderRadius: 30 },
  splashTitle: { fontSize: 32, fontWeight: '900', marginBottom: 8, letterSpacing: 0.5 },
  splashSubtitle: { fontSize: 16, textAlign: 'center' },
});

export default SplashScreen;