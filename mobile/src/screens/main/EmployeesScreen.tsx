import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  Animated,
  Easing,
  FlatList,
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
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { apiRequest } from '../../api/client';
import { useAuth } from '../../context/AuthContext';
import { COLORS, SHADOWS } from '../../theme/theme';
import { GradientButton3D, StatusPill } from '../../components/UI3D';
import { BranchSelectorModal } from '../../components/BranchSelectorModal';
import { SkeletonList } from '../../components/SkeletonLoader';

const USE_NATIVE = Platform.OS !== 'web';
const BLUE = '#2563EB';

const AVATAR_GRADIENTS: [string, string][] = [
  ['#60A5FA', '#2563EB'],
  ['#34D399', '#059669'],
  ['#A78BFA', '#7C3AED'],
  ['#FB7185', '#E11D48'],
  ['#FBBF24', '#D97706'],
  ['#2DD4BF', '#0D9488'],
  ['#818CF8', '#4F46E5'],
];

const avatarColors = (name: string): [string, string] => {
  let h = 0;
  for (let i = 0; i < name.length; i++) h = (h + name.charCodeAt(i)) % 997;
  return AVATAR_GRADIENTS[h % AVATAR_GRADIENTS.length];
};

/* ------------------------------------------------------------------ */
/*  Small building blocks                                              */
/* ------------------------------------------------------------------ */

/** Pressable that squishes slightly on touch. */
const PressableScale: React.FC<{
  onPress: () => void;
  style?: any;
  children: React.ReactNode;
  to?: number;
}> = ({ onPress, style, children, to = 0.97 }) => {
  const s = useRef(new Animated.Value(1)).current;
  return (
    <Pressable
      onPress={onPress}
      onPressIn={() => Animated.spring(s, { toValue: to, useNativeDriver: USE_NATIVE }).start()}
      onPressOut={() => Animated.spring(s, { toValue: 1, friction: 4, useNativeDriver: USE_NATIVE }).start()}
    >
      <Animated.View style={[style, { transform: [{ scale: s }] }]}>{children}</Animated.View>
    </Pressable>
  );
};

/** Search box whose border and glow animate on focus. */
const SearchShell: React.FC<{ focused: boolean; children: React.ReactNode }> = ({ focused, children }) => {
  const a = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    Animated.timing(a, { toValue: focused ? 1 : 0, duration: 200, useNativeDriver: false }).start();
  }, [focused, a]);

  return (
    <Animated.View
      style={[
        styles.searchWrap,
        {
          borderColor: a.interpolate({ inputRange: [0, 1], outputRange: ['#E2E8F0', BLUE] }),
          shadowColor: BLUE,
          shadowOffset: { width: 0, height: 6 },
          shadowRadius: 12,
          shadowOpacity: a.interpolate({ inputRange: [0, 1], outputRange: [0.06, 0.22] }),
          elevation: focused ? 4 : 2,
        },
      ]}
    >
      {children}
    </Animated.View>
  );
};

