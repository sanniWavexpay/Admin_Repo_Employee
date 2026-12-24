import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Animated,
  AppState,
  Easing,
  Modal,
  Platform,
  Pressable,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import * as Location from 'expo-location';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { apiRequest } from '../../api/client';
import { useAuth } from '../../context/AuthContext';
import { COLORS, SHADOWS } from '../../theme/theme';
import { GradientButton3D, StatusPill } from '../../components/UI3D';
import { DateFilterModal, DatePreset, getDateRangeBounds } from '../../components/DateFilterModal';
import { SkeletonList } from '../../components/SkeletonLoader';
import { SciFiBiometricModal } from '../../components/SciFiBiometricModal';
import { PrettyAlertModal, PrettyAlertState } from '../../components/PrettyAlertModal';

const USE_NATIVE = Platform.OS !== 'web';
const BLUE = '#2563EB';
const SHIFT_TARGET_SEC = 8 * 3600; // ring fills over an 8h shift
const TICKS = 60;

type StatusFilter = 'All' | 'On Time' | 'Late Mark' | 'Half Day' | 'Absent';
type DeviceFilter = 'All' | 'Mobile GPS Punch' | 'Biometric Gate' | 'Web Portal';

const STATUS_OPTIONS: StatusFilter[] = ['All', 'On Time', 'Late Mark', 'Half Day', 'Absent'];
const DEVICE_OPTIONS: DeviceFilter[] = ['All', 'Mobile GPS Punch', 'Biometric Gate', 'Web Portal'];

const ON_TIME_SET = ['On Time', 'Present', 'Regularized'];

function formatElapsed(sec: number) {
  const safe = Math.max(0, Math.floor(sec));
  const h = Math.floor(safe / 3600);
  const m = Math.floor((safe % 3600) / 60);
  const s = safe % 60;
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

function resolveElapsedSeconds(tRes: any): number {
  const serverSec = Number(tRes?.data?.secondsElapsed ?? tRes?.secondsElapsed ?? 0);
  if (serverSec > 0) return serverSec;
  const st = tRes?.currentState || tRes?.data?.currentState;
  const firstIn = String(tRes?.data?.firstIn || '').trim();
  if (st === 'WORKING' && firstIn) {
    const m = firstIn.match(/^(\d{1,2}):(\d{2})\s*(AM|PM)$/i);
    if (m) {
      let hh = parseInt(m[1], 10);
      const mm = parseInt(m[2], 10);
      const ap = m[3].toUpperCase();
      if (ap === 'PM' && hh < 12) hh += 12;
      if (ap === 'AM' && hh === 12) hh = 0;
      const now = new Date();
      const diffSec = (now.getHours() * 3600 + now.getMinutes() * 60 + now.getSeconds()) - (hh * 3600 + mm * 60);
      if (diffSec > 0) return diffSec;
    }
  }
  return 0;
}

/** Linear blend between two #RRGGBB colours. */
const mixColor = (a: string, b: string, t: number) => {
  const pa = [1, 3, 5].map((i) => parseInt(a.slice(i, i + 2), 16));
  const pb = [1, 3, 5].map((i) => parseInt(b.slice(i, i + 2), 16));
  const c = pa.map((v, i) => Math.round(v + (pb[i] - v) * t));
  return `#${c.map((v) => v.toString(16).padStart(2, '0')).join('')}`;
};

const statusTheme = (st: string) => {
  if (ON_TIME_SET.includes(st)) return { bg: COLORS.emeraldSoft, color: COLORS.emerald, bar: '#10B981' };
  if (st === 'Absent') return { bg: COLORS.roseSoft, color: COLORS.rose, bar: '#F43F5E' };
  return { bg: COLORS.amberSoft, color: COLORS.amber, bar: '#F59E0B' };
};

const deviceIcon = (d?: string): keyof typeof Ionicons.glyphMap => {
  if (d === 'Biometric Gate') return 'finger-print';
  if (d === 'Web Portal') return 'desktop-outline';
  return 'phone-portrait-outline';
};

const stateTheme = (state: string) => {
  switch (state) {
    case 'WORKING':
      return { label: 'Working', bg: '#DCFCE7', color: '#15803D', dot: '#22C55E' };
    case 'COMPLETED':
      return { label: 'Completed', bg: '#DBEAFE', color: '#1D4ED8', dot: '#3B82F6' };
    case 'NOT_STARTED':
      return { label: 'Not started', bg: '#F1F5F9', color: '#475569', dot: '#94A3B8' };
    default:
      return {
        label: state.replace(/_/g, ' ').toLowerCase().replace(/^\w/, (c) => c.toUpperCase()),
        bg: '#FEF3C7',
        color: '#B45309',
        dot: '#F59E0B',
      };
  }
};

/* ------------------------------------------------------------------ */
/*  Small building blocks                                              */
/* ------------------------------------------------------------------ */

const PressableScale: React.FC<{
  onPress: () => void;
  style?: any;
  disabled?: boolean;
  to?: number;
  children: React.ReactNode;
}> = ({ onPress, style, disabled, to = 0.96, children }) => {
  const s = useRef(new Animated.Value(1)).current;
  return (
    <Pressable
      disabled={disabled}
      onPress={onPress}
      onPressIn={() => Animated.spring(s, { toValue: to, useNativeDriver: USE_NATIVE }).start()}
      onPressOut={() => Animated.spring(s, { toValue: 1, friction: 4, useNativeDriver: USE_NATIVE }).start()}
    >
      <Animated.View style={[style, { transform: [{ scale: s }] }]}>{children}</Animated.View>
    </Pressable>
  );
};

const CountUp: React.FC<{ value: number; style?: any }> = ({ value, style }) => {
  const a = useRef(new Animated.Value(0)).current;
  const [n, setN] = useState(0);
  useEffect(() => {
    const id = a.addListener(({ value: v }) => setN(Math.round(v)));
    Animated.timing(a, { toValue: value, duration: 800, easing: Easing.out(Easing.cubic), useNativeDriver: false }).start();
    return () => a.removeListener(id);
  }, [value, a]);
  return <Text style={style}>{n}</Text>;
};

/** Watch-style tick ring that fills with shift progress. */
const TickRing: React.FC<{ size: number; progress: number }> = ({ size, progress }) => {
  const filled = Math.round(progress * TICKS);
  return (
    <View pointerEvents="none" style={{ position: 'absolute', width: size, height: size }}>
      {Array.from({ length: TICKS }, (_, i) => {
        const on = i < filled;
        const color = on ? mixColor('#3B82F6', '#10B981', i / (TICKS - 1)) : '#E2E8F0';
        return (
          <View
            key={i}
            style={{
              position: 'absolute',
              width: size,
              height: size,
              alignItems: 'center',
              transform: [{ rotate: `${i * (360 / TICKS)}deg` }],
            }}
          >
            <View style={{ width: 3.5, height: on ? 13 : 10, borderRadius: 2, backgroundColor: color }} />
          </View>
        );
      })}
    </View>
  );
};

/** One attendance log card with a small stagger-in. */
const LogRow: React.FC<{ item: any; index: number; fallbackName: string }> = ({ item: l, index, fallbackName }) => {
  const a = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    Animated.timing(a, {
      toValue: 1,
      duration: 420,
      delay: Math.min(index * 40, 320),
      easing: Easing.out(Easing.cubic),
      useNativeDriver: USE_NATIVE,
    }).start();
  }, [a, index]);

  const st = l.status || 'Present';
  const theme = statusTheme(st);
  const late = Number(l.lateMins || 0);
  const empDisplayName = l.name || l.employeeName || l.employeeId?.name || fallbackName;
  const inTime = l.firstIn || l.checkIn || '--';
  const outTime = l.lastOut || l.checkOut || '--';
  const netHrs = l.totalHours || l.netHours || '';
  const regStatus = l.regularization?.status || l.regularizationStatus || 'None';
  const lunchMins = Number(l.lunchMinutes || 0);
  const quickMins = Number(l.quickExitMinutes || 0);
  const excessMins = Number(l.excessBreakMinutes || 0);
  const rawDate = String(l.date || '').slice(0, 10);
  const dm = rawDate.match(/^(\d{4})-(\d{2})-(\d{2})$/);
  const dateDisplay = dm ? `${dm[3]}/${dm[2]}/${dm[1].slice(-2)}` : rawDate;

  return (
    <Animated.View
      style={{
        opacity: a,
        transform: [{ translateY: a.interpolate({ inputRange: [0, 1], outputRange: [20, 0] }) }],
      }}
    >
      <View style={[styles.logCard, SHADOWS.soft]}>
        <View style={[styles.logBar, { backgroundColor: theme.bar }]} />

        <View style={styles.logTop}>
          <View style={styles.devIcon}>
            <Ionicons name={deviceIcon(l.deviceType)} size={17} color={BLUE} />
          </View>
          <View style={{ flex: 1 }}>
            <Text style={styles.logName} numberOfLines={1}>
              {empDisplayName}
            </Text>
            <Text style={styles.logMeta}>
              {dateDisplay}
              {l.employeeCode ? ` • ${l.employeeCode}` : ''}
              {l.department ? ` • ${l.department}` : ''}
            </Text>
          </View>
          <StatusPill label={st} bg={theme.bg} color={theme.color} />
        </View>

        <View style={styles.chipRow}>
          <View style={styles.timeChip}>
            <Ionicons name="log-in-outline" size={12} color="#16A34A" />
            <Text style={styles.timeTxt}>In {inTime}</Text>
          </View>
          <View style={styles.timeChip}>
            <Ionicons name="log-out-outline" size={12} color="#E11D48" />
            <Text style={styles.timeTxt}>Out {outTime}</Text>
          </View>
          {netHrs ? (
            <View style={[styles.timeChip, { backgroundColor: '#EFF6FF' }]}>
              <Ionicons name="hourglass-outline" size={12} color={BLUE} />
              <Text style={[styles.timeTxt, { color: BLUE }]}>{netHrs}</Text>
            </View>
          ) : null}
          {late > 0 ? (
            <View style={[styles.timeChip, { backgroundColor: '#FEF3C7' }]}>
              <Ionicons name="alarm-outline" size={12} color="#B45309" />
              <Text style={[styles.timeTxt, { color: '#B45309' }]}>Late {late}m</Text>
            </View>
          ) : null}
          {(lunchMins > 0 || quickMins > 0) ? (
            <View style={[styles.timeChip, { backgroundColor: excessMins > 0 ? '#FEE2E2' : '#F1F5F9' }]}>
              <Ionicons name="cafe-outline" size={12} color={excessMins > 0 ? '#DC2626' : '#475569'} />
              <Text style={[styles.timeTxt, { color: excessMins > 0 ? '#DC2626' : '#475569' }]}>
                L:{lunchMins}m Q:{quickMins}m{excessMins > 0 ? ` (-${excessMins}m)` : ''}
              </Text>
            </View>
          ) : null}
          {regStatus === 'Pending' ? (
            <View style={[styles.timeChip, { backgroundColor: '#E0E7FF' }]}>
              <Ionicons name="time-outline" size={12} color="#4F46E5" />
              <Text style={[styles.timeTxt, { color: '#4F46E5' }]}>Reg Pending</Text>
            </View>
          ) : regStatus === 'Approved' || regStatus === 'Rejected' ? (
            <View
              style={[
                styles.timeChip,
                { backgroundColor: regStatus === 'Approved' ? '#DCFCE7' : '#FEE2E2' },
              ]}
            >
              <Ionicons
                name={regStatus === 'Approved' ? 'checkmark-circle-outline' : 'close-circle-outline'}
                size={12}
                color={regStatus === 'Approved' ? '#15803D' : '#DC2626'}
              />
              <Text style={[styles.timeTxt, { color: regStatus === 'Approved' ? '#15803D' : '#DC2626' }]}>
                Reg {regStatus}
              </Text>
            </View>
          ) : null}
        </View>

        <Text style={styles.deviceMeta}>{l.deviceType || 'Web Portal'}</Text>
      </View>
    </Animated.View>
  );
};

