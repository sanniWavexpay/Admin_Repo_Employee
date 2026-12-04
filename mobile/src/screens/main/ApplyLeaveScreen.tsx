import React, { useEffect, useRef, useState } from 'react';
import {
  Alert,
  Pressable,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { apiRequest } from '../../api/client';
import { COLORS } from '../../theme/theme';
import { GradientButton3D } from '../../components/UI3D';

export const ApplyLeaveScreen: React.FC<{ navigation: any }> = ({ navigation }) => {
  const [categories, setCategories] = useState<string[]>([
    'Casual Leave (CL)',
    'Sick Leave (SL)',
    'Earned Leave (PL)',
    'Comp Off',
  ]);
  const [leaveType, setLeaveType] = useState('Casual Leave (CL)');
  const todayIso = new Date().toISOString().split('T')[0];
  const [startDate, setStartDate] = useState(todayIso);
  const [endDate, setEndDate] = useState(todayIso);
  const [allowHalfDay, setAllowHalfDay] = useState(true);
  const [isHalfDay, setIsHalfDay] = useState(false);
  const [reason, setReason] = useState('');
  const [loading, setLoading] = useState(false);
  const submitLockRef = useRef(false);

  useEffect(() => {
    apiRequest('/attendance/policy')
      .then((res) => {
        const lp = res?.data?.leavePolicy;
        if (Array.isArray(lp?.leaveCategories) && lp.leaveCategories.length > 0) {
          setCategories(lp.leaveCategories);
          setLeaveType(lp.leaveCategories[0]);
        }
        if (lp?.allowHalfDay !== undefined) setAllowHalfDay(Boolean(lp.allowHalfDay));
      })
      .catch(() => {});
  }, []);

  const handleSubmit = async () => {
    if (submitLockRef.current || loading) return;
    if (!startDate || reason.trim().length < 5) {
      Alert.alert('Validation', 'Please enter valid date (YYYY-MM-DD) and reason (min 5 chars).');
      return;
    }
    const s = new Date(startDate);
    const e = new Date(endDate || startDate);
    const diffDays = Math.max(1, Math.round((e.getTime() - s.getTime()) / 86400000) + 1);
    const days = isHalfDay && allowHalfDay && startDate === (endDate || startDate) ? 0.5 : diffDays;

    submitLockRef.current = true;
    setLoading(true);
    try {
      await apiRequest('/leaves', {
        method: 'POST',
        body: { leaveType, startDate, endDate: endDate || startDate, days, reason: reason.trim() },
      });
      Alert.alert('Submitted', `Leave application (${days} day(s)) submitted!`, [
        { text: 'OK', onPress: () => navigation.goBack() },
      ]);
    } catch (err: any) {
      Alert.alert('Rejected', err?.message || 'Unable to apply leave.');
    } finally {
      submitLockRef.current = false;
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <View style={styles.header}>
        <Pressable onPress={() => navigation.goBack()} style={styles.backBtn}>
          <Ionicons name="arrow-back" size={22} color="#0F172A" />
        </Pressable>
        <Text style={styles.title}>Apply Leave</Text>
        <View style={{ width: 38 }} />
      </View>

      <ScrollView contentContainerStyle={styles.scroll}>
        <Text style={styles.label}>Leave Category</Text>
        <View style={styles.chipWrap}>
          {categories.map((cat) => (
            <Pressable
              key={cat}
              onPress={() => setLeaveType(cat)}
              style={[styles.chip, leaveType === cat && styles.chipActive]}
            >
              <Text style={[styles.chipTxt, leaveType === cat && styles.chipTxtActive]}>{cat}</Text>
            </Pressable>
          ))}
        </View>

        <View style={styles.dateRow}>
          <View style={{ flex: 1 }}>
            <Text style={styles.label}>Start Date</Text>
            <TextInput style={styles.input} value={startDate} onChangeText={setStartDate} />
          </View>
          <View style={{ flex: 1 }}>
            <Text style={styles.label}>End Date</Text>
            <TextInput style={styles.input} value={endDate} onChangeText={setEndDate} />
          </View>
        </View>

        {allowHalfDay && (
          <View style={styles.switchRow}>
            <Text style={styles.switchTxt}>0.5 Half-Day</Text>
            <Switch
              value={isHalfDay}
              onValueChange={setIsHalfDay}
              trackColor={{ false: '#CBD5E1', true: COLORS.royalBlue }}
            />
          </View>
        )}

        <Text style={styles.label}>Reason</Text>
        <TextInput
          style={[styles.input, { height: 96, textAlignVertical: 'top', paddingTop: 12 }]}
          placeholder="Reason"
          placeholderTextColor="#94A3B8"
          multiline
          value={reason}
          onChangeText={setReason}
        />

        <GradientButton3D
          title="Submit"
          loading={loading}
          onPress={handleSubmit}
          style={{ marginTop: 18 }}
        />
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: '#FFFFFF' },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#F1F5F9',
  },
  backBtn: { width: 38, height: 38, alignItems: 'center', justifyContent: 'center' },
  title: { fontSize: 18, fontWeight: '800', color: '#0F172A' },
  scroll: { padding: 20 },
  label: { fontSize: 12, fontWeight: '700', color: '#334155', marginTop: 12, marginBottom: 6 },
  chipWrap: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  chip: { paddingHorizontal: 12, paddingVertical: 8, borderRadius: 12, backgroundColor: '#F1F5F9' },
  chipActive: { backgroundColor: COLORS.royalBlue },
  chipTxt: { fontSize: 12, fontWeight: '700', color: '#475569' },
  chipTxtActive: { color: '#FFFFFF' },
  dateRow: { flexDirection: 'row', gap: 10 },
  input: {
    backgroundColor: '#F8FAFC',
    borderWidth: 1,
    borderColor: '#E2E8F0',
    borderRadius: 12,
    paddingHorizontal: 12,
    height: 46,
    fontSize: 13,
    color: COLORS.text,
  },
  switchRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 14,
    paddingVertical: 6,
  },
  switchTxt: { fontSize: 14, fontWeight: '700', color: '#0F172A' },
});
