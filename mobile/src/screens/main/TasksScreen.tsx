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
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { apiRequest } from '../../api/client';
import { useAuth } from '../../context/AuthContext';
import { COLORS, SHADOWS } from '../../theme/theme';
import { GradientButton3D, StatusPill } from '../../components/UI3D';
import { DateFilterModal, DatePreset, getDateRangeBounds } from '../../components/DateFilterModal';
import { SkeletonList } from '../../components/SkeletonLoader';
import { FilterSheetModal } from '../../components/FilterSheetModal';
import { PrettyAlertModal, PrettyAlertState } from '../../components/PrettyAlertModal';

export const TasksScreen: React.FC<{ navigation: any }> = ({ navigation }) => {
  const { user, selectedBranchId } = useAuth();
  const isSuperAdmin = user?.role === 'super_admin';
  const isAdmin = isSuperAdmin || user?.role === 'branch_admin';

  const [tasks, setTasks] = useState<any[]>([]);
  const [teams, setTeams] = useState<any[]>([]);
  const [priorityFilter, setPriorityFilter] = useState<'All' | 'High' | 'Medium' | 'Low'>('All');
  const [statusFilter, setStatusFilter] = useState<'All' | 'In Progress' | 'Under Review' | 'Completed'>('All');
  const [filterModalOpen, setFilterModalOpen] = useState(false);
  const [datePreset, setDatePreset] = useState<DatePreset>('ALL');
  const [dateModalOpen, setDateModalOpen] = useState(false);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const [modalOpen, setModalOpen] = useState(false);
  const [newTitle, setNewTitle] = useState('');
  const [newPriority, setNewPriority] = useState<'High' | 'Medium' | 'Low'>('High');
  const [newDeadline, setNewDeadline] = useState(new Date().toLocaleDateString('en-CA', { timeZone: 'Asia/Kolkata' }));
  const [saving, setSaving] = useState(false);

  const [threadTask, setThreadTask] = useState<any>(null);
  const [threadMsg, setThreadMsg] = useState('');
  const [processingId, setProcessingId] = useState<string | null>(null);
  const [sendingUpdate, setSendingUpdate] = useState(false);
  const [alertModal, setAlertModal] = useState<PrettyAlertState>({ visible: false, title: '', message: '' });

  const loadTasks = useCallback(async () => {
    try {
      const q =
        isSuperAdmin && selectedBranchId && selectedBranchId !== 'all'
          ? `?branchId=${selectedBranchId}`
          : '';
      const [tRes, tmRes] = await Promise.all([
        apiRequest(`/tasks${q}`).catch(() => ({ data: [] })),
        apiRequest(`/teams${q}`).catch(() => ({ data: [] })),
      ]);
      setTasks(Array.isArray(tRes?.data) ? tRes.data : []);
      setTeams(Array.isArray(tmRes?.data) ? tmRes.data : []);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [isSuperAdmin, selectedBranchId]);

  useEffect(() => {
    loadTasks();
  }, [loadTasks]);

  const updateStatus = async (id: string, status: string) => {
    if (processingId) return;
    setProcessingId(id);
    try {
      await apiRequest(`/tasks/${id}/status`, { method: 'PUT', body: { status } });
      await loadTasks();
    } catch (err: any) {
      setAlertModal({ visible: true, variant: 'error', title: 'Update Failed', message: err?.message || 'Unable to update task.', confirmTone: 'danger' });
    } finally {
      setProcessingId(null);
    }
  };

  const handleCreateTask = async () => {
    if (!newTitle.trim()) {
      setAlertModal({ visible: true, variant: 'warning', title: 'Missing Title', message: 'Please enter a task title before assigning.', confirmTone: 'primary' });
      return;
    }
    setSaving(true);
    try {
      await apiRequest('/tasks', {
        method: 'POST',
        body: {
          title: newTitle.trim(),
          priority: newPriority,
          status: 'In Progress',
          deadline: newDeadline,
        },
      });
      setModalOpen(false);
      setNewTitle('');
      loadTasks();
    } catch (err: any) {
      Alert.alert('Error', err?.message || 'Unable to create task.');
    } finally {
      setSaving(false);
    }
  };

  const handleSendUpdate = async () => {
    if (!threadTask || !threadMsg.trim() || sendingUpdate) return;
    setSendingUpdate(true);
    try {
      await apiRequest(`/tasks/${threadTask._id}/updates`, {
        method: 'POST',
        body: { message: threadMsg.trim() },
      });
      setThreadMsg('');
      await loadTasks();
      setThreadTask((prev: any) =>
        prev
          ? {
              ...prev,
              updates: [
                ...(prev.updates || []),
                { authorName: user?.name || 'You', message: threadMsg.trim() },
              ],
            }
          : null
      );
    } catch (err: any) {
      Alert.alert('Error', err?.message || 'Unable to post update.');
    } finally {
      setSendingUpdate(false);
    }
  };

  const bounds = getDateRangeBounds(datePreset);
  const filtered = tasks.filter((t) => {
    if (priorityFilter !== 'All' && (t.priority || 'Medium') !== priorityFilter) return false;
    if (statusFilter !== 'All' && (t.status || 'In Progress') !== statusFilter) return false;
    const d = String(t.deadline || t.createdAt || '').slice(0, 10);
    if (bounds.start && d && d < bounds.start) return false;
    if (bounds.end && d && d > bounds.end) return false;
    if (search.trim()) {
      const q = search.toLowerCase();
      return (
        String(t.title || '').toLowerCase().includes(q) ||
        String(t.assignedTo || '').toLowerCase().includes(q)
      );
    }
    return true;
  });

  const completedCount = filtered.filter((t) => t.status === 'Completed').length;
  const inProgCount = filtered.filter((t) => t.status !== 'Completed').length;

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
              <Text style={{ fontSize: 18, fontWeight: '800', color: '#FFFFFF' }}>Tasks &amp; Teams</Text>
              <Text style={{ fontSize: 11.5, color: '#BFDBFE', fontWeight: '500', marginTop: 1 }}>
                {completedCount} completed • {inProgCount} active
              </Text>
            </View>
            <View style={{ flexDirection: 'row', gap: 8 }}>
              <Pressable
                onPress={() => setDateModalOpen(true)}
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
                <Ionicons name="calendar-outline" size={18} color="#FFFFFF" />
              </Pressable>
              {isAdmin && (
                <Pressable
                  onPress={() => setModalOpen(true)}
                  style={{
                    width: 40,
                    height: 40,
                    borderRadius: 13,
                    backgroundColor: 'rgba(59,130,246,0.6)',
                    borderWidth: 1,
                    borderColor: 'rgba(191,219,254,0.45)',
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}
                >
                  <Ionicons name="add" size={22} color="#FFFFFF" />
                </Pressable>
              )}
            </View>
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
              loadTasks();
            }}
          />
        }
      >
        {/* KPI Strip */}
        <View style={styles.kpiRow}>
          <View style={[styles.kpiCard, { backgroundColor: '#EFF6FF' }]}>
            <Text style={[styles.kpiNum, { color: COLORS.navy }]}>{teams.length}</Text>
            <Text style={styles.kpiLbl}>Teams</Text>
          </View>
          <View style={[styles.kpiCard, { backgroundColor: '#FEF3C7' }]}>
            <Text style={[styles.kpiNum, { color: '#D97706' }]}>{inProgCount}</Text>
            <Text style={styles.kpiLbl}>Active</Text>
          </View>
          <View style={[styles.kpiCard, { backgroundColor: '#ECFDF5' }]}>
            <Text style={[styles.kpiNum, { color: '#059669' }]}>{completedCount}</Text>
            <Text style={styles.kpiLbl}>Done</Text>
          </View>
        </View>

        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10, marginBottom: 12 }}>
          <View style={[styles.searchWrap, { flex: 1, marginBottom: 0 }]}>
            <Ionicons name="search" size={16} color={COLORS.textMuted} />
            <TextInput
              style={styles.searchInput}
              placeholder="Search task title or assignee..."
              placeholderTextColor="#94A3B8"
              value={search}
              onChangeText={setSearch}
            />
          </View>
          <Pressable
            onPress={() => setFilterModalOpen(true)}
            style={{
              width: 44,
              height: 44,
              borderRadius: 12,
              alignItems: 'center',
              justifyContent: 'center',
              backgroundColor: (statusFilter !== 'All' || priorityFilter !== 'All') ? COLORS.royalBlue : '#EFF6FF',
            }}
          >
            <Ionicons
              name="options-outline"
              size={19}
              color={(statusFilter !== 'All' || priorityFilter !== 'All') ? '#FFFFFF' : COLORS.royalBlue}
            />
          </Pressable>
        </View>

        <FilterSheetModal
          visible={filterModalOpen}
          title="Filter Assigned Tasks"
          onClose={() => setFilterModalOpen(false)}
          onReset={() => {
            setStatusFilter('All');
            setPriorityFilter('All');
            setSearch('');
          }}
          sections={[
            {
              title: 'Task Status',
              value: statusFilter,
              onChange: (v) => setStatusFilter(v as any),
              options: [
                { label: 'All', value: 'All' },
                { label: 'In Progress', value: 'In Progress' },
                { label: 'Under Review', value: 'Under Review' },
                { label: 'Completed', value: 'Completed' },
              ],
            },
            {
              title: 'Priority Level',
              value: priorityFilter,
              onChange: (v) => setPriorityFilter(v as any),
              options: [
                { label: 'All Priorities', value: 'All' },
                { label: 'High Priority', value: 'High' },
                { label: 'Medium Priority', value: 'Medium' },
                { label: 'Low Priority', value: 'Low' },
              ],
            },
          ]}
        />

        {loading ? (
          <SkeletonList count={5} />
        ) : filtered.length === 0 ? (
          <View style={[styles.checkCard, SHADOWS.soft]}>
            <Text style={styles.empty}>No tasks match these filters.</Text>
          </View>
        ) : (
          filtered.map((t) => {
            const done = t.status === 'Completed';
            const pColor =
              t.priority === 'High'
                ? '#F43F5E'
                : t.priority === 'Low'
                  ? '#10B981'
                  : '#F59E0B';
            const updatesCount = Array.isArray(t.updates) ? t.updates.length : 0;
            return (
              <View
                key={t._id}
                style={[
                  styles.taskCard,
                  SHADOWS.soft,
                  { borderLeftWidth: 4, borderLeftColor: done ? '#10B981' : pColor },
                ]}
              >
                <Pressable
                  disabled={processingId === t._id}
                  onPress={() => updateStatus(t._id, done ? 'In Progress' : 'Completed')}
                  style={[styles.taskRow, processingId === t._id && { opacity: 0.6 }]}
                >
                  <Ionicons
                    name={done ? 'checkmark-circle' : 'ellipse-outline'}
                    size={24}
                    color={done ? '#10B981' : COLORS.royalBlue}
                  />
                  <View style={{ flex: 1 }}>
                    <Text style={[styles.taskTxt, done && styles.taskDone]} numberOfLines={2}>
                      {t.title}
                    </Text>
                    <View style={{ flexDirection: 'row', alignItems: 'center', flexWrap: 'wrap', gap: 6, marginTop: 6 }}>
                      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4, backgroundColor: '#F1F5F9', paddingHorizontal: 8, paddingVertical: 3, borderRadius: 8 }}>
                        <Ionicons name="person-outline" size={11} color="#475569" />
                        <Text style={{ fontSize: 11, fontWeight: '600', color: '#334155' }}>
                          {t.assignedTo || 'Team'}
                        </Text>
                      </View>
                      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4, backgroundColor: `${pColor}18`, paddingHorizontal: 8, paddingVertical: 3, borderRadius: 8 }}>
                        <View style={{ width: 6, height: 6, borderRadius: 3, backgroundColor: pColor }} />
                        <Text style={{ fontSize: 11, fontWeight: '700', color: pColor }}>
                          {t.priority || 'Medium'}
                        </Text>
                      </View>
                      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}>
                        <Ionicons name="calendar-outline" size={11} color="#64748B" />
                        <Text style={{ fontSize: 11, color: '#64748B', fontWeight: '600' }}>
                          {String(t.deadline || 'Ongoing').slice(0, 10)}
                        </Text>
                      </View>
                    </View>
                  </View>
                  <StatusPill
                    label={t.status || 'In Progress'}
                    bg={done ? COLORS.emeraldSoft : COLORS.amberSoft}
                    color={done ? COLORS.emerald : COLORS.amber}
                  />
                </Pressable>
                <Pressable onPress={() => setThreadTask(t)} style={styles.threadLink}>
                  <Ionicons name="chatbubble-ellipses-outline" size={14} color={COLORS.royalBlue} />
                  <Text style={styles.threadTxt}>
                    Updates &amp; Comments ({updatesCount})
                  </Text>
                  <Ionicons name="chevron-forward" size={14} color={COLORS.royalBlue} style={{ marginLeft: 'auto' }} />
                </Pressable>
              </View>
            );
          })
        )}
      </ScrollView>

      {/* Assign Task Modal */}
      <Modal visible={modalOpen} transparent animationType="slide">
        <View style={styles.modalBg}>
          <View style={styles.modalSheet}>
            <Text style={styles.modalTitle}>Assign New Task</Text>
            <TextInput style={styles.input} placeholder="Task title" value={newTitle} onChangeText={setNewTitle} />
            <TextInput
              style={styles.input}
              placeholder="Deadline (YYYY-MM-DD)"
              value={newDeadline}
              onChangeText={setNewDeadline}
            />
            <View style={styles.pRow}>
              {(['High', 'Medium', 'Low'] as const).map((p) => (
                <Pressable
                  key={p}
                  onPress={() => setNewPriority(p)}
                  style={[styles.pChip, newPriority === p && styles.pChipActive]}
                >
                  <Text style={[styles.pTxt, newPriority === p && styles.pTxtActive]}>{p}</Text>
                </Pressable>
              ))}
            </View>
            <View style={{ flexDirection: 'row', gap: 10 }}>
              <Pressable onPress={() => setModalOpen(false)} style={styles.cancelBtn}>
                <Text style={styles.cancelTxt}>Cancel</Text>
              </Pressable>
              <View style={{ flex: 1 }}>
                <GradientButton3D title="Create Task" loading={saving} onPress={handleCreateTask} />
              </View>
            </View>
          </View>
        </View>
      </Modal>

      {/* Live Task Updates Thread Modal */}
      <Modal visible={Boolean(threadTask)} transparent animationType="slide" onRequestClose={() => setThreadTask(null)}>
        <View style={styles.modalBg}>
          <View style={styles.modalSheet}>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
              <Text style={styles.modalTitle} numberOfLines={1}>{threadTask?.title}</Text>
              <Pressable onPress={() => setThreadTask(null)}>
                <Ionicons name="close" size={22} color={COLORS.textMuted} />
              </Pressable>
            </View>
            <ScrollView style={{ maxHeight: 220 }}>
              {(threadTask?.updates || []).length === 0 ? (
                <Text style={styles.empty}>No updates posted yet.</Text>
              ) : (
                (threadTask?.updates || []).map((u: any, i: number) => (
                  <View key={i} style={styles.updateBubble}>
                    <Text style={styles.updateAuthor}>{u.authorName || 'Member'}</Text>
                    <Text style={styles.updateBody}>{u.message}</Text>
                  </View>
                ))
              )}
            </ScrollView>
            <View style={{ flexDirection: 'row', gap: 8, alignItems: 'center' }}>
              <TextInput
                style={[styles.input, { flex: 1 }]}
                placeholder="Write a progress update..."
                value={threadMsg}
                onChangeText={setThreadMsg}
              />
              <Pressable onPress={handleSendUpdate} style={styles.sendBtn}>
                <Ionicons name="send" size={16} color="#FFFFFF" />
              </Pressable>
            </View>
          </View>
        </View>
      </Modal>
      <PrettyAlertModal
        {...alertModal}
        onClose={() => setAlertModal((prev) => ({ ...prev, visible: false }))}
      />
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
  datePill: {
    width: 36,
    height: 36,
    borderRadius: 11,
    backgroundColor: '#EFF6FF',
    alignItems: 'center',
    justifyContent: 'center',
  },
  addBtn: {
    width: 36,
    height: 36,
    borderRadius: 11,
    backgroundColor: '#EFF6FF',
    alignItems: 'center',
    justifyContent: 'center',
  },
  title: { fontSize: 17, fontWeight: '800', color: '#0F172A' },
  scroll: { padding: 16, gap: 10 },
  kpiRow: { flexDirection: 'row', gap: 8, marginBottom: 4 },
  kpiCard: { flex: 1, borderRadius: 14, paddingVertical: 11, alignItems: 'center' },
  kpiNum: { fontSize: 20, fontWeight: '800' },
  kpiLbl: { fontSize: 10.5, fontWeight: '700', color: COLORS.textMuted, marginTop: 2 },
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
  },
  searchInput: { flex: 1, fontSize: 13, color: COLORS.text },
  filterRow: { maxHeight: 36 },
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
  checkCard: { backgroundColor: '#FFFFFF', borderRadius: 16, padding: 20, alignItems: 'center' },
  empty: { fontSize: 12.5, color: COLORS.textMuted, paddingVertical: 8 },
  taskCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 13,
    borderWidth: 1,
    borderColor: '#F1F5F9',
  },
  taskRow: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  taskTxt: { fontSize: 13.5, fontWeight: '700', color: '#0F172A' },
  taskMeta: { fontSize: 11, color: COLORS.textMuted, marginTop: 2 },
  taskDone: { textDecorationLine: 'line-through', color: COLORS.textMuted },
  threadLink: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginTop: 10,
    paddingTop: 8,
    borderTopWidth: 1,
    borderTopColor: '#F1F5F9',
  },
  threadTxt: { fontSize: 11.5, fontWeight: '700', color: COLORS.royalBlue },
  modalBg: { flex: 1, backgroundColor: 'rgba(15,23,42,0.5)', justifyContent: 'flex-end' },
  modalSheet: { backgroundColor: '#FFFFFF', borderTopLeftRadius: 24, borderTopRightRadius: 24, padding: 20, gap: 12 },
  modalTitle: { fontSize: 17, fontWeight: '800', color: '#0F172A', flex: 1 },
  input: {
    backgroundColor: '#F8FAFC',
    borderWidth: 1,
    borderColor: '#E2E8F0',
    borderRadius: 12,
    paddingHorizontal: 14,
    height: 46,
    fontSize: 14,
  },
  pRow: { flexDirection: 'row', gap: 8 },
  pChip: { flex: 1, paddingVertical: 9, borderRadius: 10, backgroundColor: '#F1F5F9', alignItems: 'center' },
  pChipActive: { backgroundColor: COLORS.royalBlue },
  pTxt: { fontSize: 12, fontWeight: '700', color: '#475569' },
  pTxtActive: { color: '#FFFFFF' },
  cancelBtn: { paddingHorizontal: 18, justifyContent: 'center', borderRadius: 12, backgroundColor: '#F1F5F9' },
  cancelTxt: { fontWeight: '700', color: '#475569' },
  updateBubble: { backgroundColor: '#F8FAFC', borderRadius: 12, padding: 10, marginBottom: 8 },
  updateAuthor: { fontSize: 11, fontWeight: '800', color: COLORS.royalBlue },
  updateBody: { fontSize: 12.5, color: '#0F172A', marginTop: 2 },
  sendBtn: {
    width: 44,
    height: 44,
    borderRadius: 12,
    backgroundColor: COLORS.royalBlue,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
