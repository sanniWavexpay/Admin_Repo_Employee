import React, { useEffect, useRef } from 'react';
import {
  Animated,
  Easing,
  Modal,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';

export type PrettyAlertVariant = 'success' | 'warning' | 'error' | 'info';

export interface PrettyAlertState {
  visible: boolean;
  variant?: PrettyAlertVariant;
  title: string;
  message: string;
  hint?: string;
  confirmText?: string;
  cancelText?: string;
  confirmTone?: 'primary' | 'danger' | 'success';
  onConfirm?: () => void;
}

interface PrettyAlertModalProps extends PrettyAlertState {
  onClose: () => void;
}

const VARIANT_THEME: Record<
  PrettyAlertVariant,
  { icon: keyof typeof Ionicons.glyphMap; bg: string; color: string; titleColor: string }
> = {
  success: { icon: 'checkmark-circle', bg: '#DCFCE7', color: '#059669', titleColor: '#065F46' },
  warning: { icon: 'warning', bg: '#FEF3C7', color: '#D97706', titleColor: '#D97706' },
  error: { icon: 'close-circle', bg: '#FFE4E6', color: '#E11D48', titleColor: '#BE123C' },
  info: { icon: 'information-circle', bg: '#DBEAFE', color: '#2563EB', titleColor: '#1E3A8A' },
};

export const PrettyAlertModal: React.FC<PrettyAlertModalProps> = ({
  visible,
  variant = 'info',
  title,
  message,
  hint,
  confirmText = 'OK',
  cancelText,
  confirmTone,
  onConfirm,
  onClose,
}) => {
  const scaleAnim = useRef(new Animated.Value(0.88)).current;
  const opacityAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (!visible) return;
    scaleAnim.setValue(0.88);
    opacityAnim.setValue(0);
    Animated.parallel([
      Animated.spring(scaleAnim, {
        toValue: 1,
        friction: 7,
        tension: 75,
        useNativeDriver: Platform.OS !== 'web',
      }),
      Animated.timing(opacityAnim, {
        toValue: 1,
        duration: 180,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: Platform.OS !== 'web',
      }),
    ]).start();
  }, [visible, scaleAnim, opacityAnim]);

  const theme = VARIANT_THEME[variant] || VARIANT_THEME.info;
  const tone =
    confirmTone ||
    (variant === 'error' || variant === 'warning' ? 'danger' : variant === 'success' ? 'success' : 'primary');

  const btnColors: [string, string] =
    tone === 'danger'
      ? ['#EF4444', '#DC2626']
      : tone === 'success'
        ? ['#10B981', '#059669']
        : ['#3B82F6', '#1D4ED8'];

  return (
    <Modal visible={visible} transparent animationType="none" onRequestClose={onClose}>
      <Animated.View style={[styles.backdrop, { opacity: opacityAnim }]}>
        <Animated.View style={[styles.card, { transform: [{ scale: scaleAnim }] }]}>
          {/* Top Header */}
          <View style={styles.header}>
            <View style={[styles.iconBadge, { backgroundColor: theme.bg }]}>
              <Ionicons name={theme.icon} size={22} color={theme.color} />
            </View>
            <Text style={[styles.title, { color: theme.titleColor }]} numberOfLines={2}>
              {title}
            </Text>
            <Pressable onPress={onClose} style={styles.closeBtn} hitSlop={8}>
              <Ionicons name="close" size={18} color="#64748B" />
            </Pressable>
          </View>

          {/* Body */}
          <View style={styles.body}>
            <Text style={styles.message}>{message}</Text>
            {hint ? <Text style={styles.hint}>{hint}</Text> : null}
          </View>

          {/* Actions */}
          <View style={styles.footer}>
            {cancelText ? (
              <Pressable onPress={onClose} style={styles.cancelBtn}>
                <Text style={styles.cancelTxt}>{cancelText}</Text>
              </Pressable>
            ) : null}
            <Pressable
              onPress={() => {
                onClose();
                if (onConfirm) onConfirm();
              }}
              style={{ flex: cancelText ? 1 : 0, minWidth: cancelText ? undefined : 120 }}
            >
              <LinearGradient
                colors={btnColors}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 0 }}
                style={styles.confirmBtn}
              >
                <Text style={styles.confirmTxt}>{confirmText}</Text>
              </LinearGradient>
            </Pressable>
          </View>
        </Animated.View>
      </Animated.View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(15, 23, 42, 0.56)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  card: {
    width: '100%',
    maxWidth: 400,
    backgroundColor: '#FFFFFF',
    borderRadius: 22,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: '#E2E8F0',
    shadowColor: '#0F172A',
    shadowOffset: { width: 0, height: 18 },
    shadowOpacity: 0.22,
    shadowRadius: 28,
    elevation: 14,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingHorizontal: 18,
    paddingVertical: 14,
    backgroundColor: '#F8FAFC',
    borderBottomWidth: 1,
    borderBottomColor: '#E2E8F0',
  },
  iconBadge: {
    width: 36,
    height: 36,
    borderRadius: 11,
    alignItems: 'center',
    justifyContent: 'center',
  },
  title: { flex: 1, fontSize: 16, fontWeight: '800', letterSpacing: -0.2 },
  closeBtn: {
    width: 30,
    height: 30,
    borderRadius: 9,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#EEF2F6',
  },
  body: { paddingHorizontal: 18, paddingVertical: 16, gap: 10 },
  message: { fontSize: 14.5, fontWeight: '700', color: '#1E293B', lineHeight: 21 },
  hint: { fontSize: 12.5, color: '#64748B', lineHeight: 18, fontWeight: '500' },
  footer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'flex-end',
    gap: 10,
    paddingHorizontal: 18,
    paddingBottom: 16,
    paddingTop: 4,
  },
  cancelBtn: {
    paddingHorizontal: 16,
    height: 44,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#CBD5E1',
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
  },
  cancelTxt: { fontSize: 13.5, fontWeight: '700', color: '#334155' },
  confirmBtn: {
    height: 44,
    paddingHorizontal: 18,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  confirmTxt: { fontSize: 13.5, fontWeight: '800', color: '#FFFFFF' },
});

