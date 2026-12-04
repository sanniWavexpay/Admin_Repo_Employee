import React, { useEffect, useRef } from 'react';
import { Animated, Platform, StyleSheet, View } from 'react-native';

export const SkeletonList: React.FC<{ count?: number }> = ({ count = 6 }) => {
  const pulse = useRef(new Animated.Value(0.4)).current;

  useEffect(() => {
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(pulse, {
          toValue: 0.9,
          duration: 650,
          useNativeDriver: Platform.OS !== 'web',
        }),
        Animated.timing(pulse, {
          toValue: 0.4,
          duration: 650,
          useNativeDriver: Platform.OS !== 'web',
        }),
      ])
    );
    loop.start();
    return () => loop.stop();
  }, [pulse]);

  return (
    <View style={styles.wrap}>
      {Array.from({ length: count }, (_, i) => (
        <Animated.View key={i} style={[styles.card, { opacity: pulse }]}>
          <View style={styles.avatar} />
          <View style={styles.lines}>
            <View style={styles.lineLg} />
            <View style={styles.lineSm} />
          </View>
          <View style={styles.pill} />
        </Animated.View>
      ))}
    </View>
  );
};

const styles = StyleSheet.create({
  wrap: { gap: 10, paddingVertical: 4 },
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 14,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  avatar: { width: 42, height: 42, borderRadius: 14, backgroundColor: '#E2E8F0' },
  lines: { flex: 1, gap: 7 },
  lineLg: { width: '68%', height: 12, borderRadius: 6, backgroundColor: '#E2E8F0' },
  lineSm: { width: '44%', height: 10, borderRadius: 5, backgroundColor: '#F1F5F9' },
  pill: { width: 54, height: 22, borderRadius: 11, backgroundColor: '#E2E8F0' },
});

