import React, { useEffect, useRef } from 'react';
import { Animated, Platform, Pressable, StyleSheet, Text, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { SHADOWS } from '../../theme/theme';
import { hasSeenOnboarding } from '../../api/client';

export const SplashScreen: React.FC<{ navigation?: any }> = ({ navigation }) => {
  const pulse = useRef(new Animated.Value(0.96)).current;
  const fade = useRef(new Animated.Value(0)).current;
  const hintFade = useRef(new Animated.Value(0.45)).current;

  useEffect(() => {
    const useNative = Platform.OS !== 'web';
    Animated.parallel([
      Animated.timing(fade, { toValue: 1, duration: 450, useNativeDriver: useNative }),
      Animated.loop(
        Animated.sequence([
          Animated.timing(pulse, { toValue: 1.04, duration: 950, useNativeDriver: useNative }),
          Animated.timing(pulse, { toValue: 0.96, duration: 950, useNativeDriver: useNative }),
        ])
      ),
      Animated.loop(
        Animated.sequence([
          Animated.timing(hintFade, { toValue: 1, duration: 900, useNativeDriver: useNative }),
          Animated.timing(hintFade, { toValue: 0.45, duration: 900, useNativeDriver: useNative }),
        ])
      ),
    ]).start();

    if (!navigation) return;
    let cancelled = false;
    const timer = setTimeout(async () => {
      if (cancelled) return;
      const seen = await hasSeenOnboarding();
      if (!cancelled) {
        navigation.replace(seen ? 'Login' : 'Onboarding');
      }
    }, 1500);
    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [fade, pulse, hintFade, navigation]);

  return (
    <Pressable
      style={{ flex: 1 }}
      onPress={() => (navigation ? navigation.replace('Onboarding') : null)}
    >
      <LinearGradient colors={['#051136', '#0A256E', '#06143B']} style={styles.container}>
        <View style={styles.glowOrbTop} />
        <View style={styles.glowOrbBottom} />

        <Animated.View style={[styles.center, { opacity: fade }]}>
          <Animated.View style={[styles.glassOuter, SHADOWS.blueGlow, { transform: [{ scale: pulse }] }]}>
            <LinearGradient
              colors={['rgba(147, 197, 253, 0.35)', 'rgba(59, 130, 246, 0.22)']}
              style={styles.glassInner}
            >
              <Ionicons name="people" size={44} color="#FFFFFF" />
            </LinearGradient>
          </Animated.View>
          <Text style={styles.brand}>WorkSync</Text>
          <Text style={styles.sub}>Enterprise HRMS</Text>
        </Animated.View>

        <Animated.Text style={[styles.tapHint, { opacity: hintFade }]}>
          Tap anywhere to continue →
        </Animated.Text>
      </LinearGradient>
    </Pressable>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 24, overflow: 'hidden' },
  glowOrbTop: {
    position: 'absolute',
    top: -70,
    left: -60,
    width: 260,
    height: 260,
    borderRadius: 130,
    backgroundColor: 'rgba(37, 99, 235, 0.22)',
  },
  glowOrbBottom: {
    position: 'absolute',
    bottom: -80,
    right: -60,
    width: 280,
    height: 280,
    borderRadius: 140,
    backgroundColor: 'rgba(59, 130, 246, 0.16)',
  },
  center: { alignItems: 'center' },
  glassOuter: {
    width: 92,
    height: 92,
    borderRadius: 26,
    backgroundColor: 'rgba(255, 255, 255, 0.12)',
    borderWidth: 1.2,
    borderColor: 'rgba(255, 255, 255, 0.32)',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 20,
  },
  glassInner: {
    width: 82,
    height: 82,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
  },
  brand: { fontSize: 30, fontWeight: '800', color: '#FFFFFF', letterSpacing: -0.4 },
  sub: { fontSize: 13, color: '#CBD5E1', marginTop: 6, fontWeight: '500', letterSpacing: 0.3 },
  tapHint: {
    position: 'absolute',
    bottom: 42,
    fontSize: 12.5,
    color: '#93C5FD',
    fontWeight: '600',
  },
});
