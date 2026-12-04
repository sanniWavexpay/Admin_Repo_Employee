import React, { useEffect, useState } from 'react';
import {
  Alert,
  Pressable,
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
import { COLORS } from '../../theme/theme';
import { GradientButton3D } from '../../components/UI3D';

export const AddEmployeeScreen: React.FC<{ navigation: any }> = ({ navigation }) => {
  const [branches, setBranches] = useState<any[]>([]);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [department, setDepartment] = useState('Engineering');
  const [branchId, setBranchId] = useState('');
  const [salary, setSalary] = useState('');
  const [departments, setDepartments] = useState<string[]>(['Engineering', 'HR', 'Operations']);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    apiRequest('/branches')
      .then((res) => {
        const list = Array.isArray(res?.data) ? res.data : [];
        setBranches(list);
        if (list[0]?._id) setBranchId(list[0]._id);
      })
      .catch(() => {});
    apiRequest('/departments')
      .then((res) => {
        const names = (res?.data || []).map((d: any) => d.name).filter(Boolean);
        if (names.length > 0) {
          setDepartments(names);
          setDepartment(names[0]);
        }
      })
      .catch(() => {});
  }, []);

  const handleSave = async () => {
    if (!name.trim() || !email.trim()) {
      Alert.alert('Validation', 'Employee name and email are required.');
      return;
    }
    setLoading(true);
    try {
      await apiRequest('/employees', {
        method: 'POST',
        body: {
          name: name.trim(),
          email: email.trim(),
          department,
          branchId: branchId || undefined,
          salary: Number(salary) || 50000,
        },
      });
      Alert.alert('Success', 'Employee created successfully!', [
        { text: 'OK', onPress: () => navigation.goBack() },
      ]);
    } catch (err: any) {
      Alert.alert('Failed', err?.message || 'Unable to register employee.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <View style={styles.header}>
        <Pressable onPress={() => navigation.goBack()} style={styles.backBtn}>
          <Ionicons name="arrow-back" size={22} color="#0F172A" />
        </Pressable>
        <Text style={styles.title}>Add Employee</Text>
        <View style={{ width: 38 }} />
      </View>

      <ScrollView contentContainerStyle={styles.scroll}>
        <View style={styles.avatarPickerWrap}>
          <View style={styles.avatarCircle}>
            <Ionicons name="person" size={34} color={COLORS.royalBlue} />
            <View style={styles.plusBadge}>
              <Ionicons name="add" size={14} color="#FFFFFF" />
            </View>
          </View>
          <Text style={styles.avatarHint}>Avatar picker</Text>
        </View>

        <Text style={styles.label}>Name</Text>
        <TextInput
          style={styles.input}
          placeholder="Name"
          placeholderTextColor="#94A3B8"
          value={name}
          onChangeText={setName}
        />

        <Text style={styles.label}>Email</Text>
        <TextInput
          style={styles.input}
          placeholder="Email address"
          placeholderTextColor="#94A3B8"
          autoCapitalize="none"
          keyboardType="email-address"
          value={email}
          onChangeText={setEmail}
        />

        <Text style={styles.label}>Department</Text>
        <View style={styles.chipWrap}>
          {departments.map((d) => (
            <Pressable
              key={d}
              onPress={() => setDepartment(d)}
              style={[styles.chip, department === d && styles.chipActive]}
            >
              <Text style={[styles.chipTxt, department === d && styles.chipTxtActive]}>{d}</Text>
            </Pressable>
          ))}
        </View>

        {branches.length > 0 && (
          <>
            <Text style={styles.label}>Branch</Text>
            <View style={styles.chipWrap}>
              {branches.map((b) => (
                <Pressable
                  key={b._id}
                  onPress={() => setBranchId(b._id)}
                  style={[styles.chip, branchId === b._id && styles.chipActive]}
                >
                  <Text style={[styles.chipTxt, branchId === b._id && styles.chipTxtActive]}>
                    {b.name}
                  </Text>
                </Pressable>
              ))}
            </View>
          </>
        )}

        <Text style={styles.label}>Salary</Text>
        <TextInput
          style={styles.input}
          placeholder="Salary"
          placeholderTextColor="#94A3B8"
          keyboardType="numeric"
          value={salary}
          onChangeText={setSalary}
        />

        <GradientButton3D
          title="Save"
          loading={loading}
          onPress={handleSave}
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
  scroll: { padding: 20, paddingBottom: 40 },
  avatarPickerWrap: { alignItems: 'center', marginBottom: 16 },
  avatarCircle: {
    width: 74,
    height: 74,
    borderRadius: 37,
    backgroundColor: '#EFF6FF',
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
  },
  plusBadge: {
    position: 'absolute',
    right: 0,
    bottom: 0,
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: COLORS.royalBlue,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: '#FFFFFF',
  },
  avatarHint: { fontSize: 12, color: COLORS.textMuted, marginTop: 6, fontWeight: '600' },
  label: { fontSize: 12, fontWeight: '700', color: '#334155', marginTop: 12, marginBottom: 6 },
  input: {
    backgroundColor: '#F8FAFC',
    borderWidth: 1,
    borderColor: '#E2E8F0',
    borderRadius: 12,
    paddingHorizontal: 14,
    height: 48,
    fontSize: 14,
    color: COLORS.text,
  },
  chipWrap: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  chip: {
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 999,
    backgroundColor: '#F1F5F9',
  },
  chipActive: { backgroundColor: COLORS.royalBlue },
  chipTxt: { fontSize: 12, fontWeight: '700', color: '#475569' },
  chipTxtActive: { color: '#FFFFFF' },
});
