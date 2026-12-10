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
import { SkeletonList } from '../../components/SkeletonLoader';

interface FestivalTheme {
  icon: keyof typeof Ionicons.glyphMap;
  colors: [string, string];
  tag: string;
}

function getFestivalTheme(name = '', type = ''): FestivalTheme {
  const s = `${name} ${type}`.toLowerCase();
  if (s.includes('republic') || s.includes('independence') || s.includes('gandhi')) {
    return { icon: 'flag', colors: ['#F97316', '#16A34A'], tag: 'National Pride' };
  }
  if (s.includes('diwali') || s.includes('deepavali') || s.includes('dussehra')) {
    return { icon: 'sparkles', colors: ['#F59E0B', '#B45309'], tag: 'Festival of Lights' };
  }
  if (s.includes('holi')) {
    return { icon: 'color-palette', colors: ['#EC4899', '#8B5CF6'], tag: 'Festival of Colors' };
  }
  if (s.includes('eid') || s.includes('ramzan') || s.includes('bakrid')) {
    return { icon: 'moon', colors: ['#10B981', '#047857'], tag: 'Crescent Celebration' };
  }
  if (s.includes('christmas') || s.includes('xmas')) {
    return { icon: 'gift', colors: ['#EF4444', '#B91C1C'], tag: 'Winter Fest' };
  }
  if (s.includes('new year')) {
    return { icon: 'star', colors: ['#3B82F6', '#1D4ED8'], tag: 'New Year' };
  }
  return { icon: 'sunny', colors: ['#2563EB', '#1E3A8A'], tag: type || 'Company Holiday' };
}

