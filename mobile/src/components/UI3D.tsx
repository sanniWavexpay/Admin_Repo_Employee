import React, { useEffect, useRef } from 'react';
import {
  ActivityIndicator,
  Animated,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  View,
  ViewStyle,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { COLORS, SHADOWS } from '../theme/theme';

export const Card3D = ({
  children,
  style,
  onPress,
}: {
  children?: React.ReactNode;
  style?: ViewStyle;
  onPress?: () => void;
}) => {
  const scale = useRef(new Animated.Value(1)).current;

  const animateTo = (val: number) => {
    Animated.spring(scale, {
      toValue: val,
      useNativeDriver: Platform.OS !== 'web',
      speed: 28,
      bounciness: 6,
    }).start();
  };

  if (!onPress) {
    return <View style={[styles.card3D, style]}>{children}</View>;
  }

  return (
    <Animated.View style={{ transform: [{ scale }] }}>
      <Pressable
        onPress={onPress}
        onPressIn={() => animateTo(0.97)}
        onPressOut={() => animateTo(1)}
        style={[styles.card3D, style]}
      >
        {children}
      </Pressable>
    </Animated.View>
  );
};

export const GradientButton3D: React.FC<{
  title: string;
  onPress: () => void;
  loading?: boolean;
  disabled?: boolean;
  colors?: [string, string];
  icon?: keyof typeof Ionicons.glyphMap;
  style?: ViewStyle;
}> = ({
  title,
  onPress,
  loading = false,
  disabled = false,
  colors = [COLORS.royalBlue, COLORS.navy],
  icon,
  style,
}) => {
  const scale = useRef(new Animated.Value(1)).current;

  const onIn = () =>
    Animated.spring(scale, { toValue: 0.96, useNativeDriver: Platform.OS !== 'web', speed: 30 }).start();
  const onOut = () =>
    Animated.spring(scale, { toValue: 1, useNativeDriver: Platform.OS !== 'web', speed: 30 }).start();

  return (
    <Animated.View style={[{ transform: [{ scale }] }, style]}>
      <Pressable
        onPress={onPress}
        onPressIn={onIn}
        onPressOut={onOut}
        disabled={disabled || loading}
        style={{ opacity: disabled ? 0.55 : 1 }}
      >
        <LinearGradient
          colors={colors}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={[styles.gradBtn, SHADOWS.blueGlow]}
        >
          {loading ? (
            <ActivityIndicator color="#FFFFFF" size="small" />
          ) : (
            <View style={styles.gradBtnInner}>
              {icon && <Ionicons name={icon} size={18} color="#FFFFFF" style={{ marginRight: 8 }} />}
              <Text style={styles.gradBtnText}>{title}</Text>
            </View>
          )}
        </LinearGradient>
      </Pressable>
    </Animated.View>
  );
};

export const StatusPill: React.FC<{
  label: string;
  bg?: string;
  color?: string;
}> = ({ label, bg = COLORS.skySoft, color = COLORS.royalBlue }) => (
  <View style={[styles.pill, { backgroundColor: bg }]}>
    <Text style={[styles.pillText, { color }]} numberOfLines={1}>
      {label}
    </Text>
  </View>
);

export const AnimatedEntry3D: React.FC<{
  children: React.ReactNode;
  delay?: number;
  style?: ViewStyle;
}> = ({ children, delay = 0, style }) => {
  const y = useRef(new Animated.Value(16)).current;
  const opacity = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    const useNative = Platform.OS !== 'web';
    const timer = setTimeout(() => {
      Animated.parallel([
        Animated.spring(y, { toValue: 0, speed: 18, bounciness: 6, useNativeDriver: useNative }),
        Animated.timing(opacity, { toValue: 1, duration: 260, useNativeDriver: useNative }),
      ]).start();
    }, delay);
    return () => clearTimeout(timer);
  }, [delay, y, opacity]);

  return (
    <Animated.View style={[style, { opacity, transform: [{ translateY: y }] }]}>
      {children}
    </Animated.View>
  );
};

export const Tile3DIcon: React.FC<{
  icon: keyof typeof Ionicons.glyphMap;
  colors: [string, string];
  size?: number;
}> = ({ icon, colors, size = 46 }) => (
  <LinearGradient
    colors={colors}
    start={{ x: 0, y: 0 }}
    end={{ x: 1, y: 1 }}
    style={[
      styles.iconTile,
      { width: size, height: size, borderRadius: size * 0.34 },
      SHADOWS.soft,
    ]}
  >
    <Ionicons name={icon} size={Math.round(size * 0.48)} color="#FFFFFF" />
  </LinearGradient>
);

const styles = StyleSheet.create({
  card3D: {
    backgroundColor: COLORS.card,
    borderRadius: 20,
    padding: 16,
    borderWidth: 1,
    borderColor: COLORS.border,
    ...SHADOWS.card3D,
  },
  gradBtn: {
    borderRadius: 14,
    paddingVertical: 14,
    paddingHorizontal: 18,
    alignItems: 'center',
    justifyContent: 'center',
  },
  gradBtnInner: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  gradBtnText: {
    color: '#FFFFFF',
    fontWeight: '700',
    fontSize: 15,
  },
  pill: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 999,
    alignSelf: 'flex-start',
  },
  pillText: {
    fontSize: 11,
    fontWeight: '700',
  },
  iconTile: {
    alignItems: 'center',
    justifyContent: 'center',
  },
});
