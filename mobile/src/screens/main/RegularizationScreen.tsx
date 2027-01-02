import React, { useEffect, useState, useCallback, useMemo } from 'react';
import {
  Alert,
  Modal,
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
import { AnimatedEntry3D, GradientButton3D, Icon3D, StatusPill } from '../../components/UI3D';

type FilterStatus = 'ALL' | 'Pending' | 'Approved' | 'Rejected';

const formatDDMMYY = (iso?: string) => {
  if (!iso) return '--';
  const m = String(iso).slice(0, 10).match(/^(\d{4})-(\d{2})-(\d{2})$/);
  return m ? `${m[3]}/${m[2]}/${m[1].slice(-2)}` : String(iso).slice(0, 10);
};

export const RegularizationScreen: React.FC<{ navigation: any }> = ({ navigation }) => {
  const { user, selectedBranchId } = useAuth();
  const isSuperAdmin = user?.role === 'super_admin';
  const isAdmin = isSuperAdmin || user?.role === 'branch_admin';

  const [rows, setRows] = useState<any[]>([]);
  const [filter, setFilter] = useState<FilterStatus>('ALL');
  const [refreshing, setRefreshing] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);
  const [date, setDate] = useState(new Date().toLocaleDateString('en-CA', { timeZone: 'Asia/Kolkata' }));
  const [checkIn] = useState('09:30 AM');
  const [checkOut] = useState('06:30 PM');
  const [reason, setReason] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const loadData = useCallback(async () => {
    try {
      const q =
        isSuperAdmin && selectedBranchId && selectedBranchId !== 'all'
          ? `?branchId=${selectedBranchId}`
          : '';
      const res = await apiRequest(`/attendance${q}`).catch(() => ({ data: [] }));
      const all = Array.isArray(res?.data) ? res.data : [];
      const regOnly = all
        .filter((r: any) => r.regularization?.status && r.regularization.status !== 'None')
        .sort((a: any, b: any) => {
          const sa = a.regularization?.status === 'Pending' ? 0 : 1;
          const sb = b.regularization?.status === 'Pending' ? 0 : 1;
          if (sa !== sb) return sa - sb;
          return String(b.date || '').localeCompare(String(a.date || ''));
        });
      setRows(regOnly);
    } finally {
      setRefreshing(false);
    }
  }, [isSuperAdmin, selectedBranchId]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const counts = useMemo(() => {
    const pending = rows.filter((r) => (r.regularization?.status || 'Pending') === 'Pending').length;
    const approved = rows.filter((r) => r.regularization?.status === 'Approved').length;
    const rejected = rows.filter((r) => r.regularization?.status === 'Rejected').length;
    return { total: rows.length, pending, approved, rejected };
  }, [rows]);

  const visibleRows = useMemo(
    () =>
      filter === 'ALL'
        ? rows
        : rows.filter((r) => (r.regularization?.status || 'Pending') === filter),
    [rows, filter]
  );

  const handleReview = async (id: string, decision: 'Approved' | 'Rejected') => {
    try {
      await apiRequest(`/attendance/${id}/regularize-review`, {
        method: 'PUT',
        body: {
          decision,
          overrideStatus: decision === 'Approved' ? 'Regularized' : undefined,
          reviewRemarks:
            decision === 'Approved'
              ? 'Verified & Approved via Mobile'
              : 'Declined by Admin via Mobile',
        },
      });
      Alert.alert('Updated', `Regularization ${decision}.`);
      loadData();
    } catch (err: any) {
      Alert.alert('Error', err?.message || 'Unable to review request.');
    }
  };

  const handleSubmitRequest = async () => {
    if (!date || reason.trim().length < 5) {
      Alert.alert('Validation', 'Enter date (YYYY-MM-DD) and justification (at least 5 characters).');
      return;
    }
    setSubmitting(true);
    try {
      await apiRequest('/attendance/regularize', {
        method: 'POST',
        body: {
          date,
          requestedFirstIn: checkIn,
          requestedLastOut: checkOut,
          reason: reason.trim(),
        },
      });
      setModalOpen(false);
      setReason('');
      Alert.alert('Submitted', 'Regularization request sent for approval!');
      loadData();
    } catch (err: any) {
      Alert.alert('Failed', err?.message || 'Unable to submit regularization.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      {/* ---------------- Fixed Gradient Header (Clean bg behind curves — zero black corners!) ---------------- */}
      <View style={{ backgroundColor: '#D6E2F7' }}>
      <LinearGradient
        colors={['#050F2E', '#0F2557', '#1D4ED8']}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={styles.headerBanner}
      >
        <View pointerEvents="none" style={styles.orbTop} />
        <View pointerEvents="none" style={styles.orbBottom} />
        <View style={styles.headerRow}>
          <Pressable onPress={() => navigation.goBack()} style={styles.iconBtn} hitSlop={8}>
            <Ionicons name="arrow-back" size={20} color="#FFFFFF" />
          </Pressable>
          <View style={{ flex: 1 }}>
            <Text style={styles.headerTitle}>Regularization</Text>
            <Text style={styles.headerSub}>Missed punch &amp; late mark corrections</Text>
          </View>
          {!isSuperAdmin ? (
            <Pressable onPress={() => setModalOpen(true)} style={styles.addHeaderBtn} hitSlop={8}>
              <Ionicons name="add" size={22} color="#FFFFFF" />
            </Pressable>
          ) : (
            <View style={{ width: 40 }} />
          )}
        </View>

        {/* 3 Compact Animated 3D Summary Cards */}
        <View style={styles.kpiRow}>
          <View style={styles.kpiGlass}>
            <Icon3D name="hourglass" size={26} delay={0} fallbackColor="#FBBF24" />
            <View>
              <Text style={styles.kpiVal}>{counts.pending}</Text>
              <Text style={styles.kpiLbl}>Pending</Text>
            </View>
          </View>
          <View style={styles.kpiGlass}>
            <Icon3D name="check" size={26} delay={160} fallbackColor="#34D399" />
            <View>
              <Text style={styles.kpiVal}>{counts.approved}</Text>
              <Text style={styles.kpiLbl}>Approved</Text>
            </View>
          </View>
          <View style={styles.kpiGlass}>
            <Icon3D name="shield" size={26} delay={320} fallbackColor="#F87171" />
            <View>
              <Text style={styles.kpiVal}>{counts.rejected}</Text>
              <Text style={styles.kpiLbl}>Rejected</Text>
            </View>
          </View>
        </View>
      </LinearGradient>
      </View>

      {/* ---------------- Filter Tabs ---------------- */}
      <View style={styles.filterWrap}>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.filterRow}>
          {(['ALL', 'Pending', 'Approved', 'Rejected'] as FilterStatus[]).map((st) => {
            const active = filter === st;
            const count =
              st === 'ALL'
                ? counts.total
                : st === 'Pending'
                ? counts.pending
                : st === 'Approved'
                ? counts.approved
                : counts.rejected;
            return (
              <Pressable
                key={st}
                onPress={() => setFilter(st)}
                style={[styles.filterPill, active && styles.filterPillActive]}
              >
                <Text style={[styles.filterTxt, active && styles.filterTxtActive]}>
                  {st === 'ALL' ? 'All' : st} ({count})
                </Text>
              </Pressable>
            );
          })}
        </ScrollView>
      </View>

      {/* ---------------- Scrollable Requests List ---------------- */}
      <ScrollView
        style={{ flex: 1, backgroundColor: '#D6E2F7' }}
        contentContainerStyle={styles.scroll}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            tintColor="#2563EB"
            colors={['#2563EB']}
            onRefresh={() => {
              setRefreshing(true);
              loadData();
            }}
          />
        }
      >
        {visibleRows.length === 0 ? (
          <AnimatedEntry3D delay={60}>
            <View style={[styles.emptyCard, SHADOWS.soft]}>
              <Icon3D name="check" size={52} fallbackColor={COLORS.royalBlue} />
              <Text style={styles.emptyTitle}>
                {filter === 'ALL' ? 'No Regularization Requests' : `No ${filter} Requests`}
              </Text>
              <Text style={styles.emptySub}>
                {!isSuperAdmin
                  ? 'Tap the + button above to submit a missed punch or late mark fix.'
                  : 'All caught up! Any new employee request will appear here.'}
              </Text>
            </View>
          </AnimatedEntry3D>
        ) : (
          visibleRows.map((item, idx) => {
            const regStatus = item.regularization?.status || 'Pending';
            const isSelf = Boolean(user?.employeeCode && item.employeeCode === user.employeeCode);
            const isBranchAdminTarget =
              user?.role === 'branch_admin' && item.applicantRole === 'branch_admin';
            const canReview = isAdmin && regStatus === 'Pending' && !isSelf && !isBranchAdminTarget;

            const iconName =
              regStatus === 'Approved'
                ? 'check'
                : regStatus === 'Rejected'
                ? 'shield'
                : 'clock';
            const iconTint =
              regStatus === 'Approved'
                ? '#ECFDF5'
                : regStatus === 'Rejected'
                ? '#FEF2F2'
                : '#FFFBEB';

            return (
              <AnimatedEntry3D key={item._id} delay={Math.min(idx * 55, 320)}>
                <View style={[styles.card, SHADOWS.card3D]}>
                  <View style={styles.cardTop}>
                    <View style={[styles.cardIconBox, { backgroundColor: iconTint }]}>
                      <Icon3D name={iconName} size={26} delay={idx * 120} />
                    </View>
                    <View style={{ flex: 1 }}>
                      <Text style={styles.cardTitle} numberOfLines={1}>
                        {item.name || item.employeeName || item.employeeId?.name || 'Employee'}
                      </Text>
                      <Text style={styles.cardCode} numberOfLines={1}>
                        {item.employeeCode || 'EMP'} • {formatDDMMYY(item.date)}
                      </Text>
                    </View>
                    <StatusPill
                      label={regStatus}
                      bg={
                        regStatus === 'Approved'
                          ? COLORS.emeraldSoft
                          : regStatus === 'Rejected'
                          ? COLORS.roseSoft
                          : COLORS.amberSoft
                      }
                      color={
                        regStatus === 'Approved'
                          ? COLORS.emerald
                          : regStatus === 'Rejected'
                          ? COLORS.rose
                          : COLORS.amber
                      }
                    />
                  </View>

                  <View style={styles.timeStrip}>
                    <View style={styles.timeItem}>
                      <Ionicons name="log-in-outline" size={14} color="#059669" />
                      <Text style={styles.timeTxt}>
                        In: <Text style={styles.timeStrong}>{item.firstIn || item.regularization?.requestedFirstIn || '--'}</Text>
                      </Text>
                    </View>
                    <View style={styles.timeDivider} />
                    <View style={styles.timeItem}>
                      <Ionicons name="log-out-outline" size={14} color="#DC2626" />
                      <Text style={styles.timeTxt}>
                        Out: <Text style={styles.timeStrong}>{item.lastOut || item.regularization?.requestedLastOut || '--'}</Text>
                      </Text>
                    </View>
                  </View>

                  {item.regularization?.reason ? (
                    <View style={styles.reasonBox}>
                      <Text style={styles.reasonLbl}>JUSTIFICATION</Text>
                      <Text style={styles.reasonTxt}>{item.regularization.reason}</Text>
                    </View>
                  ) : null}

                  {item.regularization?.reviewRemarks ? (
                    <View
                      style={[
                        styles.remarkBox,
                        {
                          backgroundColor: regStatus === 'Rejected' ? '#FEF2F2' : '#ECFDF5',
                          borderColor: regStatus === 'Rejected' ? '#FECACA' : '#A7F3D0',
                        },
                      ]}
                    >
                      <Text
                        style={[
                          styles.reasonLbl,
                          { color: regStatus === 'Rejected' ? '#B91C1C' : '#047857' },
                        ]}
                      >
                        ADMIN REMARK
                        {item.regularization.reviewedBy ? ` • ${item.regularization.reviewedBy}` : ''}
                      </Text>
                      <Text
                        style={[
                          styles.reasonTxt,
                          { color: regStatus === 'Rejected' ? '#991B1B' : '#065F46' },
                        ]}
                      >
                        {item.regularization.reviewRemarks}
                      </Text>
                    </View>
                  ) : null}

                  {canReview && (
                    <View style={styles.btnRow}>
                      <Pressable
                        onPress={() => handleReview(item._id, 'Approved')}
                        style={[styles.actionBtn, { backgroundColor: '#059669' }]}
                      >
                        <Ionicons name="checkmark-circle" size={16} color="#FFFFFF" />
                        <Text style={styles.btnTxt}>Approve</Text>
                      </Pressable>
                      <Pressable
                        onPress={() => handleReview(item._id, 'Rejected')}
                        style={[styles.actionBtn, { backgroundColor: '#DC2626' }]}
                      >
                        <Ionicons name="close-circle" size={16} color="#FFFFFF" />
                        <Text style={styles.btnTxt}>Reject</Text>
                      </Pressable>
                    </View>
                  )}
                </View>
              </AnimatedEntry3D>
            );
          })
        )}
      </ScrollView>

      {/* ---------------- Submit Request Modal ---------------- */}
      <Modal visible={modalOpen} transparent animationType="slide" onRequestClose={() => setModalOpen(false)}>
        <View style={styles.modalBg}>
          <View style={styles.modalSheet}>
            <View style={styles.modalHead}>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
                <Icon3D name="clock" size={32} />
                <View>
                  <Text style={styles.modalTitle}>Request Regularization</Text>
                  <Text style={styles.modalSub}>Submit justification for admin review</Text>
                </View>
              </View>
              <Pressable onPress={() => setModalOpen(false)} style={styles.closeBtn}>
                <Ionicons name="close" size={20} color="#475569" />
              </Pressable>
            </View>

            <Text style={styles.fieldLbl}>DATE (YYYY-MM-DD)</Text>
            <TextInput
              style={styles.input}
              placeholder="YYYY-MM-DD"
              value={date}
              onChangeText={setDate}
            />

            <View style={{ flexDirection: 'row', gap: 10 }}>
              <View style={{ flex: 1 }}>
                <Text style={styles.fieldLbl}>CHECK IN (FIXED)</Text>
                <TextInput
                  style={[styles.input, styles.inputDisabled]}
                  value={checkIn}
                  editable={false}
                />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={styles.fieldLbl}>CHECK OUT (FIXED)</Text>
                <TextInput
                  style={[styles.input, styles.inputDisabled]}
                  value={checkOut}
                  editable={false}
                />
              </View>
            </View>

            <Text style={styles.fieldLbl}>JUSTIFICATION *</Text>
            <TextInput
              style={[styles.input, { height: 86, textAlignVertical: 'top', paddingTop: 12 }]}
              placeholder="e.g. Missed punch-out due to client call"
              multiline
              value={reason}
              onChangeText={setReason}
            />

            <View style={{ flexDirection: 'row', gap: 10, marginTop: 4 }}>
              <Pressable onPress={() => setModalOpen(false)} style={styles.cancelBtn}>
                <Text style={styles.cancelTxt}>Cancel</Text>
              </Pressable>
              <View style={{ flex: 1 }}>
                <GradientButton3D
                  title="Submit Request"
                  icon="send"
                  loading={submitting}
                  onPress={handleSubmitRequest}
                />
              </View>
            </View>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: '#050F2E' },
  headerBanner: {
    paddingTop: 10,
    paddingBottom: 16,
    paddingHorizontal: 16,
    borderBottomLeftRadius: 26,
    borderBottomRightRadius: 26,
    overflow: 'hidden',
  },
  orbTop: {
    position: 'absolute',
    top: -45,
    right: -35,
    width: 150,
    height: 150,
    borderRadius: 75,
    backgroundColor: 'rgba(96,165,250,0.18)',
  },
  orbBottom: {
    position: 'absolute',
    bottom: -40,
    left: -30,
    width: 120,
    height: 120,
    borderRadius: 60,
    backgroundColor: 'rgba(59,130,246,0.15)',
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginBottom: 14,
  },
  iconBtn: {
    width: 40,
    height: 40,
    borderRadius: 13,
    backgroundColor: 'rgba(255,255,255,0.15)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.25)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  addHeaderBtn: {
    width: 40,
    height: 40,
    borderRadius: 13,
    backgroundColor: 'rgba(59,130,246,0.55)',
    borderWidth: 1,
    borderColor: 'rgba(191,219,254,0.45)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerTitle: { fontSize: 18, fontWeight: '800', color: '#FFFFFF', letterSpacing: -0.2 },
  headerSub: { fontSize: 11.5, color: '#BFDBFE', fontWeight: '500', marginTop: 1 },
  kpiRow: { flexDirection: 'row', gap: 8 },
  kpiGlass: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: 'rgba(255,255,255,0.13)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.2)',
    borderRadius: 15,
    paddingVertical: 10,
    paddingHorizontal: 10,
  },
  kpiVal: { fontSize: 16, fontWeight: '800', color: '#FFFFFF', lineHeight: 18 },
  kpiLbl: { fontSize: 10, fontWeight: '600', color: '#DBEAFE' },

  filterWrap: {
    backgroundColor: '#D6E2F7',
    paddingTop: 12,
    paddingBottom: 6,
  },
  filterRow: { paddingHorizontal: 16, gap: 8 },
  filterPill: {
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: 999,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  filterPillActive: {
    backgroundColor: '#1D4ED8',
    borderColor: '#1D4ED8',
  },
  filterTxt: { fontSize: 12, fontWeight: '700', color: '#475569' },
  filterTxtActive: { color: '#FFFFFF' },

  scroll: { padding: 16, paddingTop: 10, gap: 12, paddingBottom: 32 },
  emptyCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 22,
    padding: 32,
    alignItems: 'center',
    gap: 8,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  emptyTitle: { fontSize: 15.5, fontWeight: '800', color: '#0F172A', marginTop: 6 },
  emptySub: { fontSize: 12.5, color: COLORS.textMuted, textAlign: 'center', lineHeight: 18 },

  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    padding: 15,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    gap: 10,
  },
  cardTop: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  cardIconBox: {
    width: 40,
    height: 40,
    borderRadius: 13,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cardTitle: { fontSize: 14.5, fontWeight: '800', color: '#0F172A' },
  cardCode: { fontSize: 11.5, color: '#64748B', fontWeight: '600', marginTop: 1 },

  timeStrip: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F8FAFC',
    borderRadius: 12,
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  timeItem: { flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 5 },
  timeDivider: { width: 1, height: 16, backgroundColor: '#CBD5E1' },
  timeTxt: { fontSize: 12, color: '#64748B', fontWeight: '600' },
  timeStrong: { color: '#0F172A', fontWeight: '800' },

  reasonBox: {
    backgroundColor: '#F8FAFC',
    borderRadius: 12,
    padding: 10,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  remarkBox: {
    borderRadius: 12,
    padding: 10,
    borderWidth: 1,
  },
  reasonLbl: {
    fontSize: 9.5,
    fontWeight: '800',
    letterSpacing: 0.6,
    color: '#64748B',
    marginBottom: 3,
  },
  reasonTxt: { fontSize: 12.5, color: '#334155', lineHeight: 17 },

  btnRow: { flexDirection: 'row', gap: 10, marginTop: 2 },
  actionBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: 11,
    borderRadius: 12,
  },
  btnTxt: { color: '#FFFFFF', fontSize: 13, fontWeight: '700' },

  modalBg: { flex: 1, backgroundColor: 'rgba(15,23,42,0.55)', justifyContent: 'flex-end' },
  modalSheet: {
    backgroundColor: '#FFFFFF',
    borderTopLeftRadius: 26,
    borderTopRightRadius: 26,
    padding: 20,
    gap: 10,
  },
  modalHead: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 6,
  },
  modalTitle: { fontSize: 17, fontWeight: '800', color: '#0F172A' },
  modalSub: { fontSize: 11.5, color: '#64748B' },
  closeBtn: {
    width: 34,
    height: 34,
    borderRadius: 10,
    backgroundColor: '#F1F5F9',
    alignItems: 'center',
    justifyContent: 'center',
  },
  fieldLbl: { fontSize: 10, fontWeight: '800', color: '#64748B', letterSpacing: 0.5, marginTop: 2 },
  input: {
    backgroundColor: '#F8FAFC',
    borderWidth: 1,
    borderColor: '#E2E8F0',
    borderRadius: 12,
    paddingHorizontal: 14,
    height: 46,
    fontSize: 13.5,
    color: '#0F172A',
  },
  inputDisabled: {
    backgroundColor: '#F1F5F9',
    color: '#64748B',
  },
  cancelBtn: {
    paddingHorizontal: 18,
    justifyContent: 'center',
    borderRadius: 12,
    backgroundColor: '#F1F5F9',
  },
  cancelTxt: { fontWeight: '700', color: '#475569' },
});
