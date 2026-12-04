import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  Alert,
  Animated,
  Easing,
  KeyboardAvoidingView,
  LayoutChangeEvent,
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
import { COLORS, SHADOWS } from '../../theme/theme';
import { GradientButton3D, StatusPill } from '../../components/UI3D';
import { SkeletonList } from '../../components/SkeletonLoader';

const USE_NATIVE = Platform.OS !== 'web';
const BLUE = '#2563EB';
const RADIUS_PRESETS = [100, 150, 200, 300, 500];

type Tab = 'branches' | 'departments';

/* ------------------------------------------------------------------ */
/*  Small building blocks                                              */
/* ------------------------------------------------------------------ */

const PressableScale: React.FC<{
  onPress: () => void;
  style?: any;
  to?: number;
  children: React.ReactNode;
}> = ({ onPress, style, to = 0.97, children }) => {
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

/** Labelled input whose border and glow animate on focus. */
const FormField: React.FC<{
  label: string;
  value: string;
  onChangeText: (t: string) => void;
  placeholder?: string;
  icon: keyof typeof Ionicons.glyphMap;
  keyboardType?: any;
  autoCapitalize?: 'none' | 'sentences' | 'words' | 'characters';
  hint?: string;
}> = ({ label, value, onChangeText, placeholder, icon, keyboardType, autoCapitalize, hint }) => {
  const [focused, setFocused] = useState(false);
  const a = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.timing(a, { toValue: focused ? 1 : 0, duration: 200, useNativeDriver: false }).start();
  }, [focused, a]);

  return (
    <View>
      <Text style={styles.label}>{label}</Text>
      <Animated.View
        style={[
          styles.inputRow,
          {
            borderColor: a.interpolate({ inputRange: [0, 1], outputRange: ['#E2E8F0', BLUE] }),
            backgroundColor: a.interpolate({ inputRange: [0, 1], outputRange: ['#F8FAFC', '#FFFFFF'] }),
            shadowColor: BLUE,
            shadowOffset: { width: 0, height: 5 },
            shadowRadius: 10,
            shadowOpacity: a.interpolate({ inputRange: [0, 1], outputRange: [0, 0.18] }),
          },
        ]}
      >
        <Ionicons name={icon} size={17} color={focused ? BLUE : COLORS.textMuted} />
        <TextInput
          style={styles.input}
          placeholder={placeholder}
          placeholderTextColor="#94A3B8"
          value={value}
          onChangeText={onChangeText}
          keyboardType={keyboardType}
          autoCapitalize={autoCapitalize}
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
        />
      </Animated.View>
      {hint ? <Text style={styles.hint}>{hint}</Text> : null}
    </View>
  );
};

/** Instant list wrapper without sluggish per-row delay. */
const Entry: React.FC<{ index: number; children: React.ReactNode }> = ({ children }) => (
  <View>{children}</View>
);

/* ------------------------------------------------------------------ */
/*  Screen                                                             */
/* ------------------------------------------------------------------ */