/** One employee row, renders immediately with press scale. */
const EmployeeRow: React.FC<{
  item: any;
  index: number;
  canManageFaceLock?: boolean;
  onToggleFaceLock?: (emp: any) => void;
  onPress: () => void;
}> = ({ item, canManageFaceLock, onToggleFaceLock, onPress }) => {
  const status = item.status || 'Active';
  const isActive = status === 'Active';
  const name = String(item.name || 'Employee');
  const todayKey = new Date().toLocaleDateString('en-CA', { timeZone: 'Asia/Kolkata' });
  const isFaceBlocked =
    item?.faceLockState?.dateKey === todayKey && Boolean(item?.faceLockState?.isBlockedToday);

  return (
    <View>
      <PressableScale onPress={onPress} style={[styles.empCard, SHADOWS.soft]}>
        <View>
          <LinearGradient colors={avatarColors(name)} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={styles.avatar}>
            <Text style={styles.avatarTxt}>{name.charAt(0).toUpperCase()}</Text>
            <LinearGradient
              pointerEvents="none"
              colors={['rgba(255,255,255,0.4)', 'rgba(255,255,255,0)']}
              start={{ x: 0, y: 0 }}
              end={{ x: 0.8, y: 0.8 }}
              style={StyleSheet.absoluteFill}
            />
          </LinearGradient>
          <View style={[styles.statusDot, { backgroundColor: isActive ? '#10B981' : '#F43F5E' }]} />
        </View>

        <View style={{ flex: 1 }}>
          <Text style={styles.name} numberOfLines={1}>
            {item.name}
          </Text>
          <Text style={styles.meta} numberOfLines={1}>
            {item.employeeCode} • {item.designation || item.department || 'Staff'}
          </Text>
        </View>

        {canManageFaceLock && onToggleFaceLock ? (
          <Pressable
            onPress={(e) => {
              e.stopPropagation();
              onToggleFaceLock(item);
            }}
            style={{
              flexDirection: 'row',
              alignItems: 'center',
              gap: 4,
              paddingHorizontal: 8,
              paddingVertical: 4,
              borderRadius: 999,
              backgroundColor: isFaceBlocked ? COLORS.roseSoft : COLORS.emeraldSoft,
              borderWidth: 1,
              borderColor: isFaceBlocked ? '#FDA4AF' : '#A7F3D0',
            }}
          >
            <Ionicons
              name={isFaceBlocked ? 'lock-closed' : 'scan-circle'}
              size={12}
              color={isFaceBlocked ? COLORS.rose : COLORS.emerald}
            />
            <Text
              style={{
                fontSize: 10,
                fontWeight: '700',
                color: isFaceBlocked ? COLORS.rose : COLORS.emerald,
              }}
            >
              {isFaceBlocked ? 'Locked' : 'Face ON'}
            </Text>
          </Pressable>
        ) : (
          <StatusPill
            label={status}
            bg={isActive ? COLORS.emeraldSoft : COLORS.roseSoft}
            color={isActive ? COLORS.emerald : COLORS.rose}
          />
        )}
        <Ionicons name="chevron-forward" size={16} color="#94A3B8" />
      </PressableScale>
    </View>
  );
};

/* ------------------------------------------------------------------ */
/*  Screen                                                             */
/* ------------------------------------------------------------------ */

