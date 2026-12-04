import React, { useEffect, useRef, useState, useCallback } from 'react';
import {
  ActivityIndicator,
  Alert,
  Animated,
  Easing,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { apiRequest } from '../api/client';
import { useAuth } from '../context/AuthContext';
import { COLORS, SHADOWS } from '../theme/theme';

const USE_NATIVE = Platform.OS !== 'web';

export interface NotificationItem {
  id: string;
  kind: 'leave' | 'regularization' | 'loan' | 'task';
  title: string;
  subtitle: string;
  badge: string;
  badgeColor: string;
  badgeBg: string;
  icon: keyof typeof Ionicons.glyphMap;
  iconGrad: [string, string];
  targetScreen: string;
  canApprove: boolean;
}

export const NotificationModal: React.FC<{
  visible: boolean;
  onClose: () => void;
  navigation: any;
  onActionDone?: () => void;
  onCountChange?: (count: number) => void;
}> = ({ visible, onClose, navigation, onActionDone, onCountChange }) => {
  const { user, selectedBranchId } = useAuth();
  const isSuperAdmin = user?.role === 'super_admin';
  const isAdmin = isSuperAdmin || user?.role === 'branch_admin';

  const [items, setItems] = useState<NotificationItem[]>([]);
  const [filter, setFilter] = useState<'all' | 'approvals' | 'tasks'>('all');
  const [loading, setLoading] = useState(false);

  const slideX = useRef(new Animated.Value(420)).current;
  const fadeBg = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (visible) {
      slideX.setValue(420);
      fadeBg.setValue(0);
      Animated.parallel([
        Animated.spring(slideX, {
          toValue: 0,
          friction: 9,
          tension: 65,
          useNativeDriver: USE_NATIVE,
        }),
        Animated.timing(fadeBg, {
          toValue: 1,
          duration: 240,
          easing: Easing.out(Easing.quad),
          useNativeDriver: USE_NATIVE,
        }),
      ]).start();
    }
  }, [visible, slideX, fadeBg]);

  const closeWithSlide = (afterClose?: () => void) => {
    Animated.parallel([
      Animated.timing(slideX, {
        toValue: 420,
        duration: 210,
        easing: Easing.in(Easing.cubic),
        useNativeDriver: USE_NATIVE,
      }),
      Animated.timing(fadeBg, {
        toValue: 0,
        duration: 180,
        useNativeDriver: USE_NATIVE,
      }),
    ]).start(() => {
      onClose();
      afterClose?.();
    });
  };

  const loadNotifications = useCallback(async () => {
    setLoading(true);
    try {
      const q =
        isSuperAdmin && selectedBranchId && selectedBranchId !== 'all'
          ? `?branchId=${selectedBranchId}`
          : '';
      const [leaveRes, attRes, loanRes, taskRes] = await Promise.all([
        apiRequest(`/leaves${q}`).catch(() => ({ data: [] })),
        apiRequest(`/attendance${q}`).catch(() => ({ data: [] })),
        apiRequest(`/loans${q}`).catch(() => ({ data: [] })),
        apiRequest(`/tasks${q}`).catch(() => ({ data: [] })),
      ]);

      const next: NotificationItem[] = [];

      const leaves = Array.isArray(leaveRes?.data) ? leaveRes.data : [];
      leaves
        .filter((l: any) => (isAdmin ? l.status === 'Pending' : true))
        .slice(0, isAdmin ? 12 : 5)
        .forEach((l: any) => {
          next.push({
            id: l._id,
            kind: 'leave',
            title: `${l.name || l.employeeName || 'Staff'} • ${l.leaveType}`,
            subtitle: `${String(l.startDate || '').slice(0, 10)} (${l.days || 1}d) • ${l.reason || 'Leave Request'}`,
            badge: l.status || 'Pending',
            badgeColor: l.status === 'Approved' ? '#059669' : l.status === 'Rejected' ? '#DC2626' : '#D97706',
            badgeBg: l.status === 'Approved' ? '#ECFDF5' : l.status === 'Rejected' ? '#FEF2F2' : '#FEF3C7',
            icon: 'calendar',
            iconGrad: ['#F43F5E', '#BE123C'],
            targetScreen: 'LeavesTab',
            canApprove: isAdmin && l.status === 'Pending',
          });
        });

      const atts = Array.isArray(attRes?.data) ? attRes.data : [];
      atts
        .filter((a: any) => a.regularizationStatus === 'Pending')
        .slice(0, 10)
        .forEach((a: any) => {
          next.push({
            id: a._id,
            kind: 'regularization',
            title: `${a.employeeName || a.employeeId?.name || 'Staff'} • Regularization`,
            subtitle: `${String(a.date || '').slice(0, 10)} • ${a.regularizationReason || 'Missed punch fix'}`,
            badge: 'Pending',
            badgeColor: '#D97706',
            badgeBg: '#FEF3C7',
            icon: 'time',
            iconGrad: ['#6366F1', '#4338CA'],
            targetScreen: 'Regularization',
            canApprove: isAdmin,
          });
        });

      const loans = Array.isArray(loanRes?.data) ? loanRes.data : [];
      loans
        .filter((ln: any) => (isAdmin ? ln.status === 'Pending' : true))
        .slice(0, isAdmin ? 10 : 4)
        .forEach((ln: any) => {
          next.push({
            id: ln._id,
            kind: 'loan',
            title: `${ln.name || ln.employeeName || 'Staff'} • ${ln.loanType}`,
            subtitle: `₹${Number(ln.principalAmount || 0).toLocaleString('en-IN')} • ${ln.tenureMonths || 6} mos`,
            badge: ln.status || 'Pending',
            badgeColor: ln.status === 'Active' ? '#059669' : '#7C3AED',
            badgeBg: ln.status === 'Active' ? '#ECFDF5' : '#F3E8FF',
            icon: 'wallet',
            iconGrad: ['#8B5CF6', '#6D28D9'],
            targetScreen: 'Loans',
            canApprove: isAdmin && ln.status === 'Pending',
          });
        });

      const tasks = Array.isArray(taskRes?.data) ? taskRes.data : [];
      tasks
        .filter((t: any) => t.status !== 'Completed')
        .slice(0, 6)
        .forEach((t: any) => {
          next.push({
            id: t._id,
            kind: 'task',
            title: t.title,
            subtitle: `${t.priority || 'Medium'} Priority • Due ${String(t.deadline || 'Ongoing').slice(0, 10)}`,
            badge: t.status || 'Active',
            badgeColor: '#2563EB',
            badgeBg: '#EFF6FF',
            icon: 'checkbox',
            iconGrad: ['#3B82F6', '#1D4ED8'],
            targetScreen: 'Tasks',
            canApprove: false,
          });
        });

      setItems(next);
      onCountChange?.(next.filter((i) => i.canApprove || i.kind === 'task').length);
    } finally {
      setLoading(false);
    }
  }, [isAdmin, isSuperAdmin, selectedBranchId, onCountChange]);

  useEffect(() => {
    loadNotifications();
  }, [loadNotifications, visible]);

  const handleDecision = async (item: NotificationItem, approve: boolean) => {
    try {
      if (item.kind === 'leave') {
        await apiRequest(`/leaves/${item.id}/status`, {
          method: 'PUT',
          body: { status: approve ? 'Approved' : 'Rejected' },
        });
      } else if (item.kind === 'regularization') {
        await apiRequest(`/attendance/${item.id}/regularize-review`, {
          method: 'PUT',
          body: { status: approve ? 'Approved' : 'Rejected' },
        });
      } else if (item.kind === 'loan') {
        await apiRequest(`/loans/${item.id}/status`, {
          method: 'PUT',
          body: { status: approve ? 'Active' : 'Rejected' },
        });
      }
      await loadNotifications();
      onActionDone?.();
    } catch (err: any) {
      Alert.alert('Action Failed', err?.message || 'Unable to process request.');
    }
  };

  const filteredItems = items.filter((i) => {
    if (filter === 'approvals') return i.kind !== 'task';
    if (filter === 'tasks') return i.kind === 'task';
    return true;
  });

  return (
    <Modal visible={visible} transparent animationType="none" onRequestClose={() => closeWithSlide()}>
      <Animated.View style={[styles.backdrop, { opacity: fadeBg }]}>
        <Animated.View
          style={[
            styles.panel,
            Platform.OS === 'web' && styles.webPanelFrame,
            { transform: [{ translateX: slideX }] },
          ]}
        >
          {/* 3D Curved Navy-to-Blue Header */}
          <LinearGradient
            colors={['#050F2E', '#0F2557', '#1D4ED8']}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={styles.header}
          >
            <View style={styles.orbDeco} />
            <View style={styles.headTop}>
              <Pressable onPress={() => closeWithSlide()} style={styles.backBtn} hitSlop={8}>
                <Ionicons name="arrow-back" size={20} color="#FFFFFF" />
              </Pressable>
              <View style={{ flex: 1 }}>
                <Text style={styles.headTitle}>Notification Center</Text>
                <Text style={styles.headSub}>
                  {items.length} live alerts • Tap card to open section
                </Text>
              </View>
              <Pressable onPress={loadNotifications} style={styles.backBtn} hitSlop={8}>
                <Ionicons name="refresh" size={18} color="#DBEAFE" />
              </Pressable>
            </View>

            {/* Filter Pills */}
            <View style={styles.tabRow}>
              {(
                [
                  ['all', `All (${items.length})`],
                  ['approvals', `Approvals (${items.filter((i) => i.kind !== 'task').length})`],
                  ['tasks', `Tasks (${items.filter((i) => i.kind === 'task').length})`],
                ] as const
              ).map(([key, lbl]) => {
                const active = filter === key;
                return (
                  <Pressable
                    key={key}
                    onPress={() => setFilter(key)}
                    style={[styles.tabChip, active && styles.tabChipActive]}
                  >
                    <Text style={[styles.tabTxt, active && styles.tabTxtActive]}>{lbl}</Text>
                  </Pressable>
                );
              })}
            </View>
          </LinearGradient>

          {/* Full-Screen Notification List */}
          {loading && items.length === 0 ? (
            <View style={styles.centerBox}>
              <ActivityIndicator color={COLORS.royalBlue} size="large" />
              <Text style={styles.loadingTxt}>Syncing live alerts...</Text>
            </View>
          ) : filteredItems.length === 0 ? (
            <View style={styles.centerBox}>
              <View style={styles.emptyIcon}>
                <Ionicons name="checkmark-done-circle" size={44} color={COLORS.emerald} />
              </View>
              <Text style={styles.emptyTitle}>All Caught Up!</Text>
              <Text style={styles.emptySub}>No pending approvals or alerts in this view.</Text>
            </View>
          ) : (
            <ScrollView
              contentContainerStyle={styles.listScroll}
              showsVerticalScrollIndicator={false}
            >
              {filteredItems.map((item) => (
                <Pressable
                  key={`${item.kind}-${item.id}`}
                  onPress={() => closeWithSlide(() => navigation.navigate(item.targetScreen))}
                  style={[styles.card, SHADOWS.soft]}
                >
                  <LinearGradient colors={item.iconGrad} style={styles.iconTile}>
                    <Ionicons name={item.icon} size={18} color="#FFFFFF" />
                  </LinearGradient>

                  <View style={{ flex: 1 }}>
                    <View style={styles.topLine}>
                      <Text style={styles.itemTitle} numberOfLines={1}>
                        {item.title}
                      </Text>
                      <View style={[styles.badge, { backgroundColor: item.badgeBg }]}>
                        <Text style={[styles.badgeTxt, { color: item.badgeColor }]}>
                          {item.badge}
                        </Text>
                      </View>
                    </View>

                    <Text style={styles.itemSub} numberOfLines={2}>
                      {item.subtitle}
                    </Text>

                    {item.canApprove ? (
                      <View style={styles.actionRow}>
                        <Pressable
                          onPress={() => handleDecision(item, true)}
                          style={[styles.actBtn, { backgroundColor: '#DCFCE7' }]}
                        >
                          <Ionicons name="checkmark" size={14} color="#15803D" />
                          <Text style={[styles.actTxt, { color: '#15803D' }]}>Approve</Text>
                        </Pressable>
                        <Pressable
                          onPress={() => handleDecision(item, false)}
                          style={[styles.actBtn, { backgroundColor: '#FEE2E2' }]}
                        >
                          <Ionicons name="close" size={14} color="#DC2626" />
                          <Text style={[styles.actTxt, { color: '#DC2626' }]}>Reject</Text>
                        </Pressable>
                      </View>
                    ) : (
                      <Text style={styles.tapOpenTxt}>Tap to view details →</Text>
                    )}
                  </View>
                </Pressable>
              ))}
            </ScrollView>
          )}
        </Animated.View>
      </Animated.View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(15, 23, 42, 0.45)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  panel: {
    flex: 1,
    width: '100%',
    backgroundColor: '#F4F7FC',
  },
  webPanelFrame: {
    maxWidth: 384,
    maxHeight: 836,
    borderRadius: 34,
    overflow: 'hidden',
  },
  header: {
    paddingTop: 46,
    paddingBottom: 16,
    paddingHorizontal: 16,
    borderBottomLeftRadius: 26,
    borderBottomRightRadius: 26,
    overflow: 'hidden',
  },
  orbDeco: {
    position: 'absolute',
    top: -40,
    right: -30,
    width: 150,
    height: 150,
    borderRadius: 75,
    backgroundColor: 'rgba(96, 165, 250, 0.16)',
  },
  headTop: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  backBtn: {
    width: 36,
    height: 36,
    borderRadius: 11,
    backgroundColor: 'rgba(255,255,255,0.14)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.22)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  headTitle: { fontSize: 18, fontWeight: '800', color: '#FFFFFF' },
  headSub: { fontSize: 11, color: '#BFDBFE', marginTop: 1, fontWeight: '600' },
  tabRow: { flexDirection: 'row', gap: 8, marginTop: 14 },
  tabChip: {
    paddingHorizontal: 11,
    paddingVertical: 6,
    borderRadius: 999,
    backgroundColor: 'rgba(255,255,255,0.14)',
  },
  tabChipActive: { backgroundColor: '#FFFFFF' },
  tabTxt: { fontSize: 11, fontWeight: '700', color: '#DBEAFE' },
  tabTxtActive: { color: '#0F2557' },
  centerBox: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 24, gap: 8 },
  loadingTxt: { fontSize: 12.5, color: COLORS.textMuted, fontWeight: '600' },
  emptyIcon: {
    width: 72,
    height: 72,
    borderRadius: 36,
    backgroundColor: '#ECFDF5',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 4,
  },
  emptyTitle: { fontSize: 16, fontWeight: '800', color: '#0F172A' },
  emptySub: { fontSize: 12.5, color: COLORS.textMuted, textAlign: 'center' },
  listScroll: { padding: 16, gap: 10, paddingBottom: 32 },
  card: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 12,
    backgroundColor: '#FFFFFF',
    borderRadius: 18,
    padding: 14,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  iconTile: {
    width: 40,
    height: 40,
    borderRadius: 13,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 2,
  },
  topLine: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 6 },
  itemTitle: { flex: 1, fontSize: 13.5, fontWeight: '700', color: '#0F172A' },
  badge: { paddingHorizontal: 8, paddingVertical: 3, borderRadius: 999 },
  badgeTxt: { fontSize: 9.5, fontWeight: '800' },
  itemSub: { fontSize: 11.5, color: COLORS.textMuted, marginTop: 3, lineHeight: 16 },
  actionRow: { flexDirection: 'row', gap: 8, marginTop: 10 },
  actBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 9,
  },
  actTxt: { fontSize: 11.5, fontWeight: '700' },
  tapOpenTxt: { fontSize: 11, fontWeight: '700', color: COLORS.royalBlue, marginTop: 8 },
});