/* ------------------------------------------------------------------ */
/*  Screen                                                             */
/* ------------------------------------------------------------------ */

export const AttendanceScreen: React.FC<{ navigation?: any }> = ({ navigation }) => {
  const { user, selectedBranchId } = useAuth();
  const isSuperAdmin = user?.role === 'super_admin';
  const isAdmin = isSuperAdmin || user?.role === 'branch_admin';

  const [today, setToday] = useState<any>(null);
  const [logs, setLogs] = useState<any[]>([]);
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('All');
  const [deviceFilter, setDeviceFilter] = useState<DeviceFilter>('All');
  const [datePreset, setDatePreset] = useState<DatePreset>('ALL');
  const [dateModalOpen, setDateModalOpen] = useState(false);
  const [filterModalOpen, setFilterModalOpen] = useState(false);
  const [search, setSearch] = useState('');
  const [searchFocused, setSearchFocused] = useState(false);
  const [seconds, setSeconds] = useState(0);
  const [loadingPunch, setLoadingPunch] = useState(false);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [bioPolicy, setBioPolicy] = useState<any>({
    requireFaceForMobilePunch: true,
    requireFingerprintForMobilePunch: false,
  });
  const [hasEnrolledFace, setHasEnrolledFace] = useState<boolean>(false);
  const [bioModal, setBioModal] = useState<{
    visible: boolean;
    mode: 'enroll' | 'verify';
    pendingAction?: { action: string; forceEarlyExit: boolean };
  }>({ visible: false, mode: 'verify' });
  const [alertModal, setAlertModal] = useState<PrettyAlertState>({
    visible: false,
    title: '',
    message: '',
  });

  /* ---------- data (unchanged) ---------- */

  const loadData = useCallback(async () => {
    try {
      const q =
        isSuperAdmin && selectedBranchId && selectedBranchId !== 'all'
          ? `?branchId=${selectedBranchId}`
          : '';
      const [tRes, lRes, pRes, meRes] = await Promise.all([
        apiRequest('/attendance/today').catch(() => null),
        apiRequest(`/attendance${q}`).catch(() => ({ data: [] })),
        apiRequest('/attendance/policy').catch(() => null),
        apiRequest('/auth/me').catch(() => null),
      ]);
      setToday(tRes);
      setSeconds(resolveElapsedSeconds(tRes));
      setLogs(Array.isArray(lRes?.data) ? lRes.data : []);
      if (pRes?.data?.biometricPolicy) setBioPolicy(pRes.data.biometricPolicy);
      const desc = meRes?.data?.faceDescriptor;
      setHasEnrolledFace(Array.isArray(desc) && desc.length >= 64);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [isSuperAdmin, selectedBranchId]);

  useEffect(() => {
    loadData();
    const unsub = navigation?.addListener?.('focus', loadData);
    const sub = AppState.addEventListener('change', (nextState) => {
      if (nextState === 'active') loadData();
    });
    const poll = setInterval(loadData, 15000);
    return () => {
      if (typeof unsub === 'function') unsub();
      sub.remove();
      clearInterval(poll);
    };
  }, [loadData, navigation]);

  const state: string = today?.currentState || today?.data?.currentState || 'NOT_STARTED';
  const punchLockRef = useRef(false);

  // live timer + pulse (both cleaned up properly)
  const ringPulse = useRef(new Animated.Value(1)).current;
  useEffect(() => {
    if (state !== 'WORKING') {
      ringPulse.setValue(1);
      return;
    }
    const t = setInterval(() => setSeconds((p) => p + 1), 1000);
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(ringPulse, { toValue: 1.06, duration: 1200, easing: Easing.inOut(Easing.sin), useNativeDriver: USE_NATIVE }),
        Animated.timing(ringPulse, { toValue: 1, duration: 1200, easing: Easing.inOut(Easing.sin), useNativeDriver: USE_NATIVE }),
      ])
    );
    loop.start();
    return () => {
      clearInterval(t);
      loop.stop();
    };
  }, [state, ringPulse]);

  const handlePunch = async (
    action: string,
    forceEarlyExit = false,
    bioExtra?: { faceSnapshotBase64?: string; fingerprintVerified?: boolean },
    throwOnError = false
  ) => {
    const needFace = bioPolicy?.requireFaceForMobilePunch !== false;

    if (!bioExtra && needFace) {
      setBioModal({
        visible: true,
        mode: hasEnrolledFace ? 'verify' : 'enroll',
        pendingAction: { action, forceEarlyExit },
      });
      return;
    }

    if (punchLockRef.current) return;
    punchLockRef.current = true;
    setLoadingPunch(true);
    try {
      let coords: { latitude?: number; longitude?: number } = {};
      if (action !== 'OFFICIAL_OUT' && Platform.OS !== 'web') {
        const { status } = await Location.requestForegroundPermissionsAsync();
        if (status === 'granted') {
          const pos = await Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.Balanced });
          coords = { latitude: pos.coords.latitude, longitude: pos.coords.longitude };
        }
      }
      const res = await apiRequest('/attendance/punch', {
        method: 'POST',
        body: {
          action,
          deviceType: Platform.OS === 'web' ? 'Web Portal' : 'Mobile GPS Punch',
          forceEarlyExit,
          faceSnapshotBase64: bioExtra?.faceSnapshotBase64,
          fingerprintVerified: Boolean(bioExtra?.fingerprintVerified),
          ...coords,
        },
      });
      if (res?.requiresConfirmation) {
        setAlertModal({
          visible: true,
          variant: 'warning',
          title: 'Confirm Early Shift End',
          message: res.message,
          hint: 'If you are only stepping out for Lunch (45m) or a Quick Gate/Courier task (15m), cancel and choose that option instead.',
          cancelText: 'Stay Clocked In',
          confirmText: 'End Shift Anyway',
          confirmTone: 'danger',
          onConfirm: () => handlePunch('WORK_OUT', true, bioExtra || { fingerprintVerified: true }),
        });
      } else {
        setAlertModal({
          visible: true,
          variant: 'success',
          title: 'Attendance Updated',
          message: res?.message || 'Punch recorded successfully!',
          confirmText: 'Done',
          confirmTone: 'success',
        });
        await loadData();
      }
    } catch (err: any) {
      if (throwOnError) {
        throw err;
      }
      setAlertModal({
        visible: true,
        variant: 'error',
        title: 'Punch Blocked',
        message: err?.message || 'Unable to log attendance punch.',
        confirmText: 'OK',
        confirmTone: 'danger',
      });
    } finally {
      punchLockRef.current = false;
      setLoadingPunch(false);
    }
  };

  const bounds = getDateRangeBounds(datePreset);

  const filteredLogs = logs.filter((l) => {
    const d = String(l.date || '').slice(0, 10);
    if (bounds.start && d < bounds.start) return false;
    if (bounds.end && d > bounds.end) return false;
    if (statusFilter !== 'All') {
      const st = l.status || 'On Time';
      if (statusFilter === 'On Time' && !ON_TIME_SET.includes(st)) return false;
      if (statusFilter !== 'On Time' && st !== statusFilter) return false;
    }
    if (deviceFilter !== 'All' && l.deviceType !== deviceFilter) return false;
    if (search.trim()) {
      const q = search.trim().toLowerCase();
      const matchName = String(l.name || l.employeeName || l.employeeId?.name || '').toLowerCase().includes(q);
      const matchCode = String(l.employeeCode || l.employeeId?.employeeCode || '').toLowerCase().includes(q);
      const matchDept = String(l.department || '').toLowerCase().includes(q);
      if (!matchName && !matchCode && !matchDept) return false;
    }
    return true;
  });

  const onTimeCount = filteredLogs.filter((l) => ON_TIME_SET.includes(l.status)).length;
  const lateCount = filteredLogs.filter((l) => l.status === 'Late Mark' || Number(l.lateMins || 0) > 0).length;
  const pendingReg = filteredLogs.filter(
    (l) => (l.regularization?.status || l.regularizationStatus) === 'Pending'
  ).length;

  const activeFilterCount = (statusFilter !== 'All' ? 1 : 0) + (deviceFilter !== 'All' ? 1 : 0);
  const dateActive = datePreset !== 'ALL';
  const visibleLogs = filteredLogs.slice(0, 30);

  const clearAllFilters = () => {
    setStatusFilter('All');
    setDeviceFilter('All');
    setDatePreset('ALL');
    setSearch('');
  };

  /* ---------- animation ---------- */

  const enter = useRef(new Animated.Value(0)).current;
  const float = useRef(new Animated.Value(0)).current;
  const spin = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.timing(enter, {
      toValue: 1,
      duration: 1200,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: USE_NATIVE,
    }).start();
    const floatLoop = Animated.loop(
      Animated.sequence([
        Animated.timing(float, { toValue: 1, duration: 2800, easing: Easing.inOut(Easing.sin), useNativeDriver: USE_NATIVE }),
        Animated.timing(float, { toValue: 0, duration: 2800, easing: Easing.inOut(Easing.sin), useNativeDriver: USE_NATIVE }),
      ])
    );
    const spinLoop = Animated.loop(
      Animated.timing(spin, { toValue: 1, duration: 9000, easing: Easing.linear, useNativeDriver: USE_NATIVE })
    );
    floatLoop.start();
    spinLoop.start();
    return () => {
      floatLoop.stop();
      spinLoop.stop();
    };
  }, [enter, float, spin]);

  const reveal = (start: number, dist = 20) => {
    const s = Math.min(start, 0.8);
    const e = Math.min(s + 0.35, 1);
    return {
      opacity: enter.interpolate({ inputRange: [s, e], outputRange: [0, 1], extrapolate: 'clamp' as const }),
      transform: [
        { translateY: enter.interpolate({ inputRange: [s, e], outputRange: [dist, 0], extrapolate: 'clamp' as const }) },
      ],
    };
  };

  /* ---------- derived UI ---------- */

  const canGoBack = !!navigation?.canGoBack?.();
  const progress = Math.min(seconds / SHIFT_TARGET_SEC, 1);
  const sTheme = stateTheme(state);
  const RING = 216;
  const nowLabel = new Date().toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'short' });
  const spinDeg = spin.interpolate({ inputRange: [0, 1], outputRange: ['0deg', '360deg'] });

  const isOnBreak = state === 'ON_LUNCH' || state === 'ON_QUICK_BREAK' || state === 'ON_OFFICIAL_DUTY';
  const primaryLabel =
    state === 'NOT_STARTED'
      ? 'Punch In'
      : isOnBreak
        ? 'Resume'
        : state === 'SHIFT_ENDED' || state === 'COMPLETED'
          ? 'Resume Shift'
          : state === 'WORKING'
            ? 'Official Duty'
            : 'Punch In';
  const primaryAction =
    state === 'NOT_STARTED'
      ? 'WORK_IN'
      : isOnBreak || state === 'SHIFT_ENDED' || state === 'COMPLETED'
        ? 'RESUME_IN'
        : state === 'WORKING'
          ? 'OFFICIAL_OUT'
          : 'WORK_IN';
  const remainingSec = Math.max(0, SHIFT_TARGET_SEC - seconds);
  const remH = Math.floor(remainingSec / 3600);
  const remM = Math.floor((remainingSec % 3600) / 60);
  const firstInLabel = today?.data?.firstIn;

  /* ---------- render ---------- */

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <DateFilterModal
        visible={dateModalOpen}
        onClose={() => setDateModalOpen(false)}
        selected={datePreset}
        onSelect={setDatePreset}
      />

      {/* ---------------- Filter sheet ---------------- */}
      <Modal
        visible={filterModalOpen}
        transparent
        animationType="slide"
        onRequestClose={() => setFilterModalOpen(false)}
      >
        <Pressable style={styles.backdrop} onPress={() => setFilterModalOpen(false)}>
          <Pressable style={[styles.sheet, SHADOWS.card3D]} onPress={() => {}}>
            <View style={styles.handle} />
            <View style={styles.sheetHead}>
              <View>
                <Text style={styles.sheetTitle}>Filter Logs</Text>
                <Text style={styles.sheetSub}>
                  {activeFilterCount > 0 ? `${activeFilterCount} filter applied` : 'Narrow down attendance records'}
                </Text>
              </View>
              <Pressable
                onPress={() => {
                  setStatusFilter('All');
                  setDeviceFilter('All');
                }}
                style={styles.resetBtn}
                hitSlop={8}
              >
                <Ionicons name="refresh" size={13} color={BLUE} />
                <Text style={styles.resetTxt}>Reset</Text>
              </Pressable>
            </View>

            <Text style={styles.filterLabel}>Attendance Status</Text>
            <View style={styles.wrapGrid}>
              {STATUS_OPTIONS.map((st) => {
                const active = statusFilter === st;
                const dot =
                  st === 'On Time' ? '#10B981' : st === 'Late Mark' ? '#F59E0B' : st === 'Half Day' ? '#8B5CF6' : st === 'Absent' ? '#F43F5E' : '#94A3B8';
                return (
                  <Pressable key={st} onPress={() => setStatusFilter(st)}>
                    {active ? (
                      <LinearGradient colors={['#3B82F6', '#1D4ED8']} style={[styles.optChip, styles.optChipActive, SHADOWS.soft]}>
                        <Text style={[styles.optTxt, styles.optTxtActive]}>{st}</Text>
                      </LinearGradient>
                    ) : (
                      <View style={styles.optChip}>
                        {st !== 'All' && <View style={[styles.chipDot, { backgroundColor: dot }]} />}
                        <Text style={styles.optTxt}>{st}</Text>
                      </View>
                    )}
                  </Pressable>
                );
              })}
            </View>

            <Text style={styles.filterLabel}>Punch Device</Text>
            <View style={styles.wrapGrid}>
              {DEVICE_OPTIONS.map((dv) => {
                const active = deviceFilter === dv;
                return (
                  <Pressable key={dv} onPress={() => setDeviceFilter(dv)}>
                    {active ? (
                      <LinearGradient colors={['#1E3A8A', '#0F2557']} style={[styles.optChip, styles.optChipActive, SHADOWS.soft]}>
                        <Ionicons name={dv === 'All' ? 'apps-outline' : deviceIcon(dv)} size={14} color="#FFFFFF" />
                        <Text style={[styles.optTxt, styles.optTxtActive]}>{dv === 'All' ? 'All Devices' : dv}</Text>
                      </LinearGradient>
                    ) : (
                      <View style={styles.optChip}>
                        <Ionicons name={dv === 'All' ? 'apps-outline' : deviceIcon(dv)} size={14} color="#64748B" />
                        <Text style={styles.optTxt}>{dv === 'All' ? 'All Devices' : dv}</Text>
                      </View>
                    )}
                  </Pressable>
                );
              })}
            </View>

            <GradientButton3D
              title={`Show ${filteredLogs.length} Logs`}
              onPress={() => setFilterModalOpen(false)}
              colors={['#2563EB', '#1E3A8A']}
              style={{ marginTop: 20 }}
            />
          </Pressable>
        </Pressable>
      </Modal>

      <ScrollView
        style={{ backgroundColor: '#D6E2F7' }}
        contentContainerStyle={styles.scroll}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            tintColor={BLUE}
            colors={[BLUE]}
            onRefresh={() => {
              setRefreshing(true);
              loadData();
            }}
          />
        }
      >
        {/* ---------------- Header ---------------- */}
        <LinearGradient
          colors={['#050F2E', '#0F2557', '#1D4ED8']}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={[styles.header, { paddingBottom: isSuperAdmin ? 44 : 70 }]}
        >
          <Animated.View
            pointerEvents="none"
            style={[
              styles.orbTop,
              { transform: [{ translateY: float.interpolate({ inputRange: [0, 1], outputRange: [0, 14] }) }] },
            ]}
          />
          <View pointerEvents="none" style={styles.ringDeco} />

          <Animated.View style={[styles.headerRow, reveal(0, 10)]}>
            {canGoBack ? (
              <Pressable onPress={() => navigation.goBack()} style={styles.glassBtn} hitSlop={6}>
                <Ionicons name="arrow-back" size={20} color="#FFFFFF" />
              </Pressable>
            ) : (
              <View style={styles.glassBtn}>
                <Ionicons name="location" size={20} color="#FFFFFF" />
              </View>
            )}
            <View style={{ alignItems: 'center' }}>
              <Text style={styles.title}>{isSuperAdmin ? 'Attendance Logs' : 'GPS Attendance'}</Text>
              <Text style={styles.subTitle}>{nowLabel}</Text>
            </View>
            {!isSuperAdmin ? (
              <Pressable
                onPress={() => setBioModal({ visible: true, mode: 'enroll' })}
                style={styles.glassBtn}
                hitSlop={6}
              >
                <Ionicons name="scan-outline" size={20} color="#00F0FF" />
              </Pressable>
            ) : (
              <View style={{ width: 42 }} />
            )}
          </Animated.View>
        </LinearGradient>

        <View style={styles.body}>
          {/* ---------------- Shift ring card ---------------- */}
          {!isSuperAdmin && (
            <>
              <Animated.View style={[styles.ringCard, SHADOWS.card3D, reveal(0.1, 28)]}>
                <View style={[styles.statePill, { backgroundColor: sTheme.bg }]}>
                  <View style={[styles.stateDot, { backgroundColor: sTheme.dot }]} />
                  <Text style={[styles.stateTxt, { color: sTheme.color }]}>{sTheme.label}</Text>
                </View>

                <View style={[styles.ringStage, { width: RING, height: RING }]}>
                  {/* soft pulsing glow */}
                  <Animated.View
                    pointerEvents="none"
                    style={{
                      position: 'absolute',
                      width: RING - 26,
                      height: RING - 26,
                      borderRadius: RING,
                      backgroundColor: state === 'WORKING' ? 'rgba(16,185,129,0.12)' : 'rgba(37,99,235,0.08)',
                      transform: [{ scale: ringPulse }],
                    }}
                  />

                  <TickRing size={RING} progress={progress} />

                  {/* orbiting dot while shift is running */}
                  {state === 'WORKING' && (
                    <Animated.View
                      pointerEvents="none"
                      style={{
                        position: 'absolute',
                        width: RING - 44,
                        height: RING - 44,
                        transform: [{ rotate: spinDeg }],
                      }}
                    >
                      <View style={styles.orbitDot} />
                    </Animated.View>
                  )}

                  <View style={[styles.ringInner, SHADOWS.soft]}>
                    <Text style={styles.ringSub}>{firstInLabel ? `In: ${firstInLabel}` : 'Shift'}</Text>
                    <Text style={styles.ringTime}>{formatElapsed(seconds)}</Text>
                    <Text style={styles.ringPct}>
                      {Math.round(progress * 100)}% • {remH}h {remM}m left
                    </Text>
                  </View>
                </View>

                <View style={styles.geoPill}>
                  <Ionicons name="checkmark-circle" size={16} color="#16A34A" />
                  <Text style={styles.geoText}>150m Geofence Verified</Text>
                </View>
              </Animated.View>

              {/* Punch actions */}
              <Animated.View style={reveal(0.25)}>
                {loadingPunch && (
                  <View style={styles.recording}>
                    <ActivityIndicator size="small" color={BLUE} />
                    <Text style={styles.recordingTxt}>Recording your punch…</Text>
                  </View>
                )}

                {state === 'SHIFT_ENDED' || state === 'COMPLETED' ? (
                  <View style={{ gap: 10, marginTop: 14 }}>
                    <View style={styles.shiftEndedBanner}>
                      <Ionicons name="checkmark-done-circle" size={18} color="#059669" />
                      <Text style={styles.shiftEndedTxt}>
                        Shift Ended at <Text style={{ fontWeight: '800', color: '#0F172A' }}>{today?.data?.lastOut || '--'}</Text> • Status:{' '}
                        <Text style={{ fontWeight: '800', color: '#0F172A' }}>{today?.data?.status || 'Completed'}</Text>
                      </Text>
                    </View>
                    <PressableScale
                      disabled={loadingPunch}
                      onPress={() => handlePunch('RESUME_IN')}
                      style={[styles.reopenBtn, loadingPunch && { opacity: 0.6 }]}
                    >
                      <Ionicons name="refresh" size={16} color={BLUE} />
                      <Text style={styles.reopenBtnTxt}>Re-open Shift (Accidental Punch-Out?)</Text>
                    </PressableScale>
                  </View>
                ) : (
                <View style={styles.btnGrid}>
                  <View style={styles.btnCol}>
                    <PressableScale disabled={loadingPunch} onPress={() => handlePunch(primaryAction)}>
                      <LinearGradient
                        colors={['#3B82F6', '#1E3A8A']}
                        start={{ x: 0, y: 0 }}
                        end={{ x: 1, y: 1 }}
                        style={[styles.actionBtn, SHADOWS.blueGlow, loadingPunch && { opacity: 0.6 }]}
                      >
                        <Ionicons name="finger-print" size={19} color="#FFFFFF" />
                        <Text style={styles.actionPrimaryTxt}>{primaryLabel}</Text>
                        <LinearGradient
                          pointerEvents="none"
                          colors={['rgba(255,255,255,0.25)', 'rgba(255,255,255,0)']}
                          start={{ x: 0, y: 0 }}
                          end={{ x: 0.8, y: 0.8 }}
                          style={StyleSheet.absoluteFill}
                        />
                      </LinearGradient>
                    </PressableScale>
                  </View>

                  <View style={styles.btnCol}>
                    <PressableScale
                      disabled={loadingPunch || state !== 'WORKING'}
                      onPress={() => handlePunch('LUNCH_OUT')}
                      style={[styles.actionBtn, styles.actionOutline, SHADOWS.soft, (loadingPunch || state !== 'WORKING') && { opacity: 0.55 }]}
                    >
                      <View style={[styles.miniIcon, { backgroundColor: '#DBEAFE' }]}>
                        <Ionicons name="cafe" size={14} color={BLUE} />
                      </View>
                      <Text style={styles.actionOutlineTxt}>Lunch</Text>
                    </PressableScale>
                  </View>

                  <View style={styles.btnCol}>
                    <PressableScale
                      disabled={loadingPunch || state !== 'WORKING'}
                      onPress={() => handlePunch('QUICK_OUT')}
                      style={[styles.actionBtn, styles.actionOutline, SHADOWS.soft, (loadingPunch || state !== 'WORKING') && { opacity: 0.55 }]}
                    >
                      <View style={[styles.miniIcon, { backgroundColor: '#FEF3C7' }]}>
                        <Ionicons name="pause" size={14} color={COLORS.amber} />
                      </View>
                      <Text style={styles.actionOutlineTxt}>Quick Break</Text>
                    </PressableScale>
                  </View>

                  <View style={styles.btnCol}>
                    <PressableScale
                      disabled={loadingPunch || state !== 'WORKING'}
                      onPress={() => handlePunch('WORK_OUT')}
                      style={[styles.actionBtn, styles.actionDanger, SHADOWS.soft, (loadingPunch || state !== 'WORKING') && { opacity: 0.55 }]}
                    >
                      <View style={[styles.miniIcon, { backgroundColor: '#FFE4E6' }]}>
                        <Ionicons name="log-out" size={14} color={COLORS.rose} />
                      </View>
                      <Text style={[styles.actionOutlineTxt, { color: COLORS.rose }]}>End Shift</Text>
                    </PressableScale>
                  </View>
                </View>
                )}
              </Animated.View>
            </>
          )}

          {/* ---------------- KPI strip ---------------- */}
          <Animated.View style={[styles.kpiRow, isSuperAdmin && { marginTop: -26 }, reveal(0.3)]}>
            <View style={[styles.kpiCard, SHADOWS.soft]}>
              <View style={styles.kpiTop}>
                <LinearGradient colors={['#34D399', '#059669']} style={styles.kpiIcon}>
                  <Ionicons name="checkmark-done" size={13} color="#FFFFFF" />
                </LinearGradient>
                <CountUp value={onTimeCount} style={[styles.kpiNum, { color: '#059669' }]} />
              </View>
              <Text style={styles.kpiLbl}>On Time</Text>
            </View>

            <View style={[styles.kpiCard, SHADOWS.soft]}>
              <View style={styles.kpiTop}>
                <LinearGradient colors={['#FBBF24', '#D97706']} style={styles.kpiIcon}>
                  <Ionicons name="alarm" size={13} color="#FFFFFF" />
                </LinearGradient>
                <CountUp value={lateCount} style={[styles.kpiNum, { color: '#D97706' }]} />
              </View>
              <Text style={styles.kpiLbl}>Late Mark</Text>
            </View>

            <Pressable
              onPress={() => navigation?.navigate?.('Regularization')}
              style={{ flex: 1 }}
            >
              <View style={[styles.kpiCard, SHADOWS.soft]}>
                <View style={styles.kpiTop}>
                  <LinearGradient colors={['#3B82F6', '#1D4ED8']} style={styles.kpiIcon}>
                    <Ionicons name="create" size={13} color="#FFFFFF" />
                  </LinearGradient>
                  <CountUp value={pendingReg} style={[styles.kpiNum, { color: BLUE }]} />
                </View>
                <Text style={styles.kpiLbl}>Reg Queue</Text>
              </View>
            </Pressable>
          </Animated.View>

          {/* ---------------- Toolbar: search + date + filter ---------------- */}
          <Animated.View style={reveal(0.4)}>
            {isAdmin && (
              <View style={[styles.searchWrap, searchFocused && styles.searchWrapFocused]}>
                <Ionicons name="search" size={17} color={searchFocused ? BLUE : COLORS.textMuted} />
                <TextInput
                  style={styles.searchInput}
                  placeholder="Search employee name or code..."
                  placeholderTextColor="#94A3B8"
                  value={search}
                  onChangeText={setSearch}
                  onFocus={() => setSearchFocused(true)}
                  onBlur={() => setSearchFocused(false)}
                />
                {search ? (
                  <Pressable onPress={() => setSearch('')} hitSlop={8}>
                    <Ionicons name="close-circle" size={17} color="#94A3B8" />
                  </Pressable>
                ) : null}
              </View>
            )}

            <View style={styles.toolRow}>
              <Pressable onPress={() => setDateModalOpen(true)} style={{ flex: 1 }}>
                <View style={[styles.dateBtn, SHADOWS.soft, dateActive && styles.dateBtnActive]}>
                  <View style={[styles.dateIcon, dateActive && { backgroundColor: BLUE }]}>
                    <Ionicons name="calendar" size={14} color={dateActive ? '#FFFFFF' : BLUE} />
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.dateLbl}>Date range</Text>
                    <Text style={styles.dateVal} numberOfLines={1}>
                      {bounds.label}
                    </Text>
                  </View>
                  {dateActive ? (
                    <Pressable onPress={() => setDatePreset('ALL')} hitSlop={8}>
                      <Ionicons name="close-circle" size={18} color="#94A3B8" />
                    </Pressable>
                  ) : (
                    <Ionicons name="chevron-down" size={16} color="#94A3B8" />
                  )}
                </View>
              </Pressable>

              <PressableScale onPress={() => setFilterModalOpen(true)} to={0.92}>
                {activeFilterCount > 0 ? (
                  <LinearGradient colors={['#3B82F6', '#1D4ED8']} style={[styles.filterBtn, SHADOWS.blueGlow]}>
                    <Ionicons name="options-outline" size={20} color="#FFFFFF" />
                    <View style={styles.filterBadge}>
                      <Text style={styles.filterBadgeTxt}>{activeFilterCount}</Text>
                    </View>
                  </LinearGradient>
                ) : (
                  <View style={[styles.filterBtn, styles.filterBtnIdle, SHADOWS.soft]}>
                    <Ionicons name="options-outline" size={20} color="#0F172A" />
                  </View>
                )}
              </PressableScale>
            </View>

            {/* active filter chips */}
            {(activeFilterCount > 0 || dateActive) && (
              <View style={styles.activeRow}>
                {statusFilter !== 'All' && (
                  <Pressable onPress={() => setStatusFilter('All')} style={styles.activeChip}>
                    <Text style={styles.activeChipTxt}>{statusFilter}</Text>
                    <Ionicons name="close" size={12} color={BLUE} />
                  </Pressable>
                )}
                {deviceFilter !== 'All' && (
                  <Pressable onPress={() => setDeviceFilter('All')} style={styles.activeChip}>
                    <Text style={styles.activeChipTxt}>{deviceFilter}</Text>
                    <Ionicons name="close" size={12} color={BLUE} />
                  </Pressable>
                )}
                <Pressable onPress={clearAllFilters} hitSlop={6}>
                  <Text style={styles.clearAll}>Clear all</Text>
                </Pressable>
              </View>
            )}
          </Animated.View>

          {/* ---------------- Logs ---------------- */}
          <View style={styles.logsSection}>
            <View style={styles.secRow}>
              <Text style={styles.secTitle}>Attendance Logs</Text>
              <View style={styles.countBadge}>
                <Text style={styles.countTxt}>{filteredLogs.length}</Text>
              </View>
            </View>

            {loading ? (
              <SkeletonList count={5} />
            ) : visibleLogs.length === 0 ? (
              <View style={styles.empty}>
                <View style={styles.emptyIcon}>
                  <Ionicons name="calendar-outline" size={32} color={BLUE} />
                </View>
                <Text style={styles.emptyTitle}>No attendance records</Text>
                <Text style={styles.emptySub}>
                  {activeFilterCount > 0 || dateActive || search
                    ? 'Try changing the date range or clearing your filters.'
                    : 'Your punches will appear here.'}
                </Text>
                {(activeFilterCount > 0 || dateActive || search) && (
                  <Pressable onPress={clearAllFilters} style={styles.emptyBtn}>
                    <Text style={styles.emptyBtnTxt}>Clear filters</Text>
                  </Pressable>
                )}
              </View>
            ) : (
              <View style={{ gap: 10 }}>
                {visibleLogs.map((l, idx) => (
                  <LogRow
                    key={l._id || `${l.employeeCode || 'emp'}-${l.date || 'd'}-${idx}`}
                    item={l}
                    index={idx}
                    fallbackName={user?.name || 'Employee'}
                  />
                ))}
                {filteredLogs.length > visibleLogs.length && (
                  <Text style={styles.moreTxt}>
                    Showing latest {visibleLogs.length} of {filteredLogs.length} — narrow the date range to see others
                  </Text>
                )}
              </View>
            )}
          </View>
        </View>
      </ScrollView>

      <SciFiBiometricModal
        visible={bioModal.visible}
        mode={bioModal.mode}
        allowFace={true}
        allowFingerprint={false}
        onClose={() => setBioModal({ visible: false, mode: 'verify' })}
        onSuccess={async ({ faceSnapshotBase64 }) => {
          if (bioModal.mode === 'enroll') {
            const targetId = (user as any)?._id || user?.id;
            if (!targetId) throw new Error('User ID not found.');
            await apiRequest(`/employees/${targetId}/enroll-face`, {
              method: 'POST',
              body: { faceImageUrl: faceSnapshotBase64 },
            });
            setHasEnrolledFace(true);
            const pending = bioModal.pendingAction;
            if (pending) {
              await handlePunch(pending.action, pending.forceEarlyExit, { faceSnapshotBase64 }, true);
              setBioModal({ visible: false, mode: 'verify' });
            } else {
              setBioModal({ visible: false, mode: 'verify' });
              setAlertModal({
                visible: true,
                variant: 'success',
                title: 'Face ID Locked',
                message: 'Your biometric reference photo has been enrolled!',
                confirmText: 'Awesome',
                confirmTone: 'success',
              });
            }
          } else if (bioModal.pendingAction) {
            const { action, forceEarlyExit } = bioModal.pendingAction;
            await handlePunch(action, forceEarlyExit, { faceSnapshotBase64 }, true);
            setBioModal({ visible: false, mode: 'verify' });
          }
        }}
      />
      <PrettyAlertModal
        {...alertModal}
        onClose={() => setAlertModal((prev) => ({ ...prev, visible: false }))}
      />
    </SafeAreaView>
  );
};

