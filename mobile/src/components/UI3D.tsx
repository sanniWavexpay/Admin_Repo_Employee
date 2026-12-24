import React, { useEffect, useRef } from 'react';
import {
  ActivityIndicator,
  Animated,
  Easing,
  Image,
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

export type MobileIcon3DName =
  | 'team'
  | 'location'
  | 'check'
  | 'calendar'
  | 'wallet'
  | 'money'
  | 'tasks'
  | 'building'
  | 'sun'
  | 'clock'
  | 'hourglass'
  | 'sparkles'
  | 'gift'
  | 'bell'
  | 'shield'
  | 'trophy'
  | 'receipt'
  | 'scan';

const FLUENT_3D_BASE = 'https://raw.githubusercontent.com/microsoft/fluentui-emoji/main/assets';

const MOBILE_ICON_3D_MAP: Record<MobileIcon3DName, { url: string; fallback: keyof typeof Ionicons.glyphMap }> = {
  team: { url: `${FLUENT_3D_BASE}/Busts%20in%20silhouette/3D/busts_in_silhouette_3d.png`, fallback: 'people' },
  location: { url: `${FLUENT_3D_BASE}/Round%20pushpin/3D/round_pushpin_3d.png`, fallback: 'location' },
  check: { url: `${FLUENT_3D_BASE}/Check%20mark%20button/3D/check_mark_button_3d.png`, fallback: 'checkmark-circle' },
  calendar: { url: `${FLUENT_3D_BASE}/Calendar/3D/calendar_3d.png`, fallback: 'calendar' },
  wallet: { url: `${FLUENT_3D_BASE}/Purse/3D/purse_3d.png`, fallback: 'wallet' },
  money: { url: `${FLUENT_3D_BASE}/Money%20bag/3D/money_bag_3d.png`, fallback: 'cash' },
  tasks: { url: `${FLUENT_3D_BASE}/Clipboard/3D/clipboard_3d.png`, fallback: 'checkbox' },
  building: { url: `${FLUENT_3D_BASE}/Office%20building/3D/office_building_3d.png`, fallback: 'business' },
  sun: { url: `${FLUENT_3D_BASE}/Sun/3D/sun_3d.png`, fallback: 'sunny' },
  clock: { url: `${FLUENT_3D_BASE}/Alarm%20clock/3D/alarm_clock_3d.png`, fallback: 'time' },
  hourglass: { url: `${FLUENT_3D_BASE}/Hourglass%20not%20done/3D/hourglass_not_done_3d.png`, fallback: 'hourglass' },
  sparkles: { url: `${FLUENT_3D_BASE}/Sparkles/3D/sparkles_3d.png`, fallback: 'sparkles' },
  gift: { url: `${FLUENT_3D_BASE}/Wrapped%20gift/3D/wrapped_gift_3d.png`, fallback: 'gift' },
  bell: { url: `${FLUENT_3D_BASE}/Bell/3D/bell_3d.png`, fallback: 'notifications' },
  shield: { url: `${FLUENT_3D_BASE}/Shield/3D/shield_3d.png`, fallback: 'shield-checkmark' },
  trophy: { url: `${FLUENT_3D_BASE}/Trophy/3D/trophy_3d.png`, fallback: 'trophy' },
  receipt: { url: `${FLUENT_3D_BASE}/Receipt/3D/receipt_3d.png`, fallback: 'receipt' },
  scan: { url: `${FLUENT_3D_BASE}/Camera%20with%20flash/3D/camera_with_flash_3d.png`, fallback: 'scan-circle' },
};

export const Icon3D: React.FC<{
  name: MobileIcon3DName;
  size?: number;
  animated?: boolean;
  delay?: number;
  fallbackColor?: string;
}> = ({ name, size = 34, animated = true, delay = 0, fallbackColor = COLORS.royalBlue }) => {
  const [failed, setFailed] = React.useState(false);
  const floatY = useRef(new Animated.Value(0)).current;
  const meta = MOBILE_ICON_3D_MAP[name];

  useEffect(() => {
    if (!animated) return;
    const useNative = Platform.OS !== 'web';
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(floatY, {
          toValue: -3,
          duration: 1800,
          easing: Easing.inOut(Easing.sin),
          useNativeDriver: useNative,
        }),
        Animated.timing(floatY, {
          toValue: 0,
          duration: 1800,
          easing: Easing.inOut(Easing.sin),
          useNativeDriver: useNative,
        }),
      ])
    );
    const t = setTimeout(() => loop.start(), delay);
    return () => {
      clearTimeout(t);
      loop.stop();
    };
  }, [animated, delay, floatY]);

  if (failed || !meta) {
    return <Ionicons name={meta?.fallback || 'apps'} size={Math.round(size * 0.68)} color={fallbackColor} />;
  }

  return (
    <Animated.View style={{ width: size, height: size, transform: [{ translateY: floatY }] }}>
      <Image
        source={{ uri: meta.url }}
        style={{ width: size, height: size }}
        resizeMode="contain"
        onError={() => setFailed(true)}
      />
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
