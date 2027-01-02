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
import { FilterSheetModal } from '../../components/FilterSheetModal';

export const PayrollScreen: React.FC<{ navigation: any }> = ({ navigation }) => {
  const { user, selectedBranchId } = useAuth();
  const isSuperAdmin = user?.role === 'super_admin';
  const isAdmin = isSuperAdmin || user?.role === 'branch_admin';

  const [records, setRecords] = useState<any[]>([]);
  const [statusFilter, setStatusFilter] = useState<'ALL' | 'Paid' | 'Processing'>('ALL');
  const [filterModalOpen, setFilterModalOpen] = useState(false);
  const [datePreset, setDatePreset] = useState<DatePreset>('ALL');
  const [dateModalOpen, setDateModalOpen] = useState(false);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [syncing, setSyncing] = useState(false);
  const [disbursing, setDisbursing] = useState(false);

  const loadPayroll = useCallback(async () => {
    try {
      const q =
        isSuperAdmin && selectedBranchId && selectedBranchId !== 'all'
          ? `?branchId=${selectedBranchId}`
          : '';
      const res = await apiRequest(isAdmin ? `/payroll${q}` : '/payroll/my-payslips');
      setRecords(Array.isArray(res?.data) ? res.data : []);
    } catch {
      setRecords([]);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [isAdmin, isSuperAdmin, selectedBranchId]);

  useEffect(() => {
    loadPayroll();
  }, [loadPayroll]);

  const handleSyncLop = async () => {
    setSyncing(true);
    try {
      const res = await apiRequest('/payroll/recalculate', { method: 'POST', body: {} });
      Alert.alert('Synced', res?.message || 'Attendance & LOP recalculated!');
      await loadPayroll();
    } catch (err: any) {
      Alert.alert('Error', err?.message || 'Unable to sync LOP.');
    } finally {
      setSyncing(false);
    }
  };

  const handleDisburseBatch = () => {
    const count = processingCount;
    if (count === 0) {
      Alert.alert('Nothing Pending', 'No pending salaries to disburse.');
      return;
    }
    Alert.alert(
      'Confirm Salary Disbursement',
      `Mark bank-ready pending salaries as Paid? Employees without bank details or ₹0 net pay will remain in Processing.`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Disburse Now',
          style: 'destructive',
          onPress: async () => {
            setDisbursing(true);
            try {
              const res = await apiRequest('/payroll/disburse', {
                method: 'POST',
                body: {
                  ...(selectedBranchId && selectedBranchId !== 'all' ? { branchId: selectedBranchId } : {}),
                },
              });
              Alert.alert('Disbursed', res?.message || 'Salary batch disbursed!');
              await loadPayroll();
            } catch (err: any) {
              Alert.alert('Error', err?.message || 'Unable to disburse batch.');
            } finally {
              setDisbursing(false);
            }
          },
        },
      ]
    );
  };

  const bounds = getDateRangeBounds(datePreset);
  const filtered = records.filter((r) => {
    const st = r.paymentStatus || 'Processing';
    if (statusFilter !== 'ALL' && st !== statusFilter) return false;
    const d = String(r.paymentDate || r.createdAt || '').slice(0, 10);
    if (bounds.start && d && d < bounds.start) return false;
    if (bounds.end && d && d > bounds.end) return false;
    if (!search.trim()) return true;
    const s = search.trim().toLowerCase();
    return (
      String(r.name || r.employeeName || r.employeeId?.name || '').toLowerCase().includes(s) ||
      String(r.employeeCode || r.employeeId?.employeeCode || '').toLowerCase().includes(s) ||
      String(r.cycleMonth || r.monthYear || '').toLowerCase().includes(s)
    );
  });

  const totalNet = filtered.reduce((s, r) => s + Number(r.netPayable ?? r.netPay ?? 0), 0);
  const totalLop = filtered.reduce((s, r) => s + Number(r.lopDeduction || 0), 0);
  const totalEmi = filtered.reduce((s, r) => s + Number(r.loanEmiDeduction || 0), 0);
  const processingCount = filtered.filter((r) => (r.paymentStatus || 'Processing') !== 'Paid').length;

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <DateFilterModal
        visible={dateModalOpen}
        onClose={() => setDateModalOpen(false)}
        selected={datePreset}
        onSelect={setDatePreset}
      />

      <View style={{ backgroundColor: '#D6E2F7' }}>
        <LinearGradient
          colors={['#050F2E', '#0F2557', '#1D4ED8']}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={{
            paddingTop: 10,
            paddingBottom: 16,
            paddingHorizontal: 16,
            borderBottomLeftRadius: 26,
            borderBottomRightRadius: 26,
            overflow: 'hidden',
          }}
        >
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
            <Pressable
              onPress={() => navigation.goBack()}
              style={{
                width: 40,
                height: 40,
                borderRadius: 13,
                backgroundColor: 'rgba(255,255,255,0.16)',
                borderWidth: 1,
                borderColor: 'rgba(255,255,255,0.26)',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <Ionicons name="arrow-back" size={20} color="#FFFFFF" />
            </Pressable>
            <View style={{ flex: 1 }}>
              <Text style={{ fontSize: 18, fontWeight: '800', color: '#FFFFFF' }}>
                {isAdmin ? 'Payroll & LOP' : 'My Payslips'}
              </Text>
              <Text style={{ fontSize: 11.5, color: '#BFDBFE', fontWeight: '500', marginTop: 1 }}>
                Salary ledger &amp; monthly statements
              </Text>
            </View>
            <Pressable
              onPress={() => setDateModalOpen(true)}
              style={{
                flexDirection: 'row',
                alignItems: 'center',
                gap: 5,
                paddingHorizontal: 11,
                paddingVertical: 8,
                borderRadius: 12,
                backgroundColor: 'rgba(255,255,255,0.16)',
                borderWidth: 1,
                borderColor: 'rgba(255,255,255,0.26)',
              }}
            >
              <Ionicons name="calendar-outline" size={14} color="#FFFFFF" />
              <Text style={{ fontSize: 11, fontWeight: '700', color: '#FFFFFF' }}>{bounds.label}</Text>
            </Pressable>
          </View>
        </LinearGradient>
      </View>

      <ScrollView
        style={{ flex: 1, backgroundColor: '#D6E2F7' }}
        contentContainerStyle={styles.scroll}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={() => {
              setRefreshing(true);
              loadPayroll();
            }}
          />
        }
      >
        {/* KPI Strip */}
        <View style={styles.kpiRow}>
          <View style={[styles.kpiCard, { backgroundColor: '#EFF6FF' }]}>
            <Text style={[styles.kpiNum, { color: COLORS.navy }]}>
              ₹{Math.round(totalNet / 1000)}k
            </Text>
            <Text style={styles.kpiLbl}>Net Payable</Text>
          </View>
          <View style={[styles.kpiCard, { backgroundColor: '#FEF2F2' }]}>
            <Text style={[styles.kpiNum, { color: '#DC2626' }]}>₹{totalLop.toLocaleString('en-IN')}</Text>
            <Text style={styles.kpiLbl}>LOP Ded.</Text>
          </View>
          <View style={[styles.kpiCard, { backgroundColor: '#F3E8FF' }]}>
            <Text style={[styles.kpiNum, { color: COLORS.purple }]}>₹{totalEmi.toLocaleString('en-IN')}</Text>
            <Text style={styles.kpiLbl}>EMI Rec.</Text>
          </View>
        </View>

        {isAdmin && (
          <View style={styles.adminActionRow}>
            <View style={{ flex: 1 }}>
              <GradientButton3D title="Sync LOP" loading={syncing} onPress={handleSyncLop} />
            </View>
            <View style={{ flex: 1 }}>
              <GradientButton3D
                title={`Disburse (${processingCount})`}
                loading={disbursing}
                disabled={processingCount === 0}
                colors={['#7C3AED', '#5B21B6']}
                onPress={handleDisburseBatch}
              />
            </View>
          </View>
        )}

        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10, marginBottom: 12 }}>
          {isAdmin ? (
            <View style={[styles.searchWrap, { flex: 1, marginBottom: 0 }]}>
              <Ionicons name="search" size={17} color={COLORS.textMuted} />
              <TextInput
                style={styles.searchInput}
                placeholder="Search employee, code, or month..."
                placeholderTextColor="#94A3B8"
                value={search}
                onChangeText={setSearch}
              />
            </View>
          ) : (
            <View style={{ flex: 1 }}>
              <Text style={{ fontSize: 13, fontWeight: '700', color: '#475569' }}>
                Payslip History ({filtered.length})
              </Text>
            </View>
          )}
          <Pressable
            onPress={() => setFilterModalOpen(true)}
            style={{
              width: 44,
              height: 44,
              borderRadius: 12,
              alignItems: 'center',
              justifyContent: 'center',
              backgroundColor: statusFilter !== 'ALL' ? COLORS.royalBlue : '#EFF6FF',
            }}
          >
            <Ionicons
              name="options-outline"
              size={19}
              color={statusFilter !== 'ALL' ? '#FFFFFF' : COLORS.royalBlue}
            />
          </Pressable>
        </View>

        <FilterSheetModal
          visible={filterModalOpen}
          title="Filter Payroll Records"
          onClose={() => setFilterModalOpen(false)}
          onReset={() => {
            setStatusFilter('ALL');
            setSearch('');
          }}
          sections={[
            {
              title: 'Disbursement Status',
              value: statusFilter,
              onChange: (v) => setStatusFilter(v as any),
              options: [
                { label: 'All Status', value: 'ALL' },
                { label: 'Paid', value: 'Paid' },
                { label: 'Processing', value: 'Processing' },
              ],
            },
          ]}
        />

        {loading ? (
          <SkeletonList count={5} />
        ) : filtered.map((r) => {
          const net = Number(r.netPayable ?? r.netPay ?? 0);
          const paid = (r.paymentStatus || 'Processing') === 'Paid';
          return (
            <Pressable
              key={r._id}
              onPress={() => navigation.navigate('Payslip', { record: r })}
              style={[styles.rowCard, SHADOWS.soft]}
            >
              <View style={{ flex: 1 }}>
                <Text style={styles.rowName}>{r.name || r.employeeName || r.employeeId?.name || 'Employee'}</Text>
                <Text style={styles.rowSub}>
                  {r.cycleMonth || r.monthYear || ''} • Paid: {r.paidDays ?? 0}d • LOP: {r.lopDays ?? 0}d
                </Text>
              </View>
              <View style={{ alignItems: 'flex-end', gap: 4 }}>
                <Text style={styles.rowAmt}>₹{net.toLocaleString('en-IN')}</Text>
                <StatusPill
                  label={paid ? 'Paid' : (r.paymentStatus === 'On Hold' ? 'On Hold' : 'Queued')}
                  bg={paid ? COLORS.emeraldSoft : (r.paymentStatus === 'On Hold' ? '#FEE2E2' : COLORS.amberSoft)}
                  color={paid ? COLORS.emerald : (r.paymentStatus === 'On Hold' ? '#DC2626' : COLORS.amber)}
                />
              </View>
            </Pressable>
          );
        })}
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: '#050F2E' },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 14,
    paddingVertical: 12,
    backgroundColor: '#FFFFFF',
  },
  backBtn: { width: 36, height: 36, alignItems: 'center', justifyContent: 'center' },
  title: { fontSize: 17, fontWeight: '800', color: '#0F172A' },
  datePill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: '#EFF6FF',
    paddingHorizontal: 9,
    paddingVertical: 6,
    borderRadius: 10,
  },
  datePillTxt: { fontSize: 10.5, fontWeight: '700', color: COLORS.royalBlue },
  scroll: { padding: 16, paddingBottom: 32 },
  kpiRow: { flexDirection: 'row', gap: 8, marginBottom: 12 },
  kpiCard: { flex: 1, borderRadius: 14, paddingVertical: 12, alignItems: 'center' },
  kpiNum: { fontSize: 17, fontWeight: '800' },
  kpiLbl: { fontSize: 10.5, fontWeight: '700', color: COLORS.textMuted, marginTop: 2 },
  adminActionRow: { flexDirection: 'row', gap: 10, marginBottom: 12 },
  searchWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 12,
    height: 42,
    borderRadius: 12,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E2E8F0',
    marginBottom: 10,
  },
  searchInput: { flex: 1, fontSize: 13, color: COLORS.text },
  filterRow: { maxHeight: 36, marginBottom: 10 },
  fChip: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 999,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E2E8F0',
    marginRight: 8,
  },
  fChipActive: { backgroundColor: COLORS.royalBlue, borderColor: COLORS.royalBlue },
  fTxt: { fontSize: 11, fontWeight: '700', color: '#475569' },
  fTxtActive: { color: '#FFFFFF' },
  rowCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    padding: 14,
    marginBottom: 8,
  },
  rowName: { fontSize: 14, fontWeight: '700', color: '#0F172A' },
  rowSub: { fontSize: 11.5, color: COLORS.textMuted, marginTop: 2 },
  rowAmt: { fontSize: 15, fontWeight: '800', color: COLORS.navy },
});
