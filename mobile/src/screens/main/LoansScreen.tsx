import React, { useEffect, useState, useCallback } from 'react';
import {
  Alert,
  Modal,
  Pressable,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Switch,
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

function getLoanTheme(loanType?: string): {
  icon: keyof typeof Ionicons.glyphMap;
  colors: [string, string];
  tint: string;
  text: string;
} {
  const t = String(loanType || '').toLowerCase();
  if (t.includes('medical') || t.includes('emergency')) {
    return { icon: 'medkit-outline', colors: ['#EC4899', '#BE185D'], tint: '#FDF2F8', text: '#BE185D' };
  }
  if (t.includes('home') || t.includes('house')) {
    return { icon: 'home-outline', colors: ['#8B5CF6', '#6D28D9'], tint: '#F5F3FF', text: '#6D28D9' };
  }
  if (t.includes('education') || t.includes('study')) {
    return { icon: 'school-outline', colors: ['#06B6D4', '#0E7490'], tint: '#ECFEFF', text: '#0E7490' };
  }
  if (t.includes('festival') || t.includes('family')) {
    return { icon: 'sparkles-outline', colors: ['#F59E0B', '#D97706'], tint: '#FFFBEB', text: '#B45309' };
  }
  return { icon: 'wallet-outline', colors: ['#3B82F6', '#1D4ED8'], tint: '#EFF6FF', text: '#1D4ED8' };
}

export const LoansScreen: React.FC<{ navigation: any }> = ({ navigation }) => {
  const { user, selectedBranchId } = useAuth();
  const isSuperAdmin = user?.role === 'super_admin';
  const isAdmin = isSuperAdmin || user?.role === 'branch_admin';

  const [loans, setLoans] = useState<any[]>([]);
  const [policy, setPolicy] = useState<any>({});
  const [statusFilter, setStatusFilter] = useState<'All' | 'Pending' | 'Active' | 'Settled' | 'Rejected'>('All');
  const [categoryFilter, setCategoryFilter] = useState('All');
  const [datePreset, setDatePreset] = useState<DatePreset>('ALL');
  const [dateModalOpen, setDateModalOpen] = useState(false);
  const [filterModalOpen, setFilterModalOpen] = useState(false);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);
  const [amount, setAmount] = useState('30000');
  const [tenure, setTenure] = useState(6);
  const [loanType, setLoanType] = useState('Salary Advance');
  const [submitting, setSubmitting] = useState(false);
  const [processingId, setProcessingId] = useState<string | null>(null);
  const [alertModal, setAlertModal] = useState<PrettyAlertState>({ visible: false, title: '', message: '' });

  const loadData = useCallback(async () => {
    try {
      const q =
        isSuperAdmin && selectedBranchId && selectedBranchId !== 'all'
          ? `?branchId=${selectedBranchId}`
          : '';
      const [lRes, pRes] = await Promise.all([
        apiRequest(`/loans${q}`).catch(() => ({ data: [] })),
        apiRequest('/attendance/policy').catch(() => null),
      ]);
      setLoans(Array.isArray(lRes?.data) ? lRes.data : []);
      const lp = pRes?.data?.loanPolicy || {};
      setPolicy(lp);
      if (Array.isArray(lp.loanCategories) && lp.loanCategories.length > 0) {
        setLoanType(lp.loanCategories[0]);
      }
      if (Array.isArray(lp.allowedTenures) && lp.allowedTenures.length > 0) {
        setTenure(lp.allowedTenures[0]);
      }
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [isSuperAdmin, selectedBranchId]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const categories: string[] =
    Array.isArray(policy?.loanCategories) && policy.loanCategories.length > 0
      ? policy.loanCategories
      : ['Salary Advance', 'Medical / Emergency', 'Personal Loan'];

  const tenures: number[] =
    Array.isArray(policy?.allowedTenures) && policy.allowedTenures.length > 0
      ? policy.allowedTenures
      : [3, 6, 9, 12];

  const handleApply = async () => {
    if (submitting) return;
    const numAmt = Number(amount);
    if (!Number.isFinite(numAmt) || numAmt <= 0) {
      Alert.alert('Validation', 'Please enter a valid principal amount.');
      return;
    }
    setSubmitting(true);
    try {
      await apiRequest('/loans', {
        method: 'POST',
        body: { loanType, principalAmount: numAmt, tenureMonths: tenure },
      });
      setModalOpen(false);
      setAlertModal({
        visible: true,
        variant: 'success',
        title: 'Application Submitted',
        message: 'Your Advance / Loan request has been submitted for approval.',
        confirmTone: 'success',
      });
      loadData();
    } catch (err: any) {
      setAlertModal({
        visible: true,
        variant: 'error',
        title: 'Submission Failed',
        message: err?.message || 'Unable to submit request.',
        confirmTone: 'danger',
      });
    } finally {
      setSubmitting(false);
    }
  };

  const handleReview = async (id: string, status: 'Active' | 'Rejected') => {
    if (processingId) return;
    setProcessingId(id);
    try {
      await apiRequest(`/loans/${id}/status`, { method: 'PUT', body: { status } });
      Alert.alert('Updated', `Loan marked as ${status}.`);
      await loadData();
    } catch (err: any) {
      Alert.alert('Error', err?.message || 'Action failed.');
    } finally {
      setProcessingId(null);
    }
  };

  const handleToggleAutoDeduct = async (loan: any) => {
    if (processingId) return;
    setProcessingId(loan._id);
    try {
      await apiRequest(`/loans/${loan._id}/status`, {
        method: 'PUT',
        body: { autoPayrollDeduct: !loan.autoPayrollDeduct },
      });
      await loadData();
    } catch (err: any) {
      Alert.alert('Error', err?.message || 'Unable to update auto-payroll toggle.');
    } finally {
      setProcessingId(null);
    }
  };

  const bounds = getDateRangeBounds(datePreset);
  const filtered = loans.filter((l) => {
    if (statusFilter !== 'All' && (l.status || 'Pending') !== statusFilter) return false;
    if (categoryFilter !== 'All' && l.loanType !== categoryFilter) return false;
    const d = String(l.disbursedDate || l.createdAt || '').slice(0, 10);
    if (bounds.start && d && d < bounds.start) return false;
    if (bounds.end && d && d > bounds.end) return false;
    if (search.trim()) {
      const s = search.trim().toLowerCase();
      return (
        String(l.name || l.employeeName || l.employeeId?.name || '').toLowerCase().includes(s) ||
        String(l.employeeCode || l.employeeId?.employeeCode || '').toLowerCase().includes(s) ||
        String(l.loanType || '').toLowerCase().includes(s)
      );
    }
    return true;
  });

  const totalDisbursed = filtered
    .filter((l) => l.status === 'Active' || l.status === 'Settled')
    .reduce((sum, l) => sum + Number(l.principalAmount || 0), 0);
  const monthlyEmiTotal = filtered
    .filter((l) => l.status === 'Active')
    .reduce((sum, l) => sum + Number(l.monthlyEMI || l.monthlyEmi || 0), 0);
  const pendingCount = filtered.filter((l) => (l.status || 'Pending') === 'Pending').length;

  const activeFilterCount =
    (statusFilter !== 'All' ? 1 : 0) +
    (categoryFilter !== 'All' ? 1 : 0) +
    (datePreset !== 'ALL' ? 1 : 0);

  const hasActiveFilters = activeFilterCount > 0 || search.trim().length > 0;

  const resetFilters = () => {
    setStatusFilter('All');
    setCategoryFilter('All');
    setDatePreset('ALL');
    setSearch('');
  };

  const estimatedEmi = Math.round(Number(amount || 0) / Math.max(1, tenure));

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <DateFilterModal
        visible={dateModalOpen}
        onClose={() => setDateModalOpen(false)}
        selected={datePreset}
        onSelect={setDatePreset}
      />

      {/* Curved 3D Navy-to-Blue Hero Header */}
      <LinearGradient colors={['#050F2E', '#0F2557', '#1D4ED8']} style={styles.heroHeader}>
        <View style={styles.topBar}>
          <Pressable onPress={() => navigation.goBack()} style={styles.iconBtn}>
            <Ionicons name="arrow-back" size={20} color="#FFFFFF" />
          </Pressable>
          <View style={{ flex: 1 }}>
            <Text style={styles.title}>Loans &amp; Advances</Text>
            <Text style={styles.sub}>
              Welfare ledger • {filtered.length} records
            </Text>
          </View>
          <Pressable onPress={() => setDateModalOpen(true)} style={styles.heroDatePill}>
            <Ionicons name="calendar-outline" size={14} color="#FFFFFF" />
            <Text style={styles.heroDateTxt}>{bounds.label}</Text>
          </Pressable>
        </View>

        <View style={styles.heroStatsRow}>
          <View style={styles.heroStat}>
            <Text style={styles.heroStatNum}>₹{Math.round(totalDisbursed / 1000)}k</Text>
            <Text style={styles.heroStatLbl}>Disbursed</Text>
          </View>
          <View style={styles.heroStat}>
            <Text style={[styles.heroStatNum, { color: '#93C5FD' }]}>
              ₹{monthlyEmiTotal.toLocaleString('en-IN')}
            </Text>
            <Text style={styles.heroStatLbl}>Monthly EMI</Text>
          </View>
          <View style={styles.heroStat}>
            <Text style={[styles.heroStatNum, { color: '#FDE68A' }]}>{pendingCount}</Text>
            <Text style={styles.heroStatLbl}>Pending</Text>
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
        {/* Only Branch Admin & Employee can apply for an Advance / Loan */}
        {!isSuperAdmin && (
          <GradientButton3D
            title="+ Apply Advance / Loan"
            onPress={() => setModalOpen(true)}
            style={{ marginBottom: 14 }}
          />
        )}

        {/* Unified Search + Filter Toolbar */}
        <View style={[styles.filterPanel, SHADOWS.soft]}>
          <View style={styles.searchRow}>
            <View style={styles.searchWrap}>
              <Ionicons name="search" size={16} color={COLORS.textMuted} />
              <TextInput
                style={styles.searchInput}
                placeholder="Search employee, code, category..."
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
              style={[styles.filterIconBtn, activeFilterCount > 0 && styles.filterIconBtnActive]}
            >
              <Ionicons
                name="options-outline"
                size={18}
                color={activeFilterCount > 0 ? '#FFFFFF' : COLORS.royalBlue}
              />
              {activeFilterCount > 0 && (
                <View style={styles.filterBadge}>
                  <Text style={styles.filterBadgeTxt}>{activeFilterCount}</Text>
                </View>
              )}
            </Pressable>
          </View>

          <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.filterRow}>
            {(['All', 'Pending', 'Active', 'Settled', 'Rejected'] as const).map((st) => {
              const active = statusFilter === st;
              return (
                <Pressable
                  key={st}
                  onPress={() => setStatusFilter(st)}
                  style={[styles.fChip, active && styles.fChipActive]}
                >
                  <Text style={[styles.fTxt, active && styles.fTxtActive]}>{st}</Text>
                </Pressable>
              );
            })}
          </ScrollView>

          {hasActiveFilters && (
            <View style={styles.activeBar}>
              <Text style={styles.activeBarTxt}>
                Showing {filtered.length} of {loans.length} records
              </Text>
              <Pressable onPress={resetFilters} style={styles.resetBtn}>
                <Ionicons name="refresh-outline" size={13} color={COLORS.royalBlue} />
                <Text style={styles.resetTxt}>Reset</Text>
              </Pressable>
            </View>
          )}
        </View>

        {/* Loan Cards */}
        {loading ? (
          <SkeletonList count={5} />
        ) : filtered.length === 0 ? (
          <View style={[styles.emptyCard, SHADOWS.soft]}>
            <View style={styles.emptyIcon}>
              <Ionicons name="wallet-outline" size={28} color={COLORS.royalBlue} />
            </View>
            <Text style={styles.emptyTitle}>No Loan Records Found</Text>
            <Text style={styles.emptySub}>
              {hasActiveFilters
                ? 'Try clearing your search or adjusting the filter modal.'
                : 'No salary advances or welfare loans have been requested yet.'}
            </Text>
          </View>
        ) : (
          filtered.map((item) => {
            const theme = getLoanTheme(item.loanType);
            const empName = item.name || item.employeeName || item.employeeId?.name || 'Employee';
            const empCode = item.employeeCode || item.employeeId?.employeeCode;
            const principal = Number(item.principalAmount || 0);
            const emi = Number(item.monthlyEMI || item.monthlyEmi || 0);
            const monthsPaid = Number(item.monthsPaid || 0);
            const totalMonths = Math.max(1, Number(item.tenureMonths || 1));
            const pct = Math.min(100, Math.round((monthsPaid / totalMonths) * 100));

            return (
              <View key={item._id} style={[styles.listCard, SHADOWS.soft]}>
                <View style={styles.listTop}>
                  <LinearGradient colors={theme.colors} style={styles.typeIconTile}>
                    <Ionicons name={theme.icon} size={20} color="#FFFFFF" />
                  </LinearGradient>

                  <View style={{ flex: 1 }}>
                    <View style={styles.nameRow}>
                      <Text style={styles.listTitle} numberOfLines={1}>
                        {empName}
                      </Text>
                      {empCode ? <Text style={styles.codeBadge}>{empCode}</Text> : null}
                    </View>
                    <View style={[styles.catBadge, { backgroundColor: theme.tint }]}>
                      <Text style={[styles.catBadgeTxt, { color: theme.text }]}>
                        {item.loanType || 'Salary Advance'}
                      </Text>
                    </View>
                  </View>

                  <StatusPill
                    label={item.status || 'Pending'}
                    bg={
                      item.status === 'Active' || item.status === 'Settled'
                        ? COLORS.emeraldSoft
                        : item.status === 'Rejected'
                          ? COLORS.roseSoft
                          : COLORS.amberSoft
                    }
                    color={
                      item.status === 'Active' || item.status === 'Settled'
                        ? COLORS.emerald
                        : item.status === 'Rejected'
                          ? COLORS.rose
                          : COLORS.amber
                    }
                  />
                </View>

                <View style={styles.metricsStrip}>
                  <View style={styles.metricCell}>
                    <Text style={styles.metricLbl}>Principal</Text>
                    <Text style={styles.metricVal}>₹{principal.toLocaleString('en-IN')}</Text>
                  </View>
                  <View style={styles.metricDivider} />
                  <View style={styles.metricCell}>
                    <Text style={styles.metricLbl}>Monthly EMI</Text>
                    <Text style={styles.metricVal}>₹{emi.toLocaleString('en-IN')}</Text>
                  </View>
                  <View style={styles.metricDivider} />
                  <View style={styles.metricCell}>
                    <Text style={styles.metricLbl}>Tenure</Text>
                    <Text style={styles.metricVal}>
                      {monthsPaid}/{totalMonths}m
                    </Text>
                  </View>
                </View>

                {(item.status === 'Active' || item.status === 'Settled') && (
                  <View style={styles.progWrap}>
                    <View style={styles.progTrack}>
                      <View style={[styles.progFill, { width: `${pct}%` }]} />
                    </View>
                    <Text style={styles.progTxt}>{pct}%</Text>
                  </View>
                )}

                {isAdmin && (
                  <View style={styles.autoRow}>
                    <Text style={styles.autoTxt}>Auto-Payroll EMI Deduct</Text>
                    <Switch
                      value={Boolean(item.autoPayrollDeduct)}
                      onValueChange={() => handleToggleAutoDeduct(item)}
                      trackColor={{ false: '#CBD5E1', true: COLORS.royalBlue }}
                    />
                  </View>
                )}

                {isAdmin && (item.status || 'Pending') === 'Pending' && (
                  <View style={styles.adminRow}>
                    <Pressable
                      disabled={processingId === item._id}
                      onPress={() => handleReview(item._id, 'Active')}
                      style={[styles.miniBtn, { backgroundColor: COLORS.emeraldSoft, opacity: processingId === item._id ? 0.6 : 1 }]}
                    >
                      <Ionicons name="checkmark-circle-outline" size={15} color={COLORS.emerald} />
                      <Text style={[styles.miniTxt, { color: COLORS.emerald }]}>
                        {processingId === item._id ? 'Processing...' : 'Sanction & Activate'}
                      </Text>
                    </Pressable>
                    <Pressable
                      disabled={processingId === item._id}
                      onPress={() => handleReview(item._id, 'Rejected')}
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

      {/* Stylish Filter Modal */}
      <Modal visible={filterModalOpen} transparent animationType="slide">
        <View style={styles.modalBg}>
          <View style={styles.modalSheet}>
            <View style={styles.sheetHandle} />
            <View style={styles.sheetHeadRow}>
              <View style={styles.sheetIcon}>
                <Ionicons name="options-outline" size={18} color={COLORS.royalBlue} />
              </View>
              <Text style={styles.modalTitle}>Filter Loans &amp; Advances</Text>
              <Pressable onPress={() => setFilterModalOpen(false)} style={styles.closeBtn}>
                <Ionicons name="close" size={18} color="#475569" />
              </Pressable>
            </View>

            <Text style={styles.fieldLabel}>Loan Status</Text>
            <View style={styles.wrapChips}>
              {(['All', 'Pending', 'Active', 'Settled', 'Rejected'] as const).map((st) => {
                const active = statusFilter === st;
                return (
                  <Pressable
                    key={st}
                    onPress={() => setStatusFilter(st)}
                    style={[styles.modalChip, active && styles.modalChipActive]}
                  >
                    <Text style={[styles.modalChipTxt, active && styles.modalChipTxtActive]}>{st}</Text>
                  </Pressable>
                );
              })}
            </View>

            <Text style={styles.fieldLabel}>Loan Category</Text>
            <View style={styles.wrapChips}>
              {['All', ...categories].map((cat) => {
                const active = categoryFilter === cat;
                return (
                  <Pressable
                    key={cat}
                    onPress={() => setCategoryFilter(cat)}
                    style={[styles.modalChip, active && styles.modalChipActive]}
                  >
                    <Text style={[styles.modalChipTxt, active && styles.modalChipTxtActive]}>{cat}</Text>
                  </Pressable>
                );
              })}
            </View>

            <View style={{ flexDirection: 'row', gap: 10, marginTop: 8 }}>
              <Pressable
                onPress={() => {
                  resetFilters();
                  setFilterModalOpen(false);
                }}
                style={styles.cancelBtn}
              >
                <Text style={styles.cancelTxt}>Reset All</Text>
              </Pressable>
              <View style={{ flex: 1 }}>
                <GradientButton3D title="Apply Filters" onPress={() => setFilterModalOpen(false)} />
              </View>
            </View>
          </View>
        </View>
      </Modal>

      {/* Stylish Apply Welfare Advance / Loan Modal (Non-SuperAdmin only) */}
      {!isSuperAdmin && (
        <Modal visible={modalOpen} transparent animationType="slide">
          <View style={styles.modalBg}>
            <View style={styles.modalSheet}>
              <View style={styles.sheetHandle} />
              <View style={styles.sheetHeadRow}>
                <LinearGradient colors={['#3B82F6', '#1D4ED8']} style={styles.sheetGradIcon}>
                  <Ionicons name="cash-outline" size={18} color="#FFFFFF" />
                </LinearGradient>
                <View style={{ flex: 1 }}>
                  <Text style={styles.modalTitle}>Apply Welfare Advance</Text>
                  <Text style={styles.modalSub}>Zero-hassle payroll EMI recovery</Text>
                </View>
                <Pressable onPress={() => setModalOpen(false)} style={styles.closeBtn}>
                  <Ionicons name="close" size={18} color="#475569" />
                </Pressable>
              </View>

              <Text style={styles.fieldLabel}>Select Category</Text>
              <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ maxHeight: 40 }}>
                {categories.map((cat: string) => {
                  const active = loanType === cat;
                  return (
                    <Pressable
                      key={cat}
                      onPress={() => setLoanType(cat)}
                      style={[styles.modalChip, active && styles.modalChipActive, { marginRight: 8 }]}
                    >
                      <Text style={[styles.modalChipTxt, active && styles.modalChipTxtActive]}>{cat}</Text>
                    </Pressable>
                  );
                })}
              </ScrollView>

              <Text style={styles.fieldLabel}>Principal Amount (₹)</Text>
              <View style={styles.amtInputWrap}>
                <Text style={styles.rupeePrefix}>₹</Text>
                <TextInput
                  style={styles.amtInput}
                  keyboardType="numeric"
                  placeholder="30000"
                  placeholderTextColor="#94A3B8"
                  value={amount}
                  onChangeText={setAmount}
                />
              </View>

              <View style={styles.quickAmtRow}>
                {['10000', '25000', '50000', '100000'].map((preset) => (
                  <Pressable
                    key={preset}
                    onPress={() => setAmount(preset)}
                    style={[styles.quickAmtChip, amount === preset && styles.quickAmtChipActive]}
                  >
                    <Text style={[styles.quickAmtTxt, amount === preset && styles.quickAmtTxtActive]}>
                      ₹{Number(preset) / 1000}k
                    </Text>
                  </Pressable>
                ))}
              </View>

              <Text style={styles.fieldLabel}>Repayment Tenure</Text>
              <View style={styles.tenureRow}>
                {tenures.map((t: number) => (
                  <Pressable
                    key={t}
                    onPress={() => setTenure(t)}
                    style={[styles.tChip, tenure === t && styles.tChipActive]}
                  >
                    <Text style={[styles.tTxt, tenure === t && styles.tTxtActive]}>{t} Mo</Text>
                  </Pressable>
                ))}
              </View>

              <View style={styles.emiPreview}>
                <View>
                  <Text style={styles.emiPreviewLbl}>Estimated Monthly EMI</Text>
                  <Text style={styles.emiPreviewSub}>{tenure} monthly installments</Text>
                </View>
                <Text style={styles.emiPreviewVal}>₹{estimatedEmi.toLocaleString('en-IN')}/mo</Text>
              </View>

              <View style={{ flexDirection: 'row', gap: 10, marginTop: 4 }}>
                <Pressable onPress={() => setModalOpen(false)} style={styles.cancelBtn}>
                  <Text style={styles.cancelTxt}>Cancel</Text>
                </Pressable>
                <View style={{ flex: 1 }}>
                  <GradientButton3D title="Submit Application" loading={submitting} onPress={handleApply} />
                </View>
              </View>
            </View>
          </View>
        </Modal>
      )}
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
  heroStatNum: { fontSize: 17, fontWeight: '800', color: '#FFFFFF' },
  heroStatLbl: { fontSize: 10.5, fontWeight: '700', color: 'rgba(255,255,255,0.75)', marginTop: 1 },

  scroll: { padding: 16, paddingBottom: 34 },
  filterPanel: {
    backgroundColor: '#FFFFFF',
    borderRadius: 18,
    padding: 12,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    marginBottom: 14,
    gap: 10,
  },
  searchRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  searchWrap: {
    flex: 1,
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
  filterIconBtn: {
    width: 42,
    height: 42,
    borderRadius: 12,
    backgroundColor: '#EFF6FF',
    borderWidth: 1,
    borderColor: '#BFDBFE',
    alignItems: 'center',
    justifyContent: 'center',
  },
  filterIconBtnActive: { backgroundColor: COLORS.royalBlue, borderColor: COLORS.royalBlue },
  filterBadge: {
    position: 'absolute',
    top: -5,
    right: -5,
    width: 17,
    height: 17,
    borderRadius: 9,
    backgroundColor: '#EF4444',
    alignItems: 'center',
    justifyContent: 'center',
  },
  filterBadgeTxt: { fontSize: 9.5, fontWeight: '800', color: '#FFFFFF' },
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

  listCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 18,
    padding: 14,
    marginBottom: 11,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  listTop: { flexDirection: 'row', alignItems: 'flex-start', gap: 11 },
  typeIconTile: {
    width: 42,
    height: 42,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  nameRow: { flexDirection: 'row', alignItems: 'center', gap: 6, flexWrap: 'wrap' },
  listTitle: { fontSize: 14.5, fontWeight: '800', color: '#0F172A', maxWidth: '72%' },
  codeBadge: {
    fontSize: 10,
    fontWeight: '700',
    color: '#475569',
    backgroundColor: '#F1F5F9',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 6,
  },
  catBadge: { alignSelf: 'flex-start', paddingHorizontal: 8, paddingVertical: 3, borderRadius: 8, marginTop: 4 },
  catBadgeTxt: { fontSize: 10.5, fontWeight: '700' },

  metricsStrip: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F8FAFC',
    borderRadius: 12,
    paddingVertical: 9,
    paddingHorizontal: 10,
    marginTop: 11,
    borderWidth: 1,
    borderColor: '#F1F5F9',
  },
  metricCell: { flex: 1, alignItems: 'center' },
  metricLbl: { fontSize: 10, fontWeight: '600', color: COLORS.textMuted },
  metricVal: { fontSize: 13, fontWeight: '800', color: '#0F172A', marginTop: 1 },
  metricDivider: { width: 1, height: 22, backgroundColor: '#E2E8F0' },

  progWrap: { flexDirection: 'row', alignItems: 'center', gap: 8, marginTop: 10 },
  progTrack: { flex: 1, height: 6, borderRadius: 3, backgroundColor: '#E2E8F0', overflow: 'hidden' },
  progFill: { height: 6, borderRadius: 3, backgroundColor: '#10B981' },
  progTxt: { fontSize: 10.5, fontWeight: '800', color: '#059669' },

  autoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 10,
    paddingTop: 10,
    borderTopWidth: 1,
    borderTopColor: '#F1F5F9',
  },
  autoTxt: { fontSize: 12, fontWeight: '600', color: '#475569' },
  adminRow: { flexDirection: 'row', gap: 10, marginTop: 10 },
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

  modalBg: { flex: 1, backgroundColor: 'rgba(15,23,42,0.52)', justifyContent: 'flex-end' },
  modalSheet: {
    backgroundColor: '#FFFFFF',
    borderTopLeftRadius: 26,
    borderTopRightRadius: 26,
    padding: 20,
    paddingBottom: 28,
    gap: 11,
  },
  sheetHandle: {
    width: 40,
    height: 4,
    borderRadius: 2,
    backgroundColor: '#CBD5E1',
    alignSelf: 'center',
    marginBottom: 4,
  },
  sheetHeadRow: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  sheetIcon: {
    width: 36,
    height: 36,
    borderRadius: 11,
    backgroundColor: '#EFF6FF',
    alignItems: 'center',
    justifyContent: 'center',
  },
  sheetGradIcon: {
    width: 38,
    height: 38,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  modalTitle: { flex: 1, fontSize: 16.5, fontWeight: '800', color: '#0F172A' },
  modalSub: { fontSize: 11.5, color: COLORS.textMuted, fontWeight: '600' },
  closeBtn: {
    width: 32,
    height: 32,
    borderRadius: 10,
    backgroundColor: '#F1F5F9',
    alignItems: 'center',
    justifyContent: 'center',
  },
  fieldLabel: { fontSize: 11.5, fontWeight: '800', color: '#475569', textTransform: 'uppercase', letterSpacing: 0.4 },
  wrapChips: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  modalChip: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 11,
    backgroundColor: '#F8FAFC',
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  modalChipActive: { backgroundColor: COLORS.royalBlue, borderColor: COLORS.royalBlue },
  modalChipTxt: { fontSize: 12, fontWeight: '700', color: '#475569' },
  modalChipTxtActive: { color: '#FFFFFF' },

  amtInputWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F8FAFC',
    borderWidth: 1,
    borderColor: '#E2E8F0',
    borderRadius: 14,
    paddingHorizontal: 14,
    height: 48,
    gap: 6,
  },
  rupeePrefix: { fontSize: 17, fontWeight: '800', color: COLORS.royalBlue },
  amtInput: { flex: 1, fontSize: 16, fontWeight: '800', color: '#0F172A' },
  quickAmtRow: { flexDirection: 'row', gap: 8 },
  quickAmtChip: {
    flex: 1,
    paddingVertical: 7,
    borderRadius: 10,
    backgroundColor: '#F8FAFC',
    borderWidth: 1,
    borderColor: '#E2E8F0',
    alignItems: 'center',
  },
  quickAmtChipActive: { backgroundColor: '#EFF6FF', borderColor: COLORS.royalBlue },
  quickAmtTxt: { fontSize: 11.5, fontWeight: '700', color: '#475569' },
  quickAmtTxtActive: { color: COLORS.royalBlue },

  tenureRow: { flexDirection: 'row', gap: 8 },
  tChip: {
    flex: 1,
    paddingVertical: 10,
    borderRadius: 11,
    backgroundColor: '#F8FAFC',
    borderWidth: 1,
    borderColor: '#E2E8F0',
    alignItems: 'center',
  },
  tChipActive: { backgroundColor: COLORS.royalBlue, borderColor: COLORS.royalBlue },
  tTxt: { fontSize: 12, fontWeight: '700', color: '#475569' },
  tTxtActive: { color: '#FFFFFF' },

  emiPreview: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#EFF6FF',
    borderRadius: 14,
    paddingHorizontal: 14,
    paddingVertical: 11,
    borderWidth: 1,
    borderColor: '#BFDBFE',
  },
  emiPreviewLbl: { fontSize: 12, fontWeight: '800', color: '#0F2557' },
  emiPreviewSub: { fontSize: 10.5, fontWeight: '600', color: '#3B82F6' },
  emiPreviewVal: { fontSize: 16, fontWeight: '800', color: COLORS.royalBlue },

  cancelBtn: {
    paddingHorizontal: 18,
    justifyContent: 'center',
    borderRadius: 12,
    backgroundColor: '#F1F5F9',
  },
  cancelTxt: { fontWeight: '700', color: '#475569' },
});