export const BranchesScreen: React.FC<{ navigation: any }> = ({ navigation }) => {
  const [tab, setTab] = useState<Tab>('branches');
  const [branches, setBranches] = useState<any[]>([]);
  const [departments, setDepartments] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [search, setSearch] = useState('');
  const [searchFocused, setSearchFocused] = useState(false);
  const [barWidth, setBarWidth] = useState(0);

  const [modalOpen, setModalOpen] = useState(false);
  const [newName, setNewName] = useState('');
  const [newCode, setNewCode] = useState('');
  const [newRadius, setNewRadius] = useState('150');
  const [saving, setSaving] = useState(false);

  /* ---------- data (unchanged) ---------- */

  const loadData = useCallback(async () => {
    try {
      const [bRes, dRes] = await Promise.all([
        apiRequest('/branches').catch(() => ({ data: [] })),
        apiRequest('/departments').catch(() => ({ data: [] })),
      ]);
      setBranches(Array.isArray(bRes?.data) ? bRes.data : []);
      setDepartments(Array.isArray(dRes?.data) ? dRes.data : []);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const handleCreate = async () => {
    if (!newName.trim()) {
      Alert.alert('Validation', 'Name is required.');
      return;
    }
    setSaving(true);
    try {
      if (tab === 'branches') {
        await apiRequest('/branches', {
          method: 'POST',
          body: {
            name: newName.trim(),
            code: newCode.trim() || newName.trim().slice(0, 4).toUpperCase(),
            geofenceRadius: Number(newRadius) || 150,
          },
        });
      } else {
        await apiRequest('/departments', {
          method: 'POST',
          body: { name: newName.trim(), code: newCode.trim() },
        });
      }
      setModalOpen(false);
      setNewName('');
      setNewCode('');
      setNewRadius('150');
      loadData();
    } catch (err: any) {
      Alert.alert('Error', err?.message || 'Unable to save.');
    } finally {
      setSaving(false);
    }
  };

  const closeModal = () => {
    if (saving) return;
    setModalOpen(false);
  };

  /* ---------- filtering ---------- */

  const q = search.trim().toLowerCase();
  const filteredBranches = branches.filter(
    (b) =>
      !q ||
      String(b.name || '').toLowerCase().includes(q) ||
      String(b.code || '').toLowerCase().includes(q) ||
      String(b.city || '').toLowerCase().includes(q) ||
      String(b.address || '').toLowerCase().includes(q)
  );
  const filteredDepartments = departments.filter(
    (d) => !q || String(d.name || '').toLowerCase().includes(q) || String(d.code || '').toLowerCase().includes(q)
  );
  const list = tab === 'branches' ? filteredBranches : filteredDepartments;
  const totalForTab = tab === 'branches' ? branches.length : departments.length;

  /* ---------- animation ---------- */

  const enter = useRef(new Animated.Value(0)).current;
  const float = useRef(new Animated.Value(0)).current;
  const pill = useRef(new Animated.Value(0)).current;
  const listAnim = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    Animated.timing(enter, {
      toValue: 1,
      duration: 900,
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

  const switchTab = (t: Tab) => {
    if (t === tab) return;
    setTab(t);
    setSearch('');
    Animated.spring(pill, { toValue: t === 'branches' ? 0 : 1, friction: 8, tension: 90, useNativeDriver: USE_NATIVE }).start();
  };

  const onBarLayout = (e: LayoutChangeEvent) => setBarWidth(e.nativeEvent.layout.width);
  const tabW = barWidth > 0 ? (barWidth - 8 - 4) / 2 : 0;

  const headerReveal = {
    opacity: enter,
    transform: [{ translateY: enter.interpolate({ inputRange: [0, 1], outputRange: [-10, 0] }) }],
  };
  const bodyReveal = {
    opacity: enter.interpolate({ inputRange: [0.2, 0.8], outputRange: [0, 1], extrapolate: 'clamp' }),
    transform: [{ translateY: enter.interpolate({ inputRange: [0.2, 0.8], outputRange: [18, 0], extrapolate: 'clamp' }) }],
  };

  const isBranchTab = tab === 'branches';
  const addTitle = isBranchTab ? 'Add Branch' : 'Add Department';

  /* ---------- render ---------- */

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      {/* ---------------- Add modal ---------------- */}
      <Modal visible={modalOpen} transparent animationType="slide" onRequestClose={closeModal}>
        <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
          <Pressable style={styles.modalBg} onPress={closeModal}>
            <Pressable style={[styles.modalSheet, SHADOWS.card3D]} onPress={() => {}}>
              <View style={styles.handle} />

              <View style={styles.modalHead}>
                <LinearGradient
                  colors={isBranchTab ? ['#3B82F6', '#1D4ED8'] : ['#A78BFA', '#7C3AED']}
                  style={styles.modalIcon}
                >
                  <Ionicons name={isBranchTab ? 'business' : 'layers'} size={18} color="#FFFFFF" />
                </LinearGradient>
                <View style={{ flex: 1 }}>
                  <Text style={styles.modalTitle}>{addTitle}</Text>
                  <Text style={styles.modalSub}>
                    {isBranchTab ? 'Set up a new office location' : 'Create a new team department'}
                  </Text>
                </View>
                <Pressable onPress={closeModal} style={styles.closeBtn} hitSlop={8}>
                  <Ionicons name="close" size={18} color={COLORS.textMuted} />
                </Pressable>
              </View>

              <ScrollView
                keyboardShouldPersistTaps="handled"
                showsVerticalScrollIndicator={false}
                style={{ flexGrow: 0 }}
                contentContainerStyle={{ gap: 14, paddingBottom: 6 }}
              >
                <FormField
                  label={isBranchTab ? 'Branch Name' : 'Department Name'}
                  icon={isBranchTab ? 'business-outline' : 'layers-outline'}
                  placeholder={isBranchTab ? 'Branch Name (e.g. Pune Hub)' : 'Department Name'}
                  value={newName}
                  onChangeText={setNewName}
                  autoCapitalize="words"
                />

                <FormField
                  label="Code"
                  icon="pricetag-outline"
                  placeholder="Code (e.g. PUN01)"
                  value={newCode}
                  onChangeText={setNewCode}
                  autoCapitalize="characters"
                  hint={isBranchTab ? 'Leave blank to auto-generate from the name' : undefined}
                />

                {isBranchTab && (
                  <View>
                    <FormField
                      label="Geofence Radius (meters)"
                      icon="radio-outline"
                      placeholder="Geofence Radius (meters)"
                      keyboardType="numeric"
                      value={newRadius}
                      onChangeText={setNewRadius}
                    />
                    <View style={styles.presetRow}>
                      {RADIUS_PRESETS.map((r) => {
                        const active = Number(newRadius) === r;
                        return (
                          <Pressable key={r} onPress={() => setNewRadius(String(r))}>
                            {active ? (
                              <LinearGradient colors={['#3B82F6', '#1D4ED8']} style={[styles.preset, styles.presetActive]}>
                                <Text style={[styles.presetTxt, styles.presetTxtActive]}>{r}m</Text>
                              </LinearGradient>
                            ) : (
                              <View style={styles.preset}>
                                <Text style={styles.presetTxt}>{r}m</Text>
                              </View>
                            )}
                          </Pressable>
                        );
                      })}
                    </View>
                  </View>
                )}
              </ScrollView>

              <View style={styles.modalActions}>
                <Pressable onPress={closeModal} style={styles.cancelBtn}>
                  <Text style={styles.cancelTxt}>Cancel</Text>
                </Pressable>
                <View style={{ flex: 1 }}>
                  <GradientButton3D
                    title="Create"
                    icon="add-circle-outline"
                    loading={saving}
                    onPress={handleCreate}
                    colors={['#2563EB', '#1E3A8A']}
                  />
                </View>
              </View>
            </Pressable>
          </Pressable>
        </KeyboardAvoidingView>
      </Modal>

      <ScrollView
        style={{ backgroundColor: '#F4F7FC' }}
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
              <Text style={styles.title}>Branches &amp; Depts</Text>
              <Text style={styles.subTitle}>Organisation structure</Text>
            </View>
            <Pressable onPress={() => setModalOpen(true)} style={styles.glassBtn} hitSlop={6}>
              <Ionicons name="add" size={22} color="#FFFFFF" />
            </Pressable>
          </Animated.View>

          <Animated.View style={[styles.statsRow, headerReveal]}>
            <View style={styles.statPill}>
              <Ionicons name="business" size={12} color="#93C5FD" />
              <Text style={styles.statTxt}>{branches.length} Branches</Text>
            </View>
            <View style={styles.statPill}>
              <Ionicons name="layers" size={12} color="#C4B5FD" />
              <Text style={styles.statTxt}>{departments.length} Departments</Text>
            </View>
          </Animated.View>
        </LinearGradient>

        <Animated.View style={[styles.body, bodyReveal]}>
          {/* ---------------- Tabs ---------------- */}
          <View style={[styles.tabBar, SHADOWS.soft]} onLayout={onBarLayout}>
            {tabW > 0 && (
              <Animated.View
                pointerEvents="none"
                style={[
                  styles.tabPill,
                  {
                    width: tabW,
                    transform: [
                      { translateX: pill.interpolate({ inputRange: [0, 1], outputRange: [0, tabW + 4] }) },
                    ],
                  },
                ]}
              >
                <LinearGradient
                  colors={['#3B82F6', '#1D4ED8']}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 1 }}
                  style={StyleSheet.absoluteFill}
                />
              </Animated.View>
            )}
            <Pressable onPress={() => switchTab('branches')} style={styles.tabBtn}>
              <Ionicons name="business" size={15} color={isBranchTab ? '#FFFFFF' : '#64748B'} />
              <Text style={[styles.tabTxt, isBranchTab && styles.tabTxtActive]}>Branches ({branches.length})</Text>
            </Pressable>
            <Pressable onPress={() => switchTab('departments')} style={styles.tabBtn}>
              <Ionicons name="layers" size={15} color={!isBranchTab ? '#FFFFFF' : '#64748B'} />
              <Text style={[styles.tabTxt, !isBranchTab && styles.tabTxtActive]}>
                Departments ({departments.length})
              </Text>
            </Pressable>
          </View>

          {/* ---------------- Search ---------------- */}
          <View style={[styles.searchWrap, searchFocused && styles.searchWrapFocused]}>
            <Ionicons name="search" size={17} color={searchFocused ? BLUE : COLORS.textMuted} />
            <TextInput
              style={styles.searchInput}
              placeholder={isBranchTab ? 'Search branch, code or city...' : 'Search department or code...'}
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

          <Text style={styles.resultTxt}>
            {q ? `${list.length} of ${totalForTab} ${isBranchTab ? 'branches' : 'departments'}` : `${totalForTab} ${isBranchTab ? 'branches' : 'departments'}`}
          </Text>

          {/* ---------------- List ---------------- */}
          {loading ? (
            <SkeletonList count={5} />
          ) : list.length === 0 ? (
            <View style={styles.empty}>
              <View style={styles.emptyIcon}>
                <Ionicons name={isBranchTab ? 'business-outline' : 'layers-outline'} size={32} color={BLUE} />
              </View>
              <Text style={styles.emptyTitle}>{q ? 'No matches found' : isBranchTab ? 'No branches yet' : 'No departments yet'}</Text>
              <Text style={styles.emptySub}>
                {q
                  ? 'Try a different search term.'
                  : isBranchTab
                    ? 'Add your first branch to start managing locations.'
                    : 'Add your first department to organise your teams.'}
              </Text>
              <Pressable onPress={() => (q ? setSearch('') : setModalOpen(true))} style={styles.emptyBtn}>
                <Ionicons name={q ? 'close' : 'add'} size={14} color={BLUE} />
                <Text style={styles.emptyBtnTxt}>{q ? 'Clear search' : addTitle}</Text>
              </Pressable>
            </View>
          ) : (
            <View style={{ gap: 10 }} key={tab}>
              {isBranchTab
                ? filteredBranches.map((b, i) => {
                    const status = b.status || 'Active';
                    const active = status === 'Active';
                    return (
                      <Entry key={b._id || `${b.code}-${i}`} index={i}>
                        <PressableScale onPress={() => {}} style={[styles.card, SHADOWS.soft]} to={0.98}>
                          <LinearGradient colors={['#3B82F6', '#1D4ED8']} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={styles.iconBox}>
                            <Ionicons name="business" size={20} color="#FFFFFF" />
                            <LinearGradient
                              pointerEvents="none"
                              colors={['rgba(255,255,255,0.4)', 'rgba(255,255,255,0)']}
                              start={{ x: 0, y: 0 }}
                              end={{ x: 0.8, y: 0.8 }}
                              style={StyleSheet.absoluteFill}
                            />
                          </LinearGradient>

                          <View style={{ flex: 1 }}>
                            <Text style={styles.name} numberOfLines={1}>
                              {b.name}
                            </Text>
                            <View style={styles.chipRow}>
                              <View style={styles.chip}>
                                <Ionicons name={b.city ? 'location-outline' : 'pricetag-outline'} size={11} color="#475569" />
                                <Text style={styles.chipTxt} numberOfLines={1}>
                                  {b.city || b.code || 'HQ'}
                                </Text>
                              </View>
                              <View style={[styles.chip, { backgroundColor: '#EFF6FF' }]}>
                                <Ionicons name="radio-outline" size={11} color={BLUE} />
                                <Text style={[styles.chipTxt, { color: BLUE }]}>{b.geofenceRadius || 150}m geofence</Text>
                              </View>
                            </View>
                          </View>

                          <StatusPill
                            label={status}
                            bg={active ? COLORS.emeraldSoft : COLORS.amberSoft}
                            color={active ? COLORS.emerald : COLORS.amber}
                          />
                        </PressableScale>
                      </Entry>
                    );
                  })
                : filteredDepartments.map((d, i) => (
                    <Entry key={d._id || `${d.code}-${i}`} index={i}>
                      <PressableScale onPress={() => {}} style={[styles.card, SHADOWS.soft]} to={0.98}>
                        <LinearGradient colors={['#A78BFA', '#7C3AED']} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={styles.iconBox}>
                          <Ionicons name="layers" size={20} color="#FFFFFF" />
                          <LinearGradient
                            pointerEvents="none"
                            colors={['rgba(255,255,255,0.4)', 'rgba(255,255,255,0)']}
                            start={{ x: 0, y: 0 }}
                            end={{ x: 0.8, y: 0.8 }}
                            style={StyleSheet.absoluteFill}
                          />
                        </LinearGradient>

                        <View style={{ flex: 1 }}>
                          <Text style={styles.name} numberOfLines={1}>
                            {d.name}
                          </Text>
                          <View style={styles.chipRow}>
                            <View style={[styles.chip, { backgroundColor: '#F3E8FF' }]}>
                              <Ionicons name="pricetag-outline" size={11} color="#7C3AED" />
                              <Text style={[styles.chipTxt, { color: '#7C3AED' }]}>{d.code || 'Department'}</Text>
                            </View>
                          </View>
                        </View>

                        <StatusPill label="Active" bg="#EFF6FF" color={COLORS.royalBlue} />
                      </PressableScale>
                    </Entry>
                  ))}
            </View>
          )}
        </Animated.View>
      </ScrollView>
    </SafeAreaView>
  );
};

/* ------------------------------------------------------------------ */
/*  Styles                                                             */
/* ------------------------------------------------------------------ */

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: '#050F2E' },
  scroll: { paddingBottom: 40 },

  // header
  header: {
    paddingTop: 10,
    paddingBottom: 56,
    paddingHorizontal: 16,
    borderBottomLeftRadius: 34,
    borderBottomRightRadius: 34,
    overflow: 'hidden',
  },
  orbTop: {
    position: 'absolute',
    top: -50,
    right: -40,
    width: 180,
    height: 180,
    borderRadius: 90,
    backgroundColor: 'rgba(96,165,250,0.18)',
  },
  ringDeco: {
    position: 'absolute',
    top: -16,
    right: 14,
    width: 150,
    height: 150,
    borderRadius: 75,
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
  statsRow: { flexDirection: 'row', justifyContent: 'center', gap: 8, marginTop: 16 },
  statPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: 'rgba(255,255,255,0.13)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.18)',
    paddingHorizontal: 11,
    paddingVertical: 5,
    borderRadius: 999,
  },
  statTxt: { fontSize: 10.5, fontWeight: '700', color: '#DBEAFE' },

  body: { paddingHorizontal: 16 },

  // tabs
  tabBar: {
    marginTop: -26,
    flexDirection: 'row',
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 4,
    gap: 4,
    borderWidth: 1,
    borderColor: '#E6ECF5',
  },
  tabPill: { position: 'absolute', top: 4, bottom: 4, left: 4, borderRadius: 12, overflow: 'hidden' },
  tabBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: 12,
    borderRadius: 12,
  },
  tabTxt: { fontSize: 12, fontWeight: '700', color: '#64748B' },
  tabTxtActive: { color: '#FFFFFF' },

  // search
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
    marginTop: 12,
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
  resultTxt: { fontSize: 11.5, fontWeight: '700', color: COLORS.textMuted, marginTop: 14, marginBottom: 10 },

  // cards
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    backgroundColor: '#FFFFFF',
    padding: 13,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: '#EDF1F7',
  },
  iconBox: {
    width: 46,
    height: 46,
    borderRadius: 15,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  name: { fontSize: 14.5, fontWeight: '800', color: '#0F172A', letterSpacing: -0.2 },
  chipRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 6, marginTop: 6 },
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: '#F1F5F9',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 999,
    maxWidth: 140,
  },
  chipTxt: { fontSize: 10.5, fontWeight: '700', color: '#475569' },

  // empty
  empty: { alignItems: 'center', paddingTop: 36, paddingHorizontal: 30 },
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
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    marginTop: 16,
    paddingHorizontal: 16,
    paddingVertical: 9,
    borderRadius: 999,
    backgroundColor: '#EFF6FF',
    borderWidth: 1,
    borderColor: '#DBEAFE',
  },
  emptyBtnTxt: { fontSize: 12, fontWeight: '700', color: BLUE },

  // modal
  modalBg: { flex: 1, backgroundColor: 'rgba(5,15,46,0.5)', justifyContent: 'flex-end' },
  modalSheet: {
    backgroundColor: '#FFFFFF',
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    paddingHorizontal: 18,
    paddingTop: 10,
    paddingBottom: 26,
    maxHeight: '92%',
  },
  handle: { width: 42, height: 4, borderRadius: 2, backgroundColor: '#CBD5E1', alignSelf: 'center', marginBottom: 14 },
  modalHead: { flexDirection: 'row', alignItems: 'center', gap: 12, marginBottom: 16 },
  modalIcon: { width: 40, height: 40, borderRadius: 14, alignItems: 'center', justifyContent: 'center' },
  modalTitle: { fontSize: 18, fontWeight: '800', color: '#0F172A', letterSpacing: -0.3 },
  modalSub: { fontSize: 11.5, color: COLORS.textMuted, fontWeight: '500', marginTop: 2 },
  closeBtn: {
    width: 32,
    height: 32,
    borderRadius: 11,
    backgroundColor: '#F1F5F9',
    alignItems: 'center',
    justifyContent: 'center',
  },
  label: { fontSize: 12, fontWeight: '700', color: '#334155', marginBottom: 6 },
  hint: { fontSize: 11, color: COLORS.textMuted, fontWeight: '500', marginTop: 6 },
  inputRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    borderWidth: 1.5,
    borderRadius: 14,
    paddingHorizontal: 12,
    height: 50,
  },
  input: { flex: 1, fontSize: 14, color: COLORS.text, fontWeight: '500' },
  presetRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 10 },
  preset: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 12,
    backgroundColor: '#F1F5F9',
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  presetActive: { borderColor: 'transparent' },
  presetTxt: { fontSize: 12, fontWeight: '700', color: '#475569' },
  presetTxtActive: { color: '#FFFFFF' },
  modalActions: { flexDirection: 'row', gap: 10, marginTop: 18, alignItems: 'center' },
  cancelBtn: {
    paddingHorizontal: 20,
    height: 52,
    justifyContent: 'center',
    borderRadius: 16,
    backgroundColor: '#F1F5F9',
  },
  cancelTxt: { fontSize: 13.5, fontWeight: '800', color: '#475569' },
});