export const HolidaysScreen: React.FC<{ navigation: any }> = ({ navigation }) => {
  const { user, selectedBranchId } = useAuth();
  const isSuperAdmin = user?.role === 'super_admin';
  const isAdmin = isSuperAdmin || user?.role === 'branch_admin';

  const [holidays, setHolidays] = useState<any[]>([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [name, setName] = useState('');
  const [isoDate, setIsoDate] = useState(new Date().toISOString().slice(0, 10));
  const [type, setType] = useState(user?.role === 'branch_admin' ? 'Regional State' : 'Gazetted National');
  const [saving, setSaving] = useState(false);

  const loadHolidays = useCallback(async () => {
    try {
      const bId = isSuperAdmin ? selectedBranchId : user?.branchId || 'all';
      const params: string[] = [];
      if (bId && bId !== 'all') params.push(`branchId=${bId}`);
      if (!isAdmin) params.push('onlyConfirmed=true');
      const q = params.length > 0 ? `?${params.join('&')}` : '';
      const res = await apiRequest(`/holidays${q}`);
      setHolidays(Array.isArray(res?.data) ? res.data : []);
    } catch {
      setHolidays([]);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [isSuperAdmin, isAdmin, selectedBranchId, user?.branchId]);

  useEffect(() => {
    loadHolidays();
  }, [loadHolidays]);

  const openEdit = (h: any) => {
    setEditingId(h._id || h.id);
    setName(h.name || '');
    setIsoDate(h.isoDate || new Date().toISOString().slice(0, 10));
    setType(h.type || 'Regional State');
    setModalOpen(true);
  };

  const handleSave = async () => {
    if (!name.trim() || !/^\d{4}-\d{2}-\d{2}$/.test(isoDate.trim())) {
      Alert.alert('Validation', 'Holiday name and valid YYYY-MM-DD date are required.');
      return;
    }
    setSaving(true);
    try {
      if (editingId) {
        await apiRequest(`/holidays/${editingId}`, {
          method: 'PUT',
          body: { name: name.trim(), isoDate: isoDate.trim(), type },
        });
      } else {
        await apiRequest('/holidays', {
          method: 'POST',
          body: { name: name.trim(), isoDate: isoDate.trim(), type },
        });
      }
      setModalOpen(false);
      setEditingId(null);
      setName('');
      loadHolidays();
    } catch (err: any) {
      Alert.alert('Error', err?.message || 'Unable to save holiday.');
    } finally {
      setSaving(false);
    }
  };

  const handleConfirm = async (h: any, decision: 'Confirmed' | 'Cancelled') => {
    try {
      await apiRequest(`/holidays/${h._id || h.id}/confirm`, {
        method: 'PATCH',
        body: { decision },
      });
      loadHolidays();
    } catch (err: any) {
      Alert.alert('Error', err?.message || 'Unable to update confirmation.');
    }
  };

  const filtered = holidays.filter((h) => {
    if (!search.trim()) return true;
    const q = search.trim().toLowerCase();
    return (
      String(h.name || '').toLowerCase().includes(q) ||
      String(h.monthShort || '').toLowerCase().includes(q) ||
      String(h.type || '').toLowerCase().includes(q)
    );
  });

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <LinearGradient colors={['#050F2E', '#0F2557', '#1D4ED8']} style={styles.heroHeader}>
        <View style={styles.topBar}>
          <Pressable onPress={() => navigation.goBack()} style={styles.iconBtn}>
            <Ionicons name="arrow-back" size={20} color="#FFFFFF" />
          </Pressable>
          <View style={{ flex: 1 }}>
            <Text style={styles.title}>Holiday Calendar</Text>
            <Text style={styles.sub}>{filtered.length} upcoming &amp; annual celebrations</Text>
          </View>
          {isAdmin && (
            <Pressable onPress={() => setModalOpen(true)} style={styles.iconBtn}>
              <Ionicons name="add" size={22} color="#FFFFFF" />
            </Pressable>
          )}
        </View>
      </LinearGradient>

      <View style={styles.searchWrap}>
        <Ionicons name="search" size={16} color={COLORS.textMuted} />
        <TextInput
          style={styles.searchInput}
          placeholder="Search festival, month, or type..."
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

      <ScrollView
        contentContainerStyle={{ padding: 16, gap: 12, paddingBottom: 32 }}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={() => {
              setRefreshing(true);
              loadHolidays();
            }}
          />
        }
      >
        {loading ? (
          <SkeletonList count={6} />
        ) : (
          filtered.map((h) => {
            const theme = getFestivalTheme(h.name, h.type);
            return (
              <View key={h._id} style={[styles.card, SHADOWS.soft]}>
                <LinearGradient colors={theme.colors} style={[styles.festTile, SHADOWS.soft]}>
                  <Ionicons name={theme.icon} size={24} color="#FFFFFF" />
                  <Text style={styles.tileMonth}>{String(h.monthShort || 'HOL').toUpperCase()}</Text>
                </LinearGradient>

                <View style={{ flex: 1 }}>
                  <Text style={styles.name}>{h.name}</Text>
                  <Text style={styles.festTag}>{theme.tag}</Text>
                  <View style={styles.tagRow}>
                    <StatusPill label={`${h.date} ${h.monthShort}`} bg="#EFF6FF" color={COLORS.royalBlue} />
                    <StatusPill label={h.branches || 'All Branches'} bg="#ECFDF5" color="#059669" />
                  </View>
                </View>

                <View style={styles.dayBadge}>
                  <Text style={styles.dayNum}>{String(h.date || '').split(' ')[0]}</Text>
                  <Text style={styles.daySub}>{h.day ? String(h.day).slice(0, 3) : 'DAY'}</Text>
                  {isAdmin && (isSuperAdmin || h.branchId === user?.branchId) ? (
                    <Pressable onPress={() => openEdit(h)} style={{ marginTop: 4 }} hitSlop={6}>
                      <Ionicons name="create-outline" size={16} color={COLORS.royalBlue} />
                    </Pressable>
                  ) : null}
                </View>
                {isAdmin && h.approvalStatus === 'Pending_Review' ? (
                  <View style={{ position: 'absolute', bottom: 8, right: 12, flexDirection: 'row', gap: 6 }}>
                    <Pressable
                      onPress={() => handleConfirm(h, 'Confirmed')}
                      style={{ backgroundColor: '#10B981', paddingHorizontal: 8, paddingVertical: 3, borderRadius: 8 }}
                    >
                      <Text style={{ fontSize: 10, fontWeight: '700', color: '#FFFFFF' }}>Agree</Text>
                    </Pressable>
                    <Pressable
                      onPress={() => handleConfirm(h, 'Cancelled')}
                      style={{ backgroundColor: '#F43F5E', paddingHorizontal: 8, paddingVertical: 3, borderRadius: 8 }}
                    >
                      <Text style={{ fontSize: 10, fontWeight: '700', color: '#FFFFFF' }}>Cancel</Text>
                    </Pressable>
                  </View>
                ) : null}
              </View>
            );
          })
        )}
      </ScrollView>

      <Modal visible={modalOpen} transparent animationType="slide">
        <View style={styles.modalBg}>
          <View style={styles.modalSheet}>
            <Text style={styles.modalTitle}>{editingId ? 'Edit Holiday' : 'Add Company Holiday'}</Text>
            <TextInput style={styles.input} placeholder="Holiday Name" value={name} onChangeText={setName} />
            <TextInput style={styles.input} placeholder="Date (YYYY-MM-DD)" value={isoDate} onChangeText={setIsoDate} />
            <TextInput style={styles.input} placeholder="Type (Gazetted National / Regional State)" value={type} onChangeText={setType} />
            <View style={{ flexDirection: 'row', gap: 10 }}>
              <Pressable
                onPress={() => {
                  setModalOpen(false);
                  setEditingId(null);
                }}
                style={styles.cancelBtn}
              >
                <Text style={styles.cancelTxt}>Cancel</Text>
              </Pressable>
              <View style={{ flex: 1 }}>
                <GradientButton3D title={editingId ? 'Update Holiday' : 'Save Holiday'} loading={saving} onPress={handleSave} />
              </View>
            </View>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: '#F4F7FC' },
  heroHeader: {
    paddingTop: 14,
    paddingBottom: 20,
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
  sub: { fontSize: 11.5, color: '#BFDBFE', marginTop: 2, fontWeight: '600' },
  searchWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginHorizontal: 16,
    marginTop: 14,
    paddingHorizontal: 12,
    height: 44,
    borderRadius: 13,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  searchInput: { flex: 1, fontSize: 13, color: COLORS.text },
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    padding: 14,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  festTile: {
    width: 56,
    height: 64,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 3,
  },
  tileMonth: { fontSize: 9.5, fontWeight: '800', color: '#FFFFFF', letterSpacing: 0.6 },
  name: { fontSize: 15.5, fontWeight: '800', color: '#0F172A' },
  festTag: { fontSize: 11, color: COLORS.textMuted, fontWeight: '600', marginTop: 1 },
  tagRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 6, marginTop: 8 },
  dayBadge: {
    width: 44,
    height: 48,
    borderRadius: 12,
    backgroundColor: '#F8FAFC',
    borderWidth: 1,
    borderColor: '#E2E8F0',
    alignItems: 'center',
    justifyContent: 'center',
  },
  dayNum: { fontSize: 16, fontWeight: '800', color: COLORS.navy },
  daySub: { fontSize: 9, fontWeight: '700', color: COLORS.textMuted },
  modalBg: { flex: 1, backgroundColor: 'rgba(15,23,42,0.5)', justifyContent: 'flex-end' },
  modalSheet: { backgroundColor: '#FFFFFF', borderTopLeftRadius: 24, borderTopRightRadius: 24, padding: 20, gap: 12 },
  modalTitle: { fontSize: 17, fontWeight: '800', color: '#0F172A' },
  input: {
    backgroundColor: '#F8FAFC',
    borderWidth: 1,
    borderColor: '#E2E8F0',
    borderRadius: 12,
    paddingHorizontal: 14,
    height: 46,
    fontSize: 14,
  },
  cancelBtn: { paddingHorizontal: 18, justifyContent: 'center', borderRadius: 12, backgroundColor: '#F1F5F9' },
  cancelTxt: { fontWeight: '700', color: '#475569' },
});