/* ------------------------------------------------------------------ */
/*  Styles                                                             */
/* ------------------------------------------------------------------ */

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: '#050F2E' },
  scroll: { paddingBottom: 36 },

  // header
  header: {
    paddingTop: 10,
    paddingHorizontal: 16,
    borderBottomLeftRadius: 34,
    borderBottomRightRadius: 34,
    overflow: 'hidden',
  },
  orbTop: {
    position: 'absolute',
    top: -50,
    right: -40,
    width: 190,
    height: 190,
    borderRadius: 95,
    backgroundColor: 'rgba(96,165,250,0.18)',
  },
  ringDeco: {
    position: 'absolute',
    top: -10,
    right: 20,
    width: 160,
    height: 160,
    borderRadius: 80,
    borderWidth: 1,
    borderColor: 'rgba(191,219,254,0.16)',
  },
  headerRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  glassBtn: {
    width: 42,
    height: 42,
    borderRadius: 14,
    backgroundColor: 'rgba(255,255,255,0.14)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.26)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  title: { fontSize: 18, fontWeight: '800', color: '#FFFFFF', letterSpacing: -0.3 },
  subTitle: { fontSize: 11, color: '#BFDBFE', fontWeight: '600', marginTop: 1 },

  body: { paddingHorizontal: 16 },

  // ring card
  ringCard: {
    marginTop: -50,
    backgroundColor: '#FFFFFF',
    borderRadius: 28,
    paddingVertical: 18,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#E6ECF5',
  },
  statePill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 5,
    borderRadius: 999,
    marginBottom: 8,
  },
  stateDot: { width: 7, height: 7, borderRadius: 4 },
  stateTxt: { fontSize: 11.5, fontWeight: '800' },
  ringStage: { alignItems: 'center', justifyContent: 'center' },
  ringInner: {
    width: 156,
    height: 156,
    borderRadius: 78,
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: '#EDF1F7',
  },
  orbitDot: {
    position: 'absolute',
    top: -4,
    alignSelf: 'center',
    width: 9,
    height: 9,
    borderRadius: 5,
    backgroundColor: '#10B981',
  },
  ringSub: { fontSize: 11.5, color: COLORS.textMuted, fontWeight: '600' },
  ringTime: { fontSize: 27, fontWeight: '800', color: '#0F172A', marginTop: 2, letterSpacing: -0.6 },
  ringPct: { fontSize: 10.5, fontWeight: '700', color: BLUE, marginTop: 4 },
  geoPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: '#DCFCE7',
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: 999,
    marginTop: 6,
  },
  geoText: { fontSize: 11.5, fontWeight: '700', color: '#15803D' },

  // actions
  recording: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    marginTop: 14,
  },
  recordingTxt: { fontSize: 12, fontWeight: '700', color: BLUE },
  btnGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10, marginTop: 14 },
  btnCol: { width: '48.4%' },
  actionBtn: {
    height: 50,
    borderRadius: 16,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    overflow: 'hidden',
  },
  actionPrimaryTxt: { color: '#FFFFFF', fontSize: 14, fontWeight: '800' },
  actionOutline: { backgroundColor: '#FFFFFF', borderWidth: 1, borderColor: '#E6ECF5' },
  actionDanger: { backgroundColor: '#FEF2F2', borderWidth: 1, borderColor: '#FECACA' },
  actionOutlineTxt: { fontSize: 13.5, fontWeight: '800', color: '#0F172A' },
  miniIcon: { width: 26, height: 26, borderRadius: 9, alignItems: 'center', justifyContent: 'center' },
  shiftEndedBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: '#ECFDF5',
    borderWidth: 1,
    borderColor: '#A7F3D0',
    borderRadius: 14,
    paddingHorizontal: 14,
    paddingVertical: 11,
  },
  shiftEndedTxt: { flex: 1, fontSize: 12.5, color: '#334155', fontWeight: '600' },
  reopenBtn: {
    height: 46,
    borderRadius: 14,
    borderWidth: 1.5,
    borderColor: BLUE,
    backgroundColor: '#EFF6FF',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  reopenBtnTxt: { fontSize: 13.5, fontWeight: '800', color: BLUE },

  // KPI
  kpiRow: { flexDirection: 'row', gap: 8, marginTop: 16 },
  kpiCard: {
    flex: 1,
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    paddingVertical: 9,
    paddingHorizontal: 10,
    borderWidth: 1,
    borderColor: '#EDF1F7',
  },
  kpiTop: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 4 },
  kpiIcon: { width: 24, height: 24, borderRadius: 8, alignItems: 'center', justifyContent: 'center' },
  kpiNum: { fontSize: 20, fontWeight: '800', letterSpacing: -0.5 },
  kpiLbl: { fontSize: 10.5, fontWeight: '700', color: COLORS.textMuted },

  // toolbar
  searchWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 14,
    height: 48,
    borderRadius: 15,
    backgroundColor: '#FFFFFF',
    borderWidth: 1.5,
    borderColor: '#E2E8F0',
    marginTop: 16,
  },
  searchWrapFocused: {
    borderColor: BLUE,
    shadowColor: BLUE,
    shadowOffset: { width: 0, height: 5 },
    shadowOpacity: 0.18,
    shadowRadius: 10,
    elevation: 3,
  },
  searchInput: { flex: 1, fontSize: 13.5, color: COLORS.text, fontWeight: '500' },
  toolRow: { flexDirection: 'row', alignItems: 'center', gap: 10, marginTop: 12 },
  dateBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    height: 50,
    paddingHorizontal: 12,
    borderRadius: 15,
    backgroundColor: '#FFFFFF',
    borderWidth: 1.5,
    borderColor: '#E6ECF5',
  },
  dateBtnActive: { borderColor: '#BFDBFE', backgroundColor: '#F5F9FF' },
  dateIcon: { width: 28, height: 28, borderRadius: 9, backgroundColor: '#DBEAFE', alignItems: 'center', justifyContent: 'center' },
  dateLbl: { fontSize: 9.5, fontWeight: '800', color: '#94A3B8', letterSpacing: 0.4 },
  dateVal: { fontSize: 12.5, fontWeight: '800', color: '#0F172A', marginTop: 1 },
  filterBtn: { width: 50, height: 50, borderRadius: 15, alignItems: 'center', justifyContent: 'center' },
  filterBtnIdle: { backgroundColor: '#FFFFFF', borderWidth: 1.5, borderColor: '#E6ECF5' },
  filterBadge: {
    position: 'absolute',
    top: -5,
    right: -5,
    width: 18,
    height: 18,
    borderRadius: 9,
    backgroundColor: '#0F2557',
    borderWidth: 1.5,
    borderColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
  },
  filterBadgeTxt: { fontSize: 9.5, fontWeight: '800', color: '#FFFFFF' },
  activeRow: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: 8, marginTop: 12 },
  activeChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: '#EFF6FF',
    borderWidth: 1,
    borderColor: '#BFDBFE',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 999,
  },
  activeChipTxt: { fontSize: 11, fontWeight: '700', color: BLUE },
  clearAll: { fontSize: 11.5, fontWeight: '800', color: '#E11D48' },

  // logs
  logsSection: { marginTop: 20 },
  secRow: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 12 },
  secTitle: { fontSize: 15, fontWeight: '800', color: '#0F172A', letterSpacing: -0.2 },
  countBadge: { paddingHorizontal: 9, paddingVertical: 3, borderRadius: 999, backgroundColor: '#E0E9FF' },
  countTxt: { fontSize: 11, fontWeight: '800', color: BLUE },
  logCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 18,
    padding: 13,
    paddingLeft: 17,
    borderWidth: 1,
    borderColor: '#EDF1F7',
    overflow: 'hidden',
  },
  logBar: { position: 'absolute', left: 0, top: 0, bottom: 0, width: 4 },
  logTop: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  devIcon: {
    width: 38,
    height: 38,
    borderRadius: 13,
    backgroundColor: '#EAF1FF',
    alignItems: 'center',
    justifyContent: 'center',
  },
  logName: { fontSize: 14, fontWeight: '800', color: '#0F172A', letterSpacing: -0.2 },
  logMeta: { fontSize: 11.5, color: COLORS.textMuted, marginTop: 2, fontWeight: '500' },
  chipRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 6, marginTop: 11 },
  timeChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: '#F1F5F9',
    paddingHorizontal: 9,
    paddingVertical: 4,
    borderRadius: 999,
  },
  timeTxt: { fontSize: 10.5, fontWeight: '700', color: '#334155' },
  deviceMeta: { fontSize: 10.5, color: BLUE, fontWeight: '700', marginTop: 9 },
  moreTxt: { fontSize: 11, color: COLORS.textMuted, fontWeight: '600', textAlign: 'center', marginTop: 4 },

  // empty
  empty: { alignItems: 'center', paddingTop: 30, paddingBottom: 10, paddingHorizontal: 30 },
  emptyIcon: {
    width: 72,
    height: 72,
    borderRadius: 36,
    backgroundColor: '#E8F0FF',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 12,
  },
  emptyTitle: { fontSize: 15.5, fontWeight: '800', color: '#0F172A' },
  emptySub: { fontSize: 12.5, color: COLORS.textMuted, textAlign: 'center', marginTop: 6, lineHeight: 18 },
  emptyBtn: {
    marginTop: 14,
    paddingHorizontal: 16,
    paddingVertical: 9,
    borderRadius: 999,
    backgroundColor: '#EFF6FF',
    borderWidth: 1,
    borderColor: '#DBEAFE',
  },
  emptyBtnTxt: { fontSize: 12, fontWeight: '700', color: BLUE },

  // filter sheet
  backdrop: { flex: 1, backgroundColor: 'rgba(5,15,46,0.5)', justifyContent: 'flex-end' },
  sheet: {
    backgroundColor: '#FFFFFF',
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    paddingHorizontal: 18,
    paddingTop: 10,
    paddingBottom: 28,
  },
  handle: { width: 42, height: 4, borderRadius: 2, backgroundColor: '#CBD5E1', alignSelf: 'center', marginBottom: 14 },
  sheetHead: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 },
  sheetTitle: { fontSize: 18, fontWeight: '800', color: '#0F172A', letterSpacing: -0.3 },
  sheetSub: { fontSize: 11.5, color: COLORS.textMuted, fontWeight: '500', marginTop: 2 },
  resetBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 999,
    backgroundColor: '#EFF6FF',
  },
  resetTxt: { fontSize: 12, fontWeight: '700', color: BLUE },
  filterLabel: { fontSize: 12, fontWeight: '800', color: '#334155', marginTop: 16, marginBottom: 10 },
  wrapGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  optChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 14,
    paddingVertical: 9,
    borderRadius: 13,
    backgroundColor: '#F1F5F9',
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  optChipActive: { borderColor: 'transparent' },
  chipDot: { width: 7, height: 7, borderRadius: 4 },
  optTxt: { fontSize: 12.5, fontWeight: '700', color: '#475569' },
  optTxtActive: { color: '#FFFFFF' },
});