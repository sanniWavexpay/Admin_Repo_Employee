
import React, { useEffect, useState, useCallback } from 'react';
import {
  Alert,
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
import { DateFilterModal, DatePreset, getDateRangeBounds } from '../../components/DateFilterModal';
import { SkeletonList } from '../../components/SkeletonLoader';
import { PrettyAlertModal, PrettyAlertState } from '../../components/PrettyAlertModal';
import { FilterSheetModal } from '../../components/FilterSheetModal';

function getLeaveTypeStyle(leaveType?: string): {
  icon: keyof typeof Ionicons.glyphMap;
  colors: [string, string];
  tint: string;
  text: string;
} {
  const t = String(leaveType || '').toLowerCase();
  if (t.includes('sick') || t.includes('sl')) {
    return { icon: 'medkit-outline', colors: ['#8B5CF6', '#6D28D9'], tint: '#F5F3FF', text: '#6D28D9' };
  }
  if (t.includes('earned') || t.includes('pl') || t.includes('privilege')) {
    return { icon: 'sunny-outline', colors: ['#10B981', '#047857'], tint: '#ECFDF5', text: '#047857' };
  }
  if (t.includes('comp')) {
    return { icon: 'swap-horizontal-outline', colors: ['#06B6D4', '#0E7490'], tint: '#ECFEFF', text: '#0E7490' };
  }
  if (t.includes('maternity') || t.includes('paternity')) {
    return { icon: 'heart-outline', colors: ['#EC4899', '#BE185D'], tint: '#FDF2F8', text: '#BE185D' };
  }
  return { icon: 'briefcase-outline', colors: ['#3B82F6', '#1D4ED8'], tint: '#EFF6FF', text: '#1D4ED8' };
}

export const LeavesScreen: React.FC<{ navigation: any }> = ({ navigation }) => {
  const { user, selectedBranchId } = useAuth();
  const isSuperAdmin = user?.role === 'super_admin';
  const isAdmin = isSuperAdmin || user?.role === 'branch_admin';

  const [balance, setBalance] = useState<any>(null);
  const [leaves, setLeaves] = useState<any[]>([]);
  const [categories, setCategories] = useState<string[]>([
    'Casual Leave (CL)',
    'Sick Leave (SL)',
    'Earned Leave (PL)',
    'Comp Off',
    'Maternity/Paternity',
  ]);
  const [statusFilter, setStatusFilter] = useState<'All' | 'Pending' | 'Approved' | 'Rejected'>('All');
  const [typeFilter, setTypeFilter] = useState('All');
  const [filterModalOpen, setFilterModalOpen] = useState(false);
  const [datePreset, setDatePreset] = useState<DatePreset>('ALL');
  const [dateModalOpen, setDateModalOpen] = useState(false);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [processingId, setProcessingId] = useState<string | null>(null);
  const [alertModal, setAlertModal] = useState<PrettyAlertState>({ visible: false, title: '', message: '' });

  const loadData = useCallback(async () => {
    try {
      const q =
        isSuperAdmin && selectedBranchId && selectedBranchId !== 'all'
          ? `?branchId=${selectedBranchId}`
          : '';
      const [bRes, lRes, pRes] = await Promise.all([
        apiRequest('/leaves/balance').catch(() => null),
        apiRequest(`/leaves${q}`).catch(() => ({ data: [] })),
        apiRequest('/attendance/policy').catch(() => null),
      ]);
      setBalance(bRes?.data || null);
      setLeaves(Array.isArray(lRes?.data) ? lRes.data : []);
      const cats = pRes?.data?.leavePolicy?.leaveCategories;
      if (Array.isArray(cats) && cats.length > 0) setCategories(cats);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [isSuperAdmin, selectedBranchId]);

  useEffect(() => {
    const unsub = navigation.addListener('focus', loadData);
    return unsub;
  }, [navigation, loadData]);

  const handleDecision = async (id: string, status: 'Approved' | 'Rejected') => {
    if (processingId) return;
    setProcessingId(id);
    try {
      await apiRequest(`/leaves/${id}/status`, { method: 'PUT', body: { status } });
      setAlertModal({
        visible: true,
        variant: status === 'Approved' ? 'success' : 'info',
        title: `Leave ${status}`,
        message: `Leave request has been marked as ${status}.`,
        confirmTone: status === 'Approved' ? 'success' : 'primary',
      });
      await loadData();
    } catch (err: any) {
      setAlertModal({
        visible: true,
        variant: 'error',
        title: 'Action Failed',
        message: err?.message || 'Action failed.',
        confirmTone: 'danger',
      });
    } finally {
      setProcessingId(null);
    }
  };

  const buckets = [
    { label: 'Earned (PL)', short: 'PL', val: balance?.earnedPL ?? 12, max: balance?.allocatedPL || 12, color: '#10B981' },
    { label: 'Casual (CL)', short: 'CL', val: balance?.casualCL ?? 4, max: balance?.allocatedCL || 4, color: '#3B82F6' },
    { label: 'Sick (SL)', short: 'SL', val: balance?.sickSL ?? 3, max: balance?.allocatedSL || 3, color: '#8B5CF6' },
    { label: 'Comp-Off', short: 'CO', val: balance?.compOff ?? 0, max: Math.max(2, balance?.compOff || 2), color: '#06B6D4' },
  ];

  const bounds = getDateRangeBounds(datePreset);
  const filtered = leaves.filter((l) => {
    if (statusFilter !== 'All' && (l.status || 'Pending') !== statusFilter) return false;
    if (typeFilter !== 'All' && l.leaveType !== typeFilter) return false;
    const d = String(l.startDate || '').slice(0, 10);
    if (bounds.start && d < bounds.start) return false;
    if (bounds.end && d > bounds.end) return false;
    if (search.trim()) {
      const s = search.trim().toLowerCase();
      return (
        String(l.name || l.employeeName || l.employeeId?.name || '').toLowerCase().includes(s) ||
        String(l.employeeCode || l.employeeId?.employeeCode || '').toLowerCase().includes(s) ||
        String(l.leaveType || '').toLowerCase().includes(s) ||
        String(l.reason || '').toLowerCase().includes(s)
      );
    }
    return true;
  });

  const pendingCount = filtered.filter((l) => (l.status || 'Pending') === 'Pending').length;
  const approvedCount = filtered.filter((l) => l.status === 'Approved').length;
  const hasActiveFilters =
    statusFilter !== 'All' || typeFilter !== 'All' || datePreset !== 'ALL' || search.trim().length > 0;

  const resetFilters = () => {
    setStatusFilter('All');
    setTypeFilter('All');
    setDatePreset('ALL');
    setSearch('');
  };

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <DateFilterModal
        visible={dateModalOpen}
        onClose={() => setDateModalOpen(false)}
        selected={datePreset}
        onSelect={setDatePreset}
      />

      {/* Curved 3D Hero Header */}
      <LinearGradient colors={['#050F2E', '#0F2557', '#1D4ED8']} style={styles.heroHeader}>
        <View style={styles.topBar}>
          <Pressable
            onPress={() => (navigation.canGoBack() ? navigation.goBack() : null)}
            style={styles.iconBtn}
          >
            <Ionicons name="arrow-back" size={20} color="#FFFFFF" />
          </Pressable>
          <View style={{ flex: 1 }}>
            <Text style={styles.title}>Leaves &amp; Quotas</Text>
            <Text style={styles.sub}>
              {filtered.length} requests • {pendingCount} pending review
            </Text>
          </View>
          <Pressable onPress={() => setDateModalOpen(true)} style={styles.heroDatePill}>
            <Ionicons name="calendar-outline" size={14} color="#FFFFFF" />
            <Text style={styles.heroDateTxt}>{bounds.label}</Text>
          </Pressable>
        </View>

        <View style={styles.heroStatsRow}>
          <View style={styles.heroStat}>
            <Text style={styles.heroStatNum}>{filtered.length}</Text>
            <Text style={styles.heroStatLbl}>Requests</Text>
          </View>
          <View style={styles.heroStat}>
            <Text style={[styles.heroStatNum, { color: '#FDE68A' }]}>{pendingCount}</Text>
            <Text style={styles.heroStatLbl}>Pending</Text>
          </View>
          <View style={styles.heroStat}>
            <Text style={[styles.heroStatNum, { color: '#6EE7B7' }]}>{approvedCount}</Text>
            <Text style={styles.heroStatLbl}>Approved</Text>
          </View>
        </View>
      </LinearGradient>

      <ScrollView
        contentContainerStyle={styles.scroll}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={() => {
              setRefreshing(true);
              loadData();
            }}
          />
        }
      >
        {/* Leave Balance Quotas */}
        <View style={[styles.quotaCard, SHADOWS.card3D]}>
          <View style={styles.sectionHeadRow}>
            <View style={styles.sectionIcon}>
              <Ionicons name="pie-chart-outline" size={15} color={COLORS.royalBlue} />
            </View>
            <Text style={styles.sectionTitle}>Leave Balance Overview</Text>
          </View>
          {buckets.map((b) => {
            const pct = Math.min(100, Math.round((b.val / Math.max(1, b.max)) * 100));
            return (
              <View key={b.short} style={styles.barRow}>
                <Text style={styles.barLabel}>{b.label}</Text>
                <View style={styles.track}>
                  <View style={[styles.fill, { width: `${pct}%`, backgroundColor: b.color }]} />
                </View>
                <Text style={styles.barPct}>
                  {b.val}/{b.max}
                </Text>
              </View>
            );
          })}
        </View>

        <GradientButton3D
          title="+ Apply New Leave"
          onPress={() => navigation.navigate('ApplyLeave')}
          style={{ marginVertical: 14 }}
        />

        {/* Search & Filter Modal Trigger */}
        <View style={[styles.filterPanel, SHADOWS.soft]}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
            <View style={[styles.searchWrap, { flex: 1 }]}>
              <Ionicons name="search" size={16} color={COLORS.textMuted} />
              <TextInput
                style={styles.searchInput}
                placeholder="Search employee, code, type, reason..."
                placeholderTextColor="#94A3B8"
                value={search}
                onChangeText={setSearch}
              />
              {search ? (
                <Pressable onPress={() => setSearch('')} hitSlop={8}>
                  <Ionicons name="close-circle" size={17} color="#94A3B8" />
                </Pressable>
              ) : null}
            </View>
            <Pressable
              onPress={() => setFilterModalOpen(true)}
              style={{
                width: 44,
                height: 44,
                borderRadius: 12,
                alignItems: 'center',
                justifyContent: 'center',
                backgroundColor: (statusFilter !== 'All' || typeFilter !== 'All') ? COLORS.royalBlue : '#EFF6FF',
              }}
            >
              <Ionicons
                name="options-outline"
                size={19}
                color={(statusFilter !== 'All' || typeFilter !== 'All') ? '#FFFFFF' : COLORS.royalBlue}
              />
            </Pressable>
          </View>

          {hasActiveFilters && (
            <View style={styles.activeBar}>
              <Text style={styles.activeBarTxt}>
                Showing {filtered.length} of {leaves.length} requests
              </Text>
              <Pressable onPress={resetFilters} style={styles.resetBtn}>
                <Ionicons name="refresh-outline" size={13} color={COLORS.royalBlue} />
                <Text style={styles.resetTxt}>Reset</Text>
              </Pressable>
            </View>
          )}
        </View>

        <FilterSheetModal
          visible={filterModalOpen}
          title="Filter Leave Requests"
          onClose={() => setFilterModalOpen(false)}
          onReset={resetFilters}
          sections={[
            {
              title: 'Approval Status',
              value: statusFilter,
              onChange: (v) => setStatusFilter(v as any),
              options: [
                { label: 'All', value: 'All' },
                { label: 'Pending', value: 'Pending' },
                { label: 'Approved', value: 'Approved' },
                { label: 'Rejected', value: 'Rejected' },
              ],
            },
            {
              title: 'Leave Category',
              value: typeFilter,
              onChange: setTypeFilter,
              options: [
                { label: 'All Leave Types', value: 'All' },
                ...categories.map((c) => ({ label: c, value: c })),
              ],
            },
          ]}
        />

        {/* Leave List */}
        {loading ? (
          <SkeletonList count={5} />
        ) : filtered.length === 0 ? (
          <View style={[styles.emptyCard, SHADOWS.soft]}>
            <View style={styles.emptyIcon}>
              <Ionicons name="calendar-clear-outline" size={28} color={COLORS.royalBlue} />
            </View>
            <Text style={styles.emptyTitle}>No Leave Requests Found</Text>
            <Text style={styles.emptySub}>
              {hasActiveFilters
                ? 'Try clearing your search or changing the filters above.'
                : 'No leave applications have been submitted yet.'}
            </Text>
          </View>
        ) : (
          filtered.map((item) => {
            const theme = getLeaveTypeStyle(item.leaveType);
            const empName = item.name || item.employeeName || item.employeeId?.name || 'Employee';
            const empCode = item.employeeCode || item.employeeId?.employeeCode;
            return (
              <View key={item._id} style={[styles.leaveCard, SHADOWS.soft]}>
                <View style={styles.leaveTop}>
                  <LinearGradient colors={theme.colors} style={styles.typeIconTile}>
                    <Ionicons name={theme.icon} size={19} color="#FFFFFF" />
                  </LinearGradient>

                  <View style={{ flex: 1 }}>
                    <View style={styles.nameRow}>
                      <Text style={styles.leaveTitle} numberOfLines={1}>
                        {empName}
                      </Text>
                      {empCode ? <Text style={styles.codeBadge}>{empCode}</Text> : null}
                    </View>

                    <View style={styles.metaPillRow}>
                      <View style={[styles.leaveTypeBadge, { backgroundColor: theme.tint }]}>
                        <Text style={[styles.leaveTypeTxt, { color: theme.text }]}>
                          {item.leaveType || 'Leave'}
                        </Text>
                      </View>
                      <View style={styles.daysBadge}>
                        <Text style={styles.daysTxt}>{item.days || 1}d</Text>
                      </View>
                    </View>

                    <View style={styles.dateRow}>
                      <Ionicons name="calendar-outline" size={12} color={COLORS.textMuted} />
                      <Text style={styles.leaveMeta}>
                        {String(item.startDate || '').slice(0, 10)} →{' '}
                        {String(item.endDate || item.startDate || '').slice(0, 10)}
                      </Text>
                    </View>

                    {item.reason ? (
                      <View style={styles.reasonBox}>
                        <Text style={styles.reasonTxt} numberOfLines={2}>
                          {item.reason}
                        </Text>
                      </View>
                    ) : null}
                  </View>

                  <StatusPill
                    label={item.status || 'Pending'}
                    bg={
                      item.status === 'Approved'
                        ? COLORS.emeraldSoft
                        : item.status === 'Rejected'
                          ? COLORS.roseSoft
                          : COLORS.amberSoft
                    }
                    color={
                      item.status === 'Approved'
                        ? COLORS.emerald
                        : item.status === 'Rejected'
                          ? COLORS.rose
                          : COLORS.amber
                    }
                  />
                </View>

                {isAdmin && (item.status || 'Pending') === 'Pending' && (
                  <View style={styles.adminRow}>
                    <Pressable
                      disabled={processingId === item._id}
                      onPress={() => handleDecision(item._id, 'Approved')}
                      style={[styles.miniBtn, { backgroundColor: COLORS.emeraldSoft, opacity: processingId === item._id ? 0.6 : 1 }]}
                    >
                      <Ionicons name="checkmark-circle-outline" size={15} color={COLORS.emerald} />
                      <Text style={[styles.miniTxt, { color: COLORS.emerald }]}>
                        {processingId === item._id ? 'Processing...' : 'Approve'}
                      </Text>
                    </Pressable>
                    <Pressable
                      disabled={processingId === item._id}
                      onPress={() => handleDecision(item._id, 'Rejected')}
                      style={[styles.miniBtn, { backgroundColor: COLORS.roseSoft, opacity: processingId === item._id ? 0.6 : 1 }]}
                    >
                      <Ionicons name="close-circle-outline" size={15} color={COLORS.rose} />
                      <Text style={[styles.miniTxt, { color: COLORS.rose }]}>
                        {processingId === item._id ? 'Processing...' : 'Reject'}
                      </Text>
                    </Pressable>
                  </View>
                )}
              </View>
            );
          })
        )}
      </ScrollView>
      <PrettyAlertModal
        {...alertModal}
        onClose={() => setAlertModal((prev) => ({ ...prev, visible: false }))}
      />
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: '#F4F7FC' },
  heroHeader: {
    paddingTop: 14,
    paddingBottom: 18,
    paddingHorizontal: 16,
    borderBottomLeftRadius: 26,
    borderBottomRightRadius: 26,
  },
  topBar: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  iconBtn: {
    width: 38,
    height: 38,
    borderRadius: 12,
    backgroundColor: 'rgba(255,255,255,0.16)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  title: { fontSize: 19, fontWeight: '800', color: '#FFFFFF' },
  sub: { fontSize: 11.5, color: 'rgba(255,255,255,0.78)', marginTop: 2, fontWeight: '600' },
  heroDatePill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: 'rgba(255,255,255,0.16)',
    paddingHorizontal: 10,
    paddingVertical: 7,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.22)',
  },
  heroDateTxt: { fontSize: 11, fontWeight: '700', color: '#FFFFFF' },
  heroStatsRow: { flexDirection: 'row', gap: 10, marginTop: 14 },
  heroStat: {
    flex: 1,
    backgroundColor: 'rgba(255,255,255,0.12)',
    borderRadius: 14,
    paddingVertical: 9,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.16)',
  },
  heroStatNum: { fontSize: 18, fontWeight: '800', color: '#FFFFFF' },
  heroStatLbl: { fontSize: 10.5, fontWeight: '700', color: 'rgba(255,255,255,0.75)', marginTop: 1 },

  scroll: { padding: 16, paddingBottom: 34 },
  quotaCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    padding: 16,
    gap: 11,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  sectionHeadRow: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 2 },
  sectionIcon: {
    width: 28,
    height: 28,
    borderRadius: 9,
    backgroundColor: '#EFF6FF',
    alignItems: 'center',
    justifyContent: 'center',
  },
  sectionTitle: { fontSize: 13.5, fontWeight: '800', color: '#0F172A' },
  barRow: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  barLabel: { width: 80, fontSize: 12, fontWeight: '700', color: '#334155' },
  track: { flex: 1, height: 9, borderRadius: 5, backgroundColor: '#F1F5F9', overflow: 'hidden' },
  fill: { height: 9, borderRadius: 5 },
  barPct: { width: 42, textAlign: 'right', fontSize: 11.5, fontWeight: '800', color: '#0F172A' },

  filterPanel: {
    backgroundColor: '#FFFFFF',
    borderRadius: 18,
    padding: 12,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    marginBottom: 14,
    gap: 10,
  },
  searchWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 12,
    height: 42,
    borderRadius: 12,
    backgroundColor: '#F8FAFC',
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  searchInput: { flex: 1, fontSize: 13, color: COLORS.text },
  filterRow: { maxHeight: 34 },
  fChip: {
    paddingHorizontal: 13,
    paddingVertical: 6,
    borderRadius: 999,
    backgroundColor: '#F8FAFC',
    borderWidth: 1,
    borderColor: '#E2E8F0',
    marginRight: 8,
  },
  fChipActive: { backgroundColor: COLORS.royalBlue, borderColor: COLORS.royalBlue },
  fTxt: { fontSize: 11.5, fontWeight: '700', color: '#475569' },
  fTxtActive: { color: '#FFFFFF' },

  typeRow: { maxHeight: 32 },
  typeChip: {
    paddingHorizontal: 11,
    paddingVertical: 5,
    borderRadius: 10,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E2E8F0',
    marginRight: 8,
  },
  typeChipActive: { backgroundColor: '#EFF6FF', borderColor: COLORS.royalBlue },
  typeTxt: { fontSize: 11, fontWeight: '700', color: '#64748B' },
  typeTxtActive: { color: COLORS.royalBlue },

  activeBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingTop: 6,
    borderTopWidth: 1,
    borderTopColor: '#F1F5F9',
  },
  activeBarTxt: { fontSize: 11, fontWeight: '600', color: COLORS.textMuted },
  resetBtn: { flexDirection: 'row', alignItems: 'center', gap: 4, paddingHorizontal: 8, paddingVertical: 3 },
  resetTxt: { fontSize: 11.5, fontWeight: '700', color: COLORS.royalBlue },

  emptyCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    padding: 28,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  emptyIcon: {
    width: 54,
    height: 54,
    borderRadius: 18,
    backgroundColor: '#EFF6FF',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 10,
  },
  emptyTitle: { fontSize: 15, fontWeight: '800', color: '#0F172A' },
  emptySub: { fontSize: 12, color: COLORS.textMuted, textAlign: 'center', marginTop: 4 },

  leaveCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 18,
    padding: 14,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  leaveTop: { flexDirection: 'row', alignItems: 'flex-start', gap: 11 },
  typeIconTile: {
    width: 42,
    height: 42,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  nameRow: { flexDirection: 'row', alignItems: 'center', gap: 6, flexWrap: 'wrap' },
  leaveTitle: { fontSize: 14.5, fontWeight: '800', color: '#0F172A', maxWidth: '75%' },
  codeBadge: {
    fontSize: 10,
    fontWeight: '700',
    color: '#475569',
    backgroundColor: '#F1F5F9',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 6,
  },
  metaPillRow: { flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 5 },
  leaveTypeBadge: { paddingHorizontal: 8, paddingVertical: 3, borderRadius: 8 },
  leaveTypeTxt: { fontSize: 10.5, fontWeight: '700' },
  daysBadge: { backgroundColor: '#F1F5F9', paddingHorizontal: 7, paddingVertical: 3, borderRadius: 8 },
  daysTxt: { fontSize: 10.5, fontWeight: '800', color: '#0F172A' },
  dateRow: { flexDirection: 'row', alignItems: 'center', gap: 5, marginTop: 6 },
  leaveMeta: { fontSize: 11.5, color: COLORS.textMuted, fontWeight: '600' },
  reasonBox: {
    marginTop: 7,
    backgroundColor: '#F8FAFC',
    borderRadius: 10,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderLeftWidth: 3,
    borderLeftColor: '#CBD5E1',
  },
  reasonTxt: { fontSize: 11.5, color: '#334155', lineHeight: 16 },
  adminRow: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 12,
    paddingTop: 10,
    borderTopWidth: 1,
    borderTopColor: '#F1F5F9',
  },
  miniBtn: {
    flex: 1,
    flexDirection: 'row',
    gap: 5,
    paddingVertical: 9,
    borderRadius: 11,
    alignItems: 'center',
    justifyContent: 'center',
  },
  miniTxt: { fontSize: 12, fontWeight: '800' },
});
