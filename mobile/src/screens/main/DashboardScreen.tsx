import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  Animated,
  AppState,
  Easing,
  Platform,
  Pressable,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '../../context/AuthContext';
import { apiRequest } from '../../api/client';
import { COLORS, SHADOWS } from '../../theme/theme';
import { SideDrawerModal } from '../../components/SideDrawerModal';
import { BranchSelectorModal } from '../../components/BranchSelectorModal';
import { NotificationModal } from '../../components/NotificationModal';
import { SciFiBiometricModal } from '../../components/SciFiBiometricModal';
import { PrettyAlertModal, PrettyAlertState } from '../../components/PrettyAlertModal';
import { Icon3D, MobileIcon3DName } from '../../components/UI3D';

const USE_NATIVE = Platform.OS !== 'web';
const BLUE = '#2563EB';
const SHIFT_TARGET_SEC = 8 * 3600; // progress bar target: 8h shift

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

/* ------------------------------------------------------------------ */
/*  Small building blocks                                              */
/* ------------------------------------------------------------------ */

/** Pressable that squishes slightly on touch. */
const PressableScale: React.FC<{
  onPress: () => void;
  style?: any;
  children: React.ReactNode;
}> = ({ onPress, style, children }) => {
  const s = useRef(new Animated.Value(1)).current;
  return (
    <Pressable
      onPress={onPress}
      onPressIn={() => Animated.spring(s, { toValue: 0.95, useNativeDriver: USE_NATIVE }).start()}
      onPressOut={() => Animated.spring(s, { toValue: 1, friction: 4, useNativeDriver: USE_NATIVE }).start()}
    >
      <Animated.View style={[style, { transform: [{ scale: s }] }]}>{children}</Animated.View>
    </Pressable>
  );
};

/** Number that counts up whenever its value changes. */
const CountUp: React.FC<{ value: number; style?: any }> = ({ value, style }) => {
  const a = useRef(new Animated.Value(0)).current;
  const [n, setN] = useState(0);

  useEffect(() => {
    const id = a.addListener(({ value: v }) => setN(Math.round(v)));
    Animated.timing(a, {
      toValue: value,
      duration: 900,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: false,
    }).start();
    return () => a.removeListener(id);
  }, [value, a]);

  return <Text style={style}>{n}</Text>;
};

/** Expanding ring behind the punch-in pin. */
const PulseRing: React.FC<{ delay: number }> = ({ delay }) => {
  const p = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    const loop = Animated.loop(
      Animated.timing(p, { toValue: 1, duration: 2200, easing: Easing.out(Easing.quad), useNativeDriver: USE_NATIVE })
    );
    const t = setTimeout(() => loop.start(), delay);
    return () => {
      clearTimeout(t);
      loop.stop();
    };
  }, [p, delay]);

  return (
    <Animated.View
      pointerEvents="none"
      style={{
        position: 'absolute',
        width: 56,
        height: 56,
        borderRadius: 28,
        borderWidth: 1.5,
        borderColor: 'rgba(255,255,255,0.7)',
        opacity: p.interpolate({ inputRange: [0, 1], outputRange: [0.7, 0] }),
        transform: [{ scale: p.interpolate({ inputRange: [0, 1], outputRange: [0.8, 1.9] }) }],
      }}
    />
  );
};

/* ------------------------------------------------------------------ */
/*  Screen                                                             */
/* ------------------------------------------------------------------ */

export const DashboardScreen: React.FC<{ navigation: any }> = ({ navigation }) => {
  const { user, selectedBranchId, setSelectedBranchId } = useAuth();
  const isSuperAdmin = user?.role === 'super_admin';
  const isAdmin = isSuperAdmin || user?.role === 'branch_admin';

  const [refreshing, setRefreshing] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [branchModalOpen, setBranchModalOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [notifCount, setNotifCount] = useState(0);
  const [hasEnrolledFace, setHasEnrolledFace] = useState(true);
  const [faceEnrollOpen, setFaceEnrollOpen] = useState(false);
  const [spotlightHoliday, setSpotlightHoliday] = useState<{ item: any; isToday: boolean } | null>(null);
  const [alertModal, setAlertModal] = useState<PrettyAlertState>({ visible: false, title: '', message: '' });
  const [branches, setBranches] = useState<any[]>([]);
  const [todayStatus, setTodayStatus] = useState<any>(null);
  const [liveSeconds, setLiveSeconds] = useState(0);
  const [deptStats, setDeptStats] = useState<{ name: string; count: number; pct: number }[]>([]);
  const [pendingLeavesList, setPendingLeavesList] = useState<any[]>([]);
  const [kpis, setKpis] = useState({
    metric1: 0,
    metric2: 0,
    metric3: 0,
  });

  /* ---------- data (unchanged) ---------- */

  const loadDashboard = useCallback(async () => {
    try {
      const branchQuery =
        isSuperAdmin && selectedBranchId && selectedBranchId !== 'all'
          ? `?branchId=${selectedBranchId}`
          : '';

      const todayPromise = apiRequest('/attendance/today').catch(() => null);

      const bId = isSuperAdmin ? selectedBranchId : user?.branchId || 'all';
      const holQuery = bId && bId !== 'all' ? `?branchId=${bId}&onlyConfirmed=true` : '?onlyConfirmed=true';
      apiRequest(`/holidays${holQuery}`)
        .then((hRes) => {
          const list = Array.isArray(hRes?.data) ? hRes.data : [];
          const todayIso = new Date().toLocaleDateString('en-CA', { timeZone: 'Asia/Kolkata' });
          const todayHol = list.find((h: any) => String(h.isoDate || '').slice(0, 10) === todayIso);
          const nextHol = todayHol || list.find((h: any) => String(h.isoDate || '').slice(0, 10) >= todayIso);
          setSpotlightHoliday(nextHol ? { item: nextHol, isToday: Boolean(todayHol) } : null);
        })
        .catch(() => {});

      if (isAdmin) {
        const [todayRes, empRes, attRes, leaveRes, branchRes] = await Promise.all([
          todayPromise,
          apiRequest(`/employees${branchQuery}`).catch(() => ({ data: [] })),
          apiRequest(`/attendance${branchQuery}`).catch(() => ({ data: [] })),
          apiRequest(`/leaves${branchQuery}`).catch(() => ({ data: [] })),
          isSuperAdmin ? apiRequest('/branches').catch(() => ({ data: [] })) : Promise.resolve({ data: [] }),
        ]);

        setTodayStatus(todayRes);
        setLiveSeconds(resolveElapsedSeconds(todayRes));
        if (isSuperAdmin) {
          setBranches(Array.isArray(branchRes?.data) ? branchRes.data : []);
        }

        const employees = Array.isArray(empRes?.data) ? empRes.data : [];
        const todayIso = new Date().toLocaleDateString('en-CA', { timeZone: 'Asia/Kolkata' });
        const attRows = (Array.isArray(attRes?.data) ? attRes.data : []).filter((r: any) =>
          String(r.date || '').startsWith(todayIso)
        );
        const presentCount = attRows.filter((r: any) =>
          ['Present', 'On Time', 'Late', 'Late Mark', 'Half Day', 'Regularized', 'Holiday Work'].includes(r.status)
        ).length;
        const pendingAll = (Array.isArray(leaveRes?.data) ? leaveRes.data : []).filter(
          (l: any) => l.status === 'Pending'
        );
        const pendingLeaves = pendingAll.length;
        setPendingLeavesList(pendingAll.slice(0, 3));

        const deptCounts: Record<string, number> = {};
        employees.forEach((e: any) => {
          const d = e.department || 'General';
          deptCounts[d] = (deptCounts[d] || 0) + 1;
        });
        const totalEmp = Math.max(1, employees.length);
        setDeptStats(
          Object.entries(deptCounts)
            .sort((a, b) => b[1] - a[1])
            .slice(0, 5)
            .map(([name, count]) => ({ name, count, pct: Math.round((count / totalEmp) * 100) }))
        );

        setKpis({
          metric1: employees.length,
          metric2: presentCount,
          metric3: pendingLeaves,
        });
      } else {
        const [todayRes, balRes, taskRes, meRes] = await Promise.all([
          todayPromise,
          apiRequest('/leaves/balance').catch(() => null),
          apiRequest('/tasks').catch(() => ({ data: [] })),
          apiRequest('/auth/me').catch(() => null),
        ]);
        const desc = meRes?.data?.faceDescriptor;
        setHasEnrolledFace(Array.isArray(desc) && desc.length >= 64);
        setTodayStatus(todayRes);
        setLiveSeconds(resolveElapsedSeconds(todayRes));
        const bal = balRes?.data || {};
        const leaveTotal = Number(bal.earnedPL || 0) + Number(bal.casualCL || 0);
        const pendingTasks = (Array.isArray(taskRes?.data) ? taskRes.data : []).filter(
          (t: any) => t.status !== 'Completed'
        ).length;
        const hours = Math.floor(Number(todayRes?.data?.secondsElapsed || 0) / 3600);

        setKpis({
          metric1: hours,
          metric2: leaveTotal,
          metric3: pendingTasks,
        });
      }
    } finally {
      setRefreshing(false);
    }
  }, [isAdmin, isSuperAdmin, selectedBranchId]);

  useEffect(() => {
    const unsub = navigation.addListener('focus', loadDashboard);
    loadDashboard();
    const sub = AppState.addEventListener('change', (nextState) => {
      if (nextState === 'active') loadDashboard();
    });
    const poll = setInterval(loadDashboard, 15000);
    return () => {
      unsub();
      sub.remove();
      clearInterval(poll);
    };
  }, [navigation, loadDashboard]);

  const shiftState = todayStatus?.currentState || todayStatus?.data?.currentState || 'NOT_STARTED';

  useEffect(() => {
    if (shiftState !== 'WORKING') return;
    const t = setInterval(() => setLiveSeconds((p) => p + 1), 1000);
    return () => clearInterval(t);
  }, [shiftState]);

  /* ---------- derived ---------- */

  const now = new Date();
  const greeting = (() => {
    const h = now.getHours();
    if (h < 12) return 'Good Morning';
    if (h < 17) return 'Good Afternoon';
    return 'Good Evening';
  })();
  const dateLabel = now.toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'short' });

  const modules: {
    label: string;
    icon: keyof typeof Ionicons.glyphMap;
    icon3d: MobileIcon3DName;
    colors: [string, string];
    tint: string;
    screen: string;
    show: boolean;
  }[] = [
    { label: 'Employees', icon: 'people', icon3d: 'team', colors: ['#38BDF8', '#0284C7'], tint: '#E0F2FE', screen: 'Employees', show: isAdmin },
    { label: 'Attendance', icon: 'location', icon3d: 'location', colors: ['#4ADE80', '#16A34A'], tint: '#DCFCE7', screen: 'AttendanceTab', show: true },
    { label: 'Regularize', icon: 'checkmark-circle', icon3d: 'check', colors: ['#818CF8', '#4F46E5'], tint: '#E0E7FF', screen: 'Regularization', show: true },
    { label: 'Leaves', icon: 'calendar', icon3d: 'calendar', colors: ['#FB7185', '#E11D48'], tint: '#FFE4E6', screen: 'LeavesTab', show: true },
    { label: 'Loans & EMI', icon: 'wallet', icon3d: 'wallet', colors: ['#A78BFA', '#7C3AED'], tint: '#EDE9FE', screen: 'Loans', show: true },
    { label: isAdmin ? 'Payroll' : 'Payslips', icon: 'cash', icon3d: isAdmin ? 'money' : 'receipt', colors: ['#FBBF24', '#D97706'], tint: '#FEF3C7', screen: 'Payroll', show: true },
    { label: 'Tasks', icon: 'checkbox', icon3d: 'tasks', colors: ['#60A5FA', '#2563EB'], tint: '#DBEAFE', screen: 'Tasks', show: true },
    { label: 'Branches', icon: 'business', icon3d: 'building', colors: ['#2DD4BF', '#0D9488'], tint: '#CCFBF1', screen: 'Branches', show: isSuperAdmin },
    { label: 'Holidays', icon: 'sunny', icon3d: 'sun', colors: ['#FACC15', '#CA8A04'], tint: '#FEF9C3', screen: 'Holidays', show: true },
  ];
  const visibleModules = modules.filter((m) => m.show);

  const kpiCards: {
    value: number;
    label: string;
    icon: keyof typeof Ionicons.glyphMap;
    icon3d: MobileIcon3DName;
    colors: [string, string];
    tint: string;
  }[] = isAdmin
    ? [
        { value: kpis.metric1, label: 'Total Staff', icon: 'people', icon3d: 'team', colors: ['#3B82F6', '#1D4ED8'], tint: '#EFF6FF' },
        { value: kpis.metric2, label: 'Present', icon: 'checkmark-done', icon3d: 'check', colors: ['#34D399', '#059669'], tint: '#ECFDF5' },
        { value: kpis.metric3, label: 'Pending Req', icon: 'hourglass', icon3d: 'hourglass', colors: ['#FBBF24', '#D97706'], tint: '#FFFBEB' },
      ]
    : [
        { value: kpis.metric1, label: 'Hrs Today', icon: 'time', icon3d: 'clock', colors: ['#3B82F6', '#1D4ED8'], tint: '#EFF6FF' },
        { value: kpis.metric2, label: 'PL+CL Bal', icon: 'calendar', icon3d: 'calendar', colors: ['#34D399', '#059669'], tint: '#ECFDF5' },
        { value: kpis.metric3, label: 'Open Tasks', icon: 'checkbox', icon3d: 'tasks', colors: ['#FBBF24', '#D97706'], tint: '#FFFBEB' },
      ];

  const elapsedSec = liveSeconds;
  const elapsedLabel = `${String(Math.floor(elapsedSec / 3600)).padStart(2, '0')}h ${String(
    Math.floor((elapsedSec % 3600) / 60)
  ).padStart(2, '0')}m ${String(elapsedSec % 60).padStart(2, '0')}s`;
  const shiftProgress = Math.min(elapsedSec / SHIFT_TARGET_SEC, 1);
  const showProgress = shiftState !== 'NOT_STARTED';

  /* ---------- animation ---------- */

  const enter = useRef(new Animated.Value(0)).current;
  const float = useRef(new Animated.Value(0)).current;
  const tilt = useRef(new Animated.Value(-1)).current;
  const blink = useRef(new Animated.Value(0)).current;
  const shimmer = useRef(new Animated.Value(0)).current;
  const progressAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.timing(enter, {
      toValue: 1,
      duration: 1400,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: USE_NATIVE,
    }).start();

    const floatLoop = Animated.loop(
      Animated.sequence([
        Animated.timing(float, { toValue: 1, duration: 2800, easing: Easing.inOut(Easing.sin), useNativeDriver: USE_NATIVE }),
        Animated.timing(float, { toValue: 0, duration: 2800, easing: Easing.inOut(Easing.sin), useNativeDriver: USE_NATIVE }),
      ])
    );
    const tiltLoop = Animated.loop(
      Animated.sequence([
        Animated.timing(tilt, { toValue: 1, duration: 3400, easing: Easing.inOut(Easing.sin), useNativeDriver: USE_NATIVE }),
        Animated.timing(tilt, { toValue: -1, duration: 3400, easing: Easing.inOut(Easing.sin), useNativeDriver: USE_NATIVE }),
      ])
    );
    const blinkLoop = Animated.loop(
      Animated.sequence([
        Animated.timing(blink, { toValue: 1, duration: 800, useNativeDriver: USE_NATIVE }),
        Animated.timing(blink, { toValue: 0, duration: 800, useNativeDriver: USE_NATIVE }),
      ])
    );
    const shimmerLoop = Animated.loop(
      Animated.sequence([
        Animated.timing(shimmer, { toValue: 1, duration: 1400, easing: Easing.inOut(Easing.quad), useNativeDriver: USE_NATIVE }),
        Animated.delay(2600),
        Animated.timing(shimmer, { toValue: 0, duration: 0, useNativeDriver: USE_NATIVE }),
      ])
    );

    floatLoop.start();
    tiltLoop.start();
    blinkLoop.start();
    shimmerLoop.start();
    return () => {
      floatLoop.stop();
      tiltLoop.stop();
      blinkLoop.stop();
      shimmerLoop.stop();
    };
  }, [enter, float, tilt, blink, shimmer]);

  useEffect(() => {
    Animated.timing(progressAnim, {
      toValue: shiftProgress,
      duration: 800,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: false,
    }).start();
  }, [shiftProgress, progressAnim]);

  /** Staggered reveal, all driven by the single `enter` value. */
  const reveal = (start: number, dist = 22) => {
    const s = Math.min(start, 0.8);
    const e = Math.min(s + 0.3, 1);
    return {
      opacity: enter.interpolate({ inputRange: [s, e], outputRange: [0, 1], extrapolate: 'clamp' as const }),
      transform: [
        { translateY: enter.interpolate({ inputRange: [s, e], outputRange: [dist, 0], extrapolate: 'clamp' as const }) },
      ],
    };
  };

  const branchName =
    isSuperAdmin && selectedBranchId === 'all'
      ? 'All Branches'
      : branches.find((b) => b._id === selectedBranchId)?.name || user?.branchName || 'HQ';

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <SideDrawerModal
        visible={drawerOpen}
        onClose={() => setDrawerOpen(false)}
        navigation={navigation}
        activeRoute="HomeTab"
      />
      <BranchSelectorModal
        visible={branchModalOpen}
        onClose={() => setBranchModalOpen(false)}
        branches={branches}
        selectedBranchId={selectedBranchId}
        onSelect={setSelectedBranchId}
      />
      <NotificationModal
        visible={notifOpen}
        onClose={() => setNotifOpen(false)}
        navigation={navigation}
        onActionDone={loadDashboard}
        onCountChange={setNotifCount}
      />

      <SciFiBiometricModal
        visible={faceEnrollOpen}
        mode="enroll"
        allowFace={true}
        allowFingerprint={false}
        title="Enroll Employee Face ID"
        subtitle="Look straight into the camera to register your Face ID"
        onClose={() => setFaceEnrollOpen(false)}
        onSuccess={async ({ faceSnapshotBase64 }) => {
          const targetId = (user as any)?._id || user?.id;
          if (!targetId) throw new Error('User ID not found.');
          await apiRequest(`/employees/${targetId}/enroll-face`, {
            method: 'POST',
            body: { faceImageUrl: faceSnapshotBase64 },
          });
          setHasEnrolledFace(true);
          setFaceEnrollOpen(false);
          setAlertModal({
            visible: true,
            variant: 'success',
            title: 'Face ID Active',
            message: 'Your Face ID has been enrolled! You can now punch in seamlessly.',
            confirmTone: 'success',
          });
        }}
      />

      <PrettyAlertModal
        {...alertModal}
        onClose={() => setAlertModal((prev) => ({ ...prev, visible: false }))}
      />

      {/* ---------------- Fixed Top Header (Clean bg behind curves — zero black corners!) ---------------- */}
      <View style={{ backgroundColor: '#D6E2F7', zIndex: 10 }}>
      <LinearGradient
        colors={['#050F2E', '#0F2557', '#1D4ED8']}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={styles.headerBanner}
      >
        <Animated.View
          pointerEvents="none"
          style={[
            styles.orbTop,
            { transform: [{ translateY: float.interpolate({ inputRange: [0, 1], outputRange: [0, 14] }) }] },
          ]}
        />
        <Animated.View
          pointerEvents="none"
          style={[
            styles.orbBottom,
            { transform: [{ translateY: float.interpolate({ inputRange: [0, 1], outputRange: [8, -10] }) }] },
          ]}
        />
        <View pointerEvents="none" style={styles.ringDeco} />

        <Animated.View style={[styles.topBar, reveal(0, 12)]}>
          <Pressable onPress={() => setDrawerOpen(true)} style={styles.menuBtn} hitSlop={6}>
            <Ionicons name="menu" size={22} color="#FFFFFF" />
          </Pressable>

          <View style={{ flex: 1 }}>
            <Text style={styles.greeting} numberOfLines={1}>
              {greeting} • {dateLabel}
            </Text>
            <Text style={styles.userName} numberOfLines={1}>
              {user?.name || 'WorkSync User'}
            </Text>
          </View>

          <Pressable onPress={() => setNotifOpen(true)} style={styles.bellBtn} hitSlop={6}>
            <Ionicons name="notifications-outline" size={17} color="#FFFFFF" />
            {notifCount > 0 && (
              <View style={styles.bellBadge}>
                <Text style={styles.bellBadgeTxt}>{notifCount > 9 ? '9+' : notifCount}</Text>
              </View>
            )}
          </Pressable>

          <Pressable onPress={() => navigation.navigate('Profile')} hitSlop={6}>
            <LinearGradient colors={['#93C5FD', '#3B82F6', '#1D4ED8']} style={styles.avatarRing}>
              <View style={styles.avatar}>
                <Text style={styles.avatarText}>{String(user?.name || 'U').charAt(0).toUpperCase()}</Text>
              </View>
            </LinearGradient>
          </Pressable>
        </Animated.View>
      </LinearGradient>
      </View>

      {/* ---------------- Fixed Top Area (Hero + Holiday + KPIs never scroll!) ---------------- */}
      <View style={{ backgroundColor: '#D6E2F7', paddingHorizontal: 16 }}>
          {/* ---------------- Punch-in hero card (Clean top spacing, zero overlap!) ---------------- */}
          <Animated.View style={reveal(0.1, 24)}>
            <Animated.View
              style={{
                transform: [
                  { perspective: 1000 },
                  { rotateX: float.interpolate({ inputRange: [0, 1], outputRange: ['1.5deg', '0deg'] }) },
                  { rotateY: tilt.interpolate({ inputRange: [-1, 1], outputRange: ['-1.5deg', '1.5deg'] }) },
                ],
              }}
            >
              <PressableScale
                onPress={() => navigation.navigate(isSuperAdmin ? 'Employees' : 'AttendanceTab')}
                style={styles.heroWrap}
              >
                <View style={[styles.heroExtrude, { top: 14, left: 14, right: 14, opacity: 0.22 }]} />
                <View style={[styles.heroExtrude, { top: 7, left: 7, right: 7, opacity: 0.45 }]} />

                <LinearGradient
                  colors={['#2563EB', '#1E3A8A']}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 1 }}
                  style={[styles.heroCard, SHADOWS.blueGlow]}
                >
                  {/* decorative rings */}
                  <View pointerEvents="none" style={styles.heroRingA} />
                  <View pointerEvents="none" style={styles.heroRingB} />

                  {/* shimmer sweep */}
                  <Animated.View
                    pointerEvents="none"
                    style={[
                      styles.shine,
                      {
                        transform: [
                          { translateX: shimmer.interpolate({ inputRange: [0, 1], outputRange: [-120, 420] }) },
                          { rotate: '20deg' },
                        ],
                      },
                    ]}
                  />

                  <View style={styles.heroRow}>
                    <View style={{ flex: 1 }}>
                      <View style={styles.statusPill}>
                        {isSuperAdmin ? (
                          <>
                            <Animated.View
                              style={[
                                styles.liveDot,
                                { opacity: blink.interpolate({ inputRange: [0, 1], outputRange: [0.4, 1] }) },
                              ]}
                            />
                            <Text style={styles.heroTime}>
                              {`${branches.length} Branches • ${kpis.metric2}/${kpis.metric1} Present`}
                            </Text>
                          </>
                        ) : (
                          <>
                            {shiftState === 'WORKING' ? (
                              <Animated.View
                                style={[
                                  styles.liveDot,
                                  { opacity: blink.interpolate({ inputRange: [0, 1], outputRange: [0.35, 1] }) },
                                ]}
                              />
                            ) : (
                              <View
                                style={[
                                  styles.liveDot,
                                  { backgroundColor: shiftState === 'COMPLETED' ? '#93C5FD' : '#FBBF24' },
                                ]}
                              />
                            )}
                            <Text style={styles.heroTime}>
                              {shiftState === 'NOT_STARTED' ? 'Ready to Clock In' : `Live Shift • ${elapsedLabel}`}
                            </Text>
                          </>
                        )}
                      </View>

                      <Text style={styles.heroTitle}>
                        {isSuperAdmin
                          ? 'Command Center'
                          : shiftState === 'WORKING'
                            ? 'Shift Active'
                            : shiftState === 'COMPLETED'
                              ? 'Shift Completed'
                              : 'GPS Punch-In'}
                      </Text>
                      <Text style={styles.heroSub}>
                        {isSuperAdmin
                          ? 'Tap to manage staff, branches & live logs'
                          : 'Tap to open live shift ring & geofence'}
                      </Text>
                    </View>

                    <View style={styles.pinArea}>
                      <PulseRing delay={0} />
                      <PulseRing delay={1100} />
                      <Animated.View
                        style={[
                          styles.heroPinCircle,
                          { transform: [{ translateY: float.interpolate({ inputRange: [0, 1], outputRange: [-3, 3] }) }] },
                        ]}
                      >
                        <Ionicons
                          name={isSuperAdmin ? 'analytics' : 'location'}
                          size={24}
                          color="#1E3A8A"
                        />
                      </Animated.View>
                    </View>
                  </View>

                  {isSuperAdmin ? (
                    <View style={styles.progressBlock}>
                      <View style={styles.progressTrack}>
                        <View
                          style={[
                            styles.progressFill,
                            {
                              width: `${Math.min(
                                100,
                                Math.round((kpis.metric2 / Math.max(1, kpis.metric1)) * 100)
                              )}%`,
                            },
                          ]}
                        />
                      </View>
                      <Text style={styles.progressTxt}>
                        {Math.round((kpis.metric2 / Math.max(1, kpis.metric1)) * 100)}% workforce attendance today
                      </Text>
                    </View>
                  ) : (
                    showProgress && (
                      <View style={styles.progressBlock}>
                        <View style={styles.progressTrack}>
                          <Animated.View
                            style={[
                              styles.progressFill,
                              { width: progressAnim.interpolate({ inputRange: [0, 1], outputRange: ['0%', '100%'] }) },
                            ]}
                          />
                        </View>
                        <Text style={styles.progressTxt}>{Math.round(shiftProgress * 100)}% of 8h shift</Text>
                      </View>
                    )
                  )}

                  <LinearGradient
                    pointerEvents="none"
                    colors={['rgba(255,255,255,0.22)', 'rgba(255,255,255,0)']}
                    start={{ x: 0, y: 0 }}
                    end={{ x: 0.8, y: 0.8 }}
                    style={StyleSheet.absoluteFill}
                  />
                </LinearGradient>
              </PressableScale>
            </Animated.View>
          </Animated.View>

          {/* ---------------- Branch switcher moved to sleek header dropdown modal ---------------- */}

          {/* ---------------- Face ID & Holiday Spotlight (cleanly BELOW Hero Card — NEVER overlapped!) ---------------- */}
          {!isAdmin && !hasEnrolledFace ? (
            <Pressable
              onPress={() => setFaceEnrollOpen(true)}
              style={{
                flexDirection: 'row',
                alignItems: 'center',
                gap: 10,
                backgroundColor: '#FFFBEB',
                borderWidth: 1,
                borderColor: '#FDE68A',
                borderRadius: 16,
                paddingHorizontal: 14,
                paddingVertical: 12,
                marginBottom: 14,
              }}
            >
              <Icon3D name="scan" size={32} fallbackColor="#D97706" />
              <View style={{ flex: 1 }}>
                <Text style={{ fontSize: 13, fontWeight: '800', color: '#92400E' }}>
                  Face ID Not Enrolled Yet
                </Text>
                <Text style={{ fontSize: 11, color: '#B45309', marginTop: 1 }}>
                  Tap here to enroll your Face ID for attendance punches
                </Text>
              </View>
              <View style={{ backgroundColor: '#F59E0B', paddingHorizontal: 10, paddingVertical: 6, borderRadius: 10 }}>
                <Text style={{ fontSize: 11, fontWeight: '800', color: '#FFFFFF' }}>Enroll</Text>
              </View>
            </Pressable>
          ) : null}

          {spotlightHoliday ? (
            <PressableScale onPress={() => navigation.navigate('Holidays')} style={{ marginBottom: 16 }}>
              <LinearGradient
                colors={
                  spotlightHoliday.isToday
                    ? ['#059669', '#0D9488']
                    : ['#4F46E5', '#2563EB']
                }
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
                style={{
                  borderRadius: 20,
                  paddingHorizontal: 14,
                  paddingVertical: 13,
                  flexDirection: 'row',
                  alignItems: 'center',
                  gap: 12,
                  borderWidth: 1,
                  borderColor: 'rgba(255,255,255,0.28)',
                  shadowColor: spotlightHoliday.isToday ? '#059669' : '#2563EB',
                  shadowOffset: { width: 0, height: 8 },
                  shadowOpacity: 0.28,
                  shadowRadius: 14,
                  elevation: 6,
                }}
              >
                <View
                  style={{
                    width: 44,
                    height: 44,
                    borderRadius: 14,
                    backgroundColor: 'rgba(255,255,255,0.22)',
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}
                >
                  <Icon3D
                    name={spotlightHoliday.isToday ? 'sparkles' : 'gift'}
                    size={30}
                    fallbackColor="#FFFFFF"
                  />
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={{ fontSize: 10, fontWeight: '800', color: '#E0E7FF', letterSpacing: 0.7 }}>
                    {spotlightHoliday.isToday ? 'TODAY HOLIDAY' : 'UPCOMING HOLIDAY'} •{' '}
                    {spotlightHoliday.item.branchId === 'all'
                      ? 'PAN-INDIA'
                      : String(spotlightHoliday.item.branches || 'REGIONAL').toUpperCase()}
                  </Text>
                  <Text style={{ fontSize: 14, fontWeight: '800', color: '#FFFFFF', marginTop: 2 }} numberOfLines={1}>
                    {spotlightHoliday.item.name} • {spotlightHoliday.item.date}
                  </Text>
                </View>
                <Ionicons name="chevron-forward" size={18} color="#FFFFFF" />
              </LinearGradient>
            </PressableScale>
          ) : null}

          {/* ---------------- KPIs ---------------- */}
          <Animated.View style={reveal(0.25)}>
            <Text style={styles.sectionTitle}>{isAdmin ? "Today's Operations KPI" : 'My Portal Overview'}</Text>
            <View style={styles.kpiRow}>
              {kpiCards.map((k, idx) => (
                <View key={k.label} style={[styles.kpiCard, SHADOWS.soft]}>
                  <View style={styles.kpiTop}>
                    <View
                      style={{
                        width: 36,
                        height: 36,
                        borderRadius: 12,
                        backgroundColor: k.tint,
                        alignItems: 'center',
                        justifyContent: 'center',
                      }}
                    >
                      <Icon3D name={k.icon3d} size={26} delay={idx * 220} fallbackColor={k.colors[1]} />
                    </View>
                    <CountUp value={k.value} style={[styles.kpiNum, { color: k.colors[1] }]} />
                  </View>
                  <Text style={styles.kpiLabel} numberOfLines={1}>
                    {k.label}
                  </Text>
                  <View style={[styles.kpiGlow, { backgroundColor: k.tint }]} />
                </View>
              ))}
            </View>
          </Animated.View>
          <Text style={[styles.sectionTitle, { marginTop: 18, marginBottom: 8 }]}>Workspace Modules</Text>
      </View>

      {/* ---------------- ONLY Workspace Modules (+ insights) scrolls! ---------------- */}
      <ScrollView
        style={{ flex: 1, backgroundColor: '#D6E2F7' }}
        contentContainerStyle={[styles.scroll, { paddingHorizontal: 16, paddingTop: 2 }]}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            tintColor={BLUE}
            colors={[BLUE]}
            onRefresh={() => {
              setRefreshing(true);
              loadDashboard();
            }}
          />
        }
      >
        <View>
          <View style={styles.grid}>
            {visibleModules.map((m, i) => (
              <Animated.View key={m.label} style={[styles.gridCol, reveal(0.35 + i * 0.05, 26)]}>
                <PressableScale onPress={() => navigation.navigate(m.screen)} style={[styles.gridCard, SHADOWS.soft]}>
                  <View
                    style={[
                      styles.iconBox,
                      {
                        backgroundColor: m.tint,
                        borderWidth: 1,
                        borderColor: 'rgba(255,255,255,0.9)',
                        shadowColor: m.colors[1],
                        shadowOffset: { width: 0, height: 6 },
                        shadowOpacity: 0.18,
                        shadowRadius: 8,
                        elevation: 4,
                      },
                    ]}
                  >
                    <Icon3D name={m.icon3d} size={30} delay={i * 140} fallbackColor={m.colors[1]} />
                  </View>
                  <Text style={styles.gridLabel} numberOfLines={1}>
                    {m.label}
                  </Text>
                </PressableScale>
              </Animated.View>
            ))}
          </View>

          {/* ---------------- Live Department Distribution & Pending Leaves (Admin) ---------------- */}
          {isAdmin && deptStats.length > 0 && (
            <View style={[styles.insightCard, SHADOWS.soft]}>
              <Text style={styles.insightTitle}>Department Distribution (Live)</Text>
              {deptStats.map((d, idx) => {
                const colors = ['#2563EB', '#7C3AED', '#10B981', '#F59E0B', '#EC4899'];
                return (
                  <View key={d.name} style={styles.deptRow}>
                    <Text style={styles.deptName} numberOfLines={1}>{d.name}</Text>
                    <View style={styles.deptTrack}>
                      <View
                        style={[
                          styles.deptFill,
                          { width: `${d.pct}%`, backgroundColor: colors[idx % colors.length] },
                        ]}
                      />
                    </View>
                    <Text style={styles.deptPct}>{d.count} ({d.pct}%)</Text>
                  </View>
                );
              })}
            </View>
          )}

          {isAdmin && pendingLeavesList.length > 0 && (
            <View style={[styles.insightCard, SHADOWS.soft]}>
              <View style={styles.insightHead}>
                <Text style={styles.insightTitle}>Pending Leave Approvals</Text>
                <Pressable onPress={() => navigation.navigate('LeavesTab')}>
                  <Text style={styles.viewAllTxt}>View All</Text>
                </Pressable>
              </View>
              {pendingLeavesList.map((lv) => (
                <View key={lv._id} style={styles.pendingRow}>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.pendingName}>{lv.employeeName || lv.name || 'Employee'}</Text>
                    <Text style={styles.pendingMeta}>
                      {lv.leaveType} • {String(lv.startDate || '').slice(0, 10)} ({lv.days || 1}d)
                    </Text>
                  </View>
                  <Pressable
                    onPress={async () => {
                      await apiRequest(`/leaves/${lv._id}/status`, { method: 'PUT', body: { status: 'Approved' } }).catch(() => {});
                      loadDashboard();
                    }}
                    style={[styles.miniAct, { backgroundColor: '#DCFCE7' }]}
                  >
                    <Ionicons name="checkmark" size={16} color="#15803D" />
                  </Pressable>
                  <Pressable
                    onPress={async () => {
                      await apiRequest(`/leaves/${lv._id}/status`, { method: 'PUT', body: { status: 'Rejected' } }).catch(() => {});
                      loadDashboard();
                    }}
                    style={[styles.miniAct, { backgroundColor: '#FEE2E2' }]}
                  >
                    <Ionicons name="close" size={16} color="#DC2626" />
                  </Pressable>
                </View>
              ))}
            </View>
          )}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};

/* ------------------------------------------------------------------ */
/*  Styles                                                             */
/* ------------------------------------------------------------------ */

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: '#050F2E' },
  scroll: { paddingBottom: 32 },

  headerBanner: {
    paddingTop: 12,
    paddingBottom: 18,
    paddingHorizontal: 16,
    borderBottomLeftRadius: 26,
    borderBottomRightRadius: 26,
    overflow: 'hidden',
    zIndex: 10,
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
  orbBottom: {
    position: 'absolute',
    bottom: -40,
    left: -30,
    width: 150,
    height: 150,
    borderRadius: 75,
    backgroundColor: 'rgba(59,130,246,0.16)',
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
  topBar: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  menuBtn: {
    width: 40,
    height: 40,
    borderRadius: 13,
    backgroundColor: 'rgba(255,255,255,0.16)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.28)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  bellBtn: {
    width: 34,
    height: 34,
    borderRadius: 11,
    backgroundColor: 'rgba(255,255,255,0.14)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.24)',
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
  },
  bellBadge: {
    position: 'absolute',
    top: -4,
    right: -4,
    minWidth: 16,
    height: 16,
    borderRadius: 8,
    backgroundColor: '#EF4444',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 3,
    borderWidth: 1.5,
    borderColor: '#0F2557',
  },
  bellBadgeTxt: { fontSize: 8.5, fontWeight: '800', color: '#FFFFFF' },
  greeting: { fontSize: 10.5, color: '#BFDBFE', fontWeight: '600' },
  userName: { fontSize: 16, fontWeight: '800', color: '#FFFFFF', letterSpacing: -0.2, marginTop: 1 },
  avatarRing: { width: 36, height: 36, borderRadius: 18, padding: 2, alignItems: 'center', justifyContent: 'center' },
  avatar: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#0F2557',
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarText: { color: '#FFFFFF', fontWeight: '800', fontSize: 13.5 },
  roleStrip: { flexDirection: 'row', gap: 6, marginTop: 12 },
  roleBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: 'rgba(255,255,255,0.14)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.18)',
    paddingHorizontal: 9,
    paddingVertical: 4,
    borderRadius: 999,
  },
  roleBadgeTxt: { fontSize: 9.5, fontWeight: '800', color: '#DBEAFE' },
  branchTag: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: 'rgba(37,99,235,0.55)',
    paddingHorizontal: 9,
    paddingVertical: 4,
    borderRadius: 999,
  },
  branchTagTxt: { fontSize: 9.5, fontWeight: '700', color: '#FFFFFF' },

  body: { paddingHorizontal: 16 },

  // hero card
  heroWrap: { marginTop: 14, marginBottom: 18 },
  heroExtrude: { position: 'absolute', bottom: -10, borderRadius: 24, backgroundColor: '#1E3A8A' },
  heroCard: {
    borderRadius: 24,
    padding: 18,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.28)',
  },
  heroRingA: {
    position: 'absolute',
    right: -40,
    top: -50,
    width: 170,
    height: 170,
    borderRadius: 85,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.14)',
  },
  heroRingB: {
    position: 'absolute',
    right: -10,
    top: -20,
    width: 110,
    height: 110,
    borderRadius: 55,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.12)',
  },
  shine: {
    position: 'absolute',
    top: -30,
    bottom: -30,
    width: 56,
    backgroundColor: 'rgba(255,255,255,0.12)',
  },
  heroRow: { flexDirection: 'row', alignItems: 'center' },
  statusPill: {
    alignSelf: 'flex-start',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: 'rgba(255,255,255,0.16)',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 999,
    marginBottom: 8,
  },
  liveDot: { width: 7, height: 7, borderRadius: 4, backgroundColor: '#34D399' },
  heroTime: { fontSize: 11, color: '#DBEAFE', fontWeight: '700' },
  heroTitle: { fontSize: 22, fontWeight: '800', color: '#FFFFFF', letterSpacing: -0.4 },
  heroSub: { fontSize: 11, color: '#BFDBFE', marginTop: 4 },
  pinArea: { width: 76, height: 76, alignItems: 'center', justifyContent: 'center' },
  heroPinCircle: {
    width: 52,
    height: 52,
    borderRadius: 26,
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.25,
    shadowRadius: 10,
    elevation: 6,
  },
  progressBlock: { marginTop: 16 },
  progressTrack: { height: 6, borderRadius: 3, backgroundColor: 'rgba(255,255,255,0.2)', overflow: 'hidden' },
  progressFill: { height: 6, borderRadius: 3, backgroundColor: '#FFFFFF' },
  progressTxt: { fontSize: 10.5, color: '#DBEAFE', fontWeight: '600', marginTop: 6 },

  // branch chips
  branchFilterScroll: { maxHeight: 42, marginBottom: 16 },
  bChip: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 999,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  bChipActive: { borderColor: 'transparent' },
  bTxt: { fontSize: 11.5, fontWeight: '700', color: '#475569' },
  bTxtActive: { color: '#FFFFFF' },

  sectionTitle: { fontSize: 15, fontWeight: '800', color: '#0F172A', marginBottom: 12, letterSpacing: -0.2 },

  // KPIs
  kpiRow: { flexDirection: 'row', gap: 8 },
  kpiCard: {
    flex: 1,
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    paddingVertical: 9,
    paddingHorizontal: 10,
    borderWidth: 1,
    borderColor: '#EDF1F7',
    overflow: 'hidden',
  },
  kpiTop: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 4 },
  kpiIcon: { width: 24, height: 24, borderRadius: 8, alignItems: 'center', justifyContent: 'center' },
  kpiNum: { fontSize: 20, fontWeight: '800', letterSpacing: -0.5 },
  kpiLabel: { fontSize: 10.5, fontWeight: '700', color: COLORS.textMuted },
  kpiGlow: { position: 'absolute', right: -14, top: -14, width: 48, height: 48, borderRadius: 24, zIndex: -1 },

  // grid
  grid: { flexDirection: 'row', flexWrap: 'wrap', marginHorizontal: -4 },
  gridCol: { width: '33.3333%', paddingHorizontal: 4, marginBottom: 8 },
  gridCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    paddingVertical: 9,
    paddingHorizontal: 4,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#EDF1F7',
  },
  iconBox: {
    width: 34,
    height: 34,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
    marginBottom: 5,
  },
  gridLabel: { fontSize: 10.5, fontWeight: '700', color: '#0F172A', textAlign: 'center' },
  insightCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 18,
    padding: 15,
    marginTop: 14,
    borderWidth: 1,
    borderColor: '#EDF1F7',
    gap: 10,
  },
  insightHead: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  insightTitle: { fontSize: 13.5, fontWeight: '800', color: '#0F172A' },
  viewAllTxt: { fontSize: 12, fontWeight: '700', color: '#2563EB' },
  deptRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  deptName: { width: 92, fontSize: 11.5, fontWeight: '600', color: '#334155' },
  deptTrack: { flex: 1, height: 8, borderRadius: 4, backgroundColor: '#F1F5F9', overflow: 'hidden' },
  deptFill: { height: 8, borderRadius: 4 },
  deptPct: { width: 54, textAlign: 'right', fontSize: 11, fontWeight: '700', color: '#475569' },
  pendingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingTop: 8,
    borderTopWidth: 1,
    borderTopColor: '#F1F5F9',
  },
  pendingName: { fontSize: 13, fontWeight: '700', color: '#0F172A' },
  pendingMeta: { fontSize: 11, color: '#64748B', marginTop: 1 },
  miniAct: { width: 32, height: 32, borderRadius: 10, alignItems: 'center', justifyContent: 'center' },
});