export const EmployeesScreen: React.FC<{ navigation: any }> = ({ navigation }) => {
  const { user, selectedBranchId, setSelectedBranchId } = useAuth();
  const isSuperAdmin = user?.role === 'super_admin';
  const isAdmin = isSuperAdmin || user?.role === 'branch_admin';

  const [branches, setBranches] = useState<any[]>([]);
  const [branchModalOpen, setBranchModalOpen] = useState(false);
  const [filterModalOpen, setFilterModalOpen] = useState(false);
  const [departments, setDepartments] = useState<string[]>(['All']);
  const [employees, setEmployees] = useState<any[]>([]);
  const [search, setSearch] = useState('');
  const [searchFocused, setSearchFocused] = useState(false);
  const [deptFilter, setDeptFilter] = useState('All');
  const [statusFilter, setStatusFilter] = useState<'All' | 'Active' | 'On Probation' | 'On Notice' | 'On Leave'>('All');
  const [roleFilter, setRoleFilter] = useState<'All' | 'super_admin' | 'branch_admin' | 'employee'>('All');
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  /* ---------- data (unchanged) ---------- */

  const loadData = useCallback(async () => {
    try {
      const q =
        isSuperAdmin && selectedBranchId && selectedBranchId !== 'all'
          ? `?branchId=${selectedBranchId}`
          : '';
      const [empRes, deptRes, branchRes] = await Promise.all([
        apiRequest(`/employees${q}`).catch(() => ({ data: [] })),
        apiRequest('/departments').catch(() => ({ data: [] })),
        isSuperAdmin ? apiRequest('/branches').catch(() => ({ data: [] })) : Promise.resolve({ data: [] }),
      ]);
      setEmployees(Array.isArray(empRes?.data) ? empRes.data : []);
      const deptNames = (Array.isArray(deptRes?.data) ? deptRes.data : [])
        .map((d: any) => d.name)
        .filter(Boolean);
      setDepartments(['All', ...deptNames]);
      if (isSuperAdmin) setBranches(Array.isArray(branchRes?.data) ? branchRes.data : []);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [isSuperAdmin, selectedBranchId]);

  useEffect(() => {
    const unsub = navigation.addListener('focus', loadData);
    loadData();
    return unsub;
  }, [navigation, loadData]);

  const filtered = employees.filter((e) => {
    if (deptFilter !== 'All' && e.department !== deptFilter) return false;
    if (statusFilter !== 'All' && (e.status || 'Active') !== statusFilter) return false;
    if (roleFilter !== 'All' && (e.role || 'employee') !== roleFilter) return false;
    if (!search.trim()) return true;
    const s = search.toLowerCase();
    return (
      String(e.name || '').toLowerCase().includes(s) ||
      String(e.employeeCode || '').toLowerCase().includes(s) ||
      String(e.designation || '').toLowerCase().includes(s) ||
      String(e.department || '').toLowerCase().includes(s)
    );
  });

  const handleToggleFaceLock = async (emp: any) => {
    const todayKey = new Date().toLocaleDateString('en-CA', { timeZone: 'Asia/Kolkata' });
    const currentlyBlocked =
      emp?.faceLockState?.dateKey === todayKey && Boolean(emp?.faceLockState?.isBlockedToday);
    const nextBlocked = !currentlyBlocked;
    try {
      await apiRequest(`/employees/${emp._id || emp.id}/face-lock`, {
        method: 'PATCH',
        body: { blocked: nextBlocked },
      });
      await loadData();
    } catch {
      // silent fallback
    }
  };

  const activeFilterCount =
    (statusFilter !== 'All' ? 1 : 0) +
    (deptFilter !== 'All' ? 1 : 0) +
    (roleFilter !== 'All' ? 1 : 0);

  const totalCount = employees.length;
  const activeCount = employees.filter((e) => (e.status || 'Active') === 'Active').length;
  const inactiveCount = totalCount - activeCount;

  const resetFilters = () => {
    setStatusFilter('All');
    setDeptFilter('All');
    setSearch('');
  };

  /* ---------- animation ---------- */

  const enter = useRef(new Animated.Value(0)).current;
  const float = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.timing(enter, {
      toValue: 1,
      duration: 240,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: USE_NATIVE,
    }).start();
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(float, { toValue: 1, duration: 2800, easing: Easing.inOut(Easing.sin), useNativeDriver: USE_NATIVE }),
        Animated.timing(float, { toValue: 0, duration: 2800, easing: Easing.inOut(Easing.sin), useNativeDriver: USE_NATIVE }),
      ])
    );
    loop.start();
    return () => loop.stop();
  }, [enter, float]);

  const headerReveal = {
    opacity: enter,
    transform: [{ translateY: enter.interpolate({ inputRange: [0, 1], outputRange: [-10, 0] }) }],
  };

  /* ---------- render ---------- */

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <BranchSelectorModal
        visible={branchModalOpen}
        onClose={() => setBranchModalOpen(false)}
        branches={branches}
        selectedBranchId={selectedBranchId}
        onSelect={setSelectedBranchId}
      />

      {/* ---------------- Filter bottom sheet ---------------- */}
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
                <Text style={styles.sheetTitle}>Filter Employees</Text>
                <Text style={styles.sheetSub}>
                  {activeFilterCount > 0 ? `${activeFilterCount} filter applied` : 'Narrow down your team list'}
                </Text>
              </View>
              <Pressable
                onPress={() => {
                  setStatusFilter('All');
                  setDeptFilter('All');
                  setRoleFilter('All');
                }}
                style={styles.resetBtn}
                hitSlop={8}
              >
                <Ionicons name="refresh" size={13} color={BLUE} />
                <Text style={styles.resetTxt}>Reset All</Text>
              </Pressable>
            </View>

            <Text style={styles.filterLabel}>Role</Text>
            <View style={styles.wrapGrid}>
              {(
                [
                  ['All', 'All Roles'],
                  ['super_admin', 'Super Admin'],
                  ['branch_admin', 'Branch Admin'],
                  ['employee', 'Employee'],
                ] as const
              ).map(([val, lbl]) => {
                const active = roleFilter === val;
                return (
                  <Pressable key={val} onPress={() => setRoleFilter(val)}>
                    {active ? (
                      <LinearGradient colors={['#3B82F6', '#1D4ED8']} style={[styles.optChip, styles.optChipActive, SHADOWS.soft]}>
                        <Text style={[styles.optTxt, styles.optTxtActive]}>{lbl}</Text>
                      </LinearGradient>
                    ) : (
                      <View style={styles.optChip}>
                        <Text style={styles.optTxt}>{lbl}</Text>
                      </View>
                    )}
                  </Pressable>
                );
              })}
            </View>

            <Text style={styles.filterLabel}>Employment Status</Text>
            <View style={styles.wrapGrid}>
              {(['All', 'Active', 'On Probation', 'On Notice', 'On Leave'] as const).map((st) => {
                const active = statusFilter === st;
                const dot = st === 'Active' ? '#10B981' : st === 'On Leave' ? '#F43F5E' : '#F59E0B';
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

            <Text style={styles.filterLabel}>Department</Text>
            <ScrollView style={{ maxHeight: 170 }} showsVerticalScrollIndicator={false}>
              <View style={styles.wrapGrid}>
                {departments.map((d) => {
                  const active = deptFilter === d;
                  return (
                    <Pressable key={d} onPress={() => setDeptFilter(d)}>
                      {active ? (
                        <LinearGradient colors={['#3B82F6', '#1D4ED8']} style={[styles.optChip, styles.optChipActive, SHADOWS.soft]}>
                          <Text style={[styles.optTxt, styles.optTxtActive]}>{d}</Text>
                        </LinearGradient>
                      ) : (
                        <View style={styles.optChip}>
                          <Text style={styles.optTxt}>{d}</Text>
                        </View>
                      )}
                    </Pressable>
                  );
                })}
              </View>
            </ScrollView>

            <GradientButton3D
              title={`Show ${filtered.length} Staff`}
              onPress={() => setFilterModalOpen(false)}
              colors={['#2563EB', '#1E3A8A']}
              style={{ marginTop: 18 }}
            />
          </Pressable>
        </Pressable>
      </Modal>

      <View style={styles.page}>
        {/* ---------------- Header ---------------- */}
        <LinearGradient
          colors={['#050F2E', '#0F2557', '#1D4ED8']}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={styles.header}
        >
          <Animated.View
            pointerEvents="none"
            style={[
              styles.orbTop,
              { transform: [{ translateY: float.interpolate({ inputRange: [0, 1], outputRange: [0, 12] }) }] },
            ]}
          />
          <View pointerEvents="none" style={styles.ringDeco} />

          <Animated.View style={[styles.headerRow, headerReveal]}>
            <Pressable onPress={() => navigation.goBack()} style={styles.glassBtn} hitSlop={6}>
              <Ionicons name="arrow-back" size={20} color="#FFFFFF" />
            </Pressable>

            <View style={{ alignItems: 'center' }}>
              <Text style={styles.title}>Employees</Text>
              <Text style={styles.subTitle}>{filtered.length} matching staff</Text>
            </View>

            {isSuperAdmin ? (
              <Pressable onPress={() => setBranchModalOpen(true)} style={styles.branchDropdown} hitSlop={6}>
                <Ionicons name="business-outline" size={15} color="#FFFFFF" />
                <Ionicons name="chevron-down" size={13} color="#BFDBFE" />
              </Pressable>
            ) : (
              <View style={{ width: 42 }} />
            )}
          </Animated.View>

          <Animated.View style={[styles.statsRow, headerReveal]}>
            <View style={styles.statPill}>
              <Ionicons name="people" size={12} color="#93C5FD" />
              <Text style={styles.statTxt}>{totalCount} Total</Text>
            </View>
            <View style={styles.statPill}>
              <View style={[styles.statDot, { backgroundColor: '#34D399' }]} />
              <Text style={styles.statTxt}>{activeCount} Active</Text>
            </View>
            <View style={styles.statPill}>
              <View style={[styles.statDot, { backgroundColor: '#FB7185' }]} />
              <Text style={styles.statTxt}>{inactiveCount} Inactive</Text>
            </View>
          </Animated.View>
        </LinearGradient>

        {/* ---------------- Search + filter (overlaps header) ---------------- */}
        <Animated.View
          style={[
            styles.searchRow,
            {
              opacity: enter,
              transform: [{ translateY: enter.interpolate({ inputRange: [0, 1], outputRange: [16, 0] }) }],
            },
          ]}
        >
          <SearchShell focused={searchFocused}>
            <Ionicons name="search" size={18} color={searchFocused ? BLUE : COLORS.textMuted} />
            <TextInput
              style={styles.searchInput}
              placeholder="Search name, code, role..."
              placeholderTextColor="#94A3B8"
              value={search}
              onChangeText={setSearch}
              onFocus={() => setSearchFocused(true)}
              onBlur={() => setSearchFocused(false)}
            />
            {search ? (
              <Pressable onPress={() => setSearch('')} hitSlop={8}>
                <Ionicons name="close-circle" size={18} color="#94A3B8" />
              </Pressable>
            ) : null}
          </SearchShell>

          <PressableScale onPress={() => setFilterModalOpen(true)} to={0.92}>
            {activeFilterCount > 0 ? (
              <LinearGradient colors={['#3B82F6', '#1D4ED8']} style={[styles.filterBtn, styles.filterBtnActive, SHADOWS.blueGlow]}>
                <Ionicons name="options-outline" size={20} color="#FFFFFF" />
                <View style={styles.filterBadge}>
                  <Text style={styles.filterBadgeTxt}>{activeFilterCount}</Text>
                </View>
              </LinearGradient>
            ) : (
              <View style={[styles.filterBtn, SHADOWS.soft]}>
                <Ionicons name="options-outline" size={20} color="#0F172A" />
              </View>
            )}
          </PressableScale>
        </Animated.View>

        {/* ---------------- List ---------------- */}
        {loading ? (
          <View style={{ paddingHorizontal: 16, paddingTop: 16 }}>
            <SkeletonList count={7} />
          </View>
        ) : (
        <FlatList
          data={filtered}
          keyExtractor={(item) => item._id || item.employeeCode}
          showsVerticalScrollIndicator={false}
          contentContainerStyle={{ paddingHorizontal: 16, paddingTop: 16, paddingBottom: 110, gap: 10 }}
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
          ListEmptyComponent={
            <View style={styles.empty}>
              <View style={styles.emptyIcon}>
                <Ionicons name="people-outline" size={34} color={BLUE} />
              </View>
              <Text style={styles.emptyTitle}>No staff found</Text>
              <Text style={styles.emptySub}>
                {search || activeFilterCount > 0
                  ? 'Try a different search or clear your filters.'
                  : 'Employees you add will show up here.'}
              </Text>
              {(search || activeFilterCount > 0) && (
                <Pressable onPress={resetFilters} style={styles.emptyBtn}>
                  <Text style={styles.emptyBtnTxt}>Clear search & filters</Text>
                </Pressable>
              )}
            </View>
          }
          renderItem={({ item, index }) => (
            <EmployeeRow
              item={item}
              index={index}
              canManageFaceLock={isAdmin}
              onToggleFaceLock={handleToggleFaceLock}
              onPress={() => navigation.navigate('EmployeeDetail', { employee: item })}
            />
          )}
        />
        )}

        {/* ---------------- FAB ---------------- */}
        {isAdmin && (
          <Animated.View
            style={[
              styles.fabWrap,
              {
                opacity: enter,
                transform: [
                  { translateY: float.interpolate({ inputRange: [0, 1], outputRange: [0, -3] }) },
                  { scale: enter.interpolate({ inputRange: [0, 1], outputRange: [0.8, 1] }) },
                ],
              },
            ]}
          >
            <PressableScale onPress={() => navigation.navigate('AddEmployee')} to={0.94}>
              <LinearGradient
                colors={['#2563EB', '#1E3A8A']}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
                style={[styles.fab, SHADOWS.blueGlow]}
              >
                <Ionicons name="person-add" size={18} color="#FFFFFF" />
                <Text style={styles.fabTxt}>Add Staff</Text>
                <LinearGradient
                  pointerEvents="none"
                  colors={['rgba(255,255,255,0.25)', 'rgba(255,255,255,0)']}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 0.8, y: 0.8 }}
                  style={StyleSheet.absoluteFill}
                />
              </LinearGradient>
            </PressableScale>
          </Animated.View>
        )}
      </View>
    </SafeAreaView>
  );
};

