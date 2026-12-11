import React, { useEffect, useState, useCallback } from 'react';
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
import { Ionicons } from '@expo/vector-icons';
import { apiRequest } from '../../api/client';
import { useAuth } from '../../context/AuthContext';
import { COLORS, SHADOWS } from '../../theme/theme';
import { GradientButton3D, StatusPill } from '../../components/UI3D';

export const RegularizationScreen: React.FC<{ navigation: any }> = ({ navigation }) => {
  const { user, selectedBranchId } = useAuth();
  const isSuperAdmin = user?.role === 'super_admin';
  const isAdmin = isSuperAdmin || user?.role === 'branch_admin';

  const [rows, setRows] = useState<any[]>([]);
  const [refreshing, setRefreshing] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
  const [checkIn, setCheckIn] = useState('09:30 AM');
  const [checkOut, setCheckOut] = useState('06:30 PM');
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
      const regOnly = all.filter(
        (r: any) =>
          r.regularization?.status &&
          r.regularization.status !== 'None'
      );
      setRows(regOnly);
    } finally {
      setRefreshing(false);
    }
  }, [isSuperAdmin, selectedBranchId]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const handleReview = async (id: string, decision: 'Approved' | 'Rejected') => {
    try {
      await apiRequest(`/attendance/${id}/regularize-review`, {
        method: 'PUT',
        body: {
          decision,
          overrideStatus: decision === 'Approved' ? 'Regularized' : undefined,
          reviewRemarks:
            decision === 'Approved' ? 'Verified & Approved via Mobile' : 'Declined by Admin via Mobile',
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
      <View style={styles.header}>
        <Pressable onPress={() => navigation.goBack()} style={styles.backBtn}>
          <Ionicons name="arrow-back" size={22} color="#0F172A" />
        </Pressable>
        <Text style={styles.title}>Regularization</Text>
        {!isSuperAdmin ? (
          <Pressable onPress={() => setModalOpen(true)} style={styles.addBtn}>
            <Ionicons name="add" size={22} color={COLORS.royalBlue} />
          </Pressable>
        ) : (
          <View style={{ width: 38 }} />
        )}
      </View>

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
        {rows.length === 0 ? (
          <View style={[styles.emptyCard, SHADOWS.soft]}>
            <Ionicons name="checkmark-done-circle-outline" size={38} color={COLORS.royalBlue} />
            <Text style={styles.emptyTitle}>No Pending Regularizations</Text>
            <Text style={styles.emptySub}>Tap + above to submit a missed punch or late mark fix.</Text>
          </View>
        ) : (
          rows.map((item) => {
            const regStatus = item.regularization?.status || 'Pending';
            const isSelf = Boolean(user?.employeeCode && item.employeeCode === user.employeeCode);
            const isBranchAdminTarget =
              user?.role === 'branch_admin' && item.applicantRole === 'branch_admin';
            const canReview = isAdmin && regStatus === 'Pending' && !isSelf && !isBranchAdminTarget;
            return (
              <View key={item._id} style={[styles.card, SHADOWS.card3D]}>
                <View style={styles.cardTop}>
                  <Text style={styles.cardTitle}>
                    {item.name || item.employeeName || item.employeeId?.name || 'Employee'}
                  </Text>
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
                <Text style={styles.meta}>
                  {String(item.date || '').slice(0, 10)} • {item.firstIn || item.regularization?.requestedFirstIn || '--'} —{' '}
                  {item.lastOut || item.regularization?.requestedLastOut || '--'}
                </Text>
                {item.regularization?.reason ? (
                  <Text style={styles.reasonTxt}>{item.regularization.reason}</Text>
                ) : null}
                {item.regularization?.reviewRemarks ? (
                  <Text style={[styles.reasonTxt, { color: regStatus === 'Rejected' ? COLORS.rose : COLORS.emerald, marginTop: 4 }]}>
                    Admin Remark: {item.regularization.reviewRemarks}
                    {item.regularization.reviewedBy ? ` (${item.regularization.reviewedBy})` : ''}
                  </Text>
                ) : null}

                {canReview && (
                  <View style={styles.btnRow}>
                    <Pressable
                      onPress={() => handleReview(item._id, 'Approved')}
                      style={[styles.btn, { backgroundColor: COLORS.royalBlue }]}
                    >
                      <Text style={styles.btnTxt}>Approve</Text>
                    </Pressable>
                    <Pressable
                      onPress={() => handleReview(item._id, 'Rejected')}
                      style={[styles.btn, { backgroundColor: COLORS.rose }]}
                    >
                      <Text style={styles.btnTxt}>Reject</Text>
                    </Pressable>
                  </View>
                )}
              </View>
            );
          })
        )}
      </ScrollView>

      <Modal visible={modalOpen} transparent animationType="slide">
        <View style={styles.modalBg}>
          <View style={styles.modalSheet}>
            <Text style={styles.modalTitle}>Request Regularization</Text>
            <TextInput style={styles.input} placeholder="Date (YYYY-MM-DD)" value={date} onChangeText={setDate} />
            <View style={{ flexDirection: 'row', gap: 10 }}>
              <TextInput
                style={[styles.input, { flex: 1, backgroundColor: '#F1F5F9', color: '#64748B' }]}
                placeholder="Check In"
                value={checkIn}
                editable={false}
              />
              <TextInput
                style={[styles.input, { flex: 1, backgroundColor: '#F1F5F9', color: '#64748B' }]}
                placeholder="Check Out"
                value={checkOut}
                editable={false}
              />
            </View>
            <TextInput
              style={[styles.input, { height: 76, textAlignVertical: 'top', paddingTop: 10 }]}
              placeholder="Reason (e.g. Missed punch-out due to client call)"
              multiline
              value={reason}
              onChangeText={setReason}
            />
            <View style={{ flexDirection: 'row', gap: 10 }}>
              <Pressable onPress={() => setModalOpen(false)} style={styles.cancelBtn}>
                <Text style={styles.cancelTxt}>Cancel</Text>
              </Pressable>
              <View style={{ flex: 1 }}>
                <GradientButton3D title="Submit" loading={submitting} onPress={handleSubmitRequest} />
              </View>
            </View>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: '#F8FAFC' },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: '#FFFFFF',
  },
  backBtn: { width: 38, height: 38, alignItems: 'center', justifyContent: 'center' },
  addBtn: {
    width: 38,
    height: 38,
    borderRadius: 12,
    backgroundColor: '#EFF6FF',
    alignItems: 'center',
    justifyContent: 'center',
  },
  title: { fontSize: 18, fontWeight: '800', color: '#0F172A' },
  scroll: { padding: 16, gap: 12 },
  emptyCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 18,
    padding: 28,
    alignItems: 'center',
    gap: 8,
  },
  emptyTitle: { fontSize: 15, fontWeight: '800', color: '#0F172A' },
  emptySub: { fontSize: 12, color: COLORS.textMuted, textAlign: 'center' },
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 18,
    padding: 16,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  cardTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  cardTitle: { fontSize: 15, fontWeight: '800', color: '#0F172A' },
  meta: { fontSize: 12, color: COLORS.textMuted, marginTop: 4 },
  reasonTxt: { fontSize: 12.5, color: '#334155', marginTop: 8 },
  btnRow: { flexDirection: 'row', gap: 10, marginTop: 14 },
  btn: { flex: 1, paddingVertical: 10, borderRadius: 12, alignItems: 'center' },
  btnTxt: { color: '#FFFFFF', fontSize: 13, fontWeight: '700' },
  modalBg: { flex: 1, backgroundColor: 'rgba(15,23,42,0.5)', justifyContent: 'flex-end' },
  modalSheet: {
    backgroundColor: '#FFFFFF',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    padding: 20,
    gap: 12,
  },
  modalTitle: { fontSize: 17, fontWeight: '800', color: '#0F172A' },
  input: {
    backgroundColor: '#F8FAFC',
    borderWidth: 1,
    borderColor: '#E2E8F0',
    borderRadius: 12,
    paddingHorizontal: 14,
    height: 46,
    fontSize: 13.5,
  },
  cancelBtn: {
    paddingHorizontal: 18,
    justifyContent: 'center',
    borderRadius: 12,
    backgroundColor: '#F1F5F9',
  },
  cancelTxt: { fontWeight: '700', color: '#475569' },
});