/* ------------------------------------------------------------------ */
/*  Styles                                                             */
/* ------------------------------------------------------------------ */

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: '#050F2E' },
  page: { flex: 1, backgroundColor: '#F4F7FC' },

  // header
  header: {
    paddingTop: 10,
    paddingBottom: 44,
    paddingHorizontal: 16,
    borderBottomLeftRadius: 30,
    borderBottomRightRadius: 30,
    overflow: 'hidden',
  },
  orbTop: {
    position: 'absolute',
    top: -50,
    right: -40,
    width: 170,
    height: 170,
    borderRadius: 85,
    backgroundColor: 'rgba(96,165,250,0.18)',
  },
  ringDeco: {
    position: 'absolute',
    top: -20,
    right: 16,
    width: 140,
    height: 140,
    borderRadius: 70,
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
  branchDropdown: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 4,
    paddingHorizontal: 11,
    height: 42,
    borderRadius: 14,
    backgroundColor: 'rgba(255,255,255,0.14)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.26)',
  },
  title: { fontSize: 19, fontWeight: '800', color: '#FFFFFF', letterSpacing: -0.3 },
  subTitle: { fontSize: 11, color: '#BFDBFE', fontWeight: '600', marginTop: 1 },
  statsRow: { flexDirection: 'row', justifyContent: 'center', gap: 8, marginTop: 16 },
  statPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: 'rgba(255,255,255,0.13)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.18)',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 999,
  },
  statDot: { width: 7, height: 7, borderRadius: 4 },
  statTxt: { fontSize: 10.5, fontWeight: '700', color: '#DBEAFE' },

  // search
  searchRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingHorizontal: 16,
    marginTop: -26,
  },
  searchWrap: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 14,
    height: 50,
    borderRadius: 16,
    backgroundColor: '#FFFFFF',
    borderWidth: 1.5,
  },
  searchInput: { flex: 1, fontSize: 13.5, color: COLORS.text, fontWeight: '500' },
  filterBtn: {
    width: 50,
    height: 50,
    borderRadius: 16,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E2E8F0',
    alignItems: 'center',
    justifyContent: 'center',
  },
  filterBtnActive: { borderColor: 'transparent' },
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

  // employee card
  empCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    backgroundColor: '#FFFFFF',
    padding: 12,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: '#EDF1F7',
  },
  avatar: {
    width: 46,
    height: 46,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  avatarTxt: { fontSize: 18, fontWeight: '800', color: '#FFFFFF' },
  statusDot: {
    position: 'absolute',
    right: -2,
    bottom: -2,
    width: 13,
    height: 13,
    borderRadius: 7,
    borderWidth: 2.5,
    borderColor: '#FFFFFF',
  },
  name: { fontSize: 14.5, fontWeight: '800', color: '#0F172A', letterSpacing: -0.2 },
  meta: { fontSize: 11.5, color: COLORS.textMuted, marginTop: 3, fontWeight: '500' },

  // empty state
  empty: { alignItems: 'center', paddingTop: 48, paddingHorizontal: 30 },
  emptyIcon: {
    width: 76,
    height: 76,
    borderRadius: 38,
    backgroundColor: '#E8F0FF',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 14,
  },
  emptyTitle: { fontSize: 16, fontWeight: '800', color: '#0F172A' },
  emptySub: { fontSize: 12.5, color: COLORS.textMuted, textAlign: 'center', marginTop: 6, lineHeight: 18 },
  emptyBtn: {
    marginTop: 16,
    paddingHorizontal: 16,
    paddingVertical: 9,
    borderRadius: 999,
    backgroundColor: '#EFF6FF',
    borderWidth: 1,
    borderColor: '#DBEAFE',
  },
  emptyBtnTxt: { fontSize: 12, fontWeight: '700', color: BLUE },

  // FAB
  fabWrap: { position: 'absolute', right: 18, bottom: 22 },
  fab: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    height: 52,
    paddingHorizontal: 20,
    borderRadius: 26,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.28)',
  },
  fabTxt: { fontSize: 13.5, fontWeight: '800', color: '#FFFFFF' },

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
  sheetHead: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 },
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
  filterLabel: { fontSize: 12, fontWeight: '800', color: '#334155', marginTop: 14, marginBottom: 10 },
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