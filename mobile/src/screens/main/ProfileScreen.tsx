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
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { apiRequest } from '../../api/client';
import { useAuth } from '../../context/AuthContext';
import { COLORS, SHADOWS } from '../../theme/theme';
import { GradientButton3D } from '../../components/UI3D';

const showVal = (v: any) => {
  if (v === null || v === undefined) return 'No data';
  const s = String(v).trim();
  return s.length > 0 ? s : 'No data';
};

export const ProfileScreen: React.FC<{ navigation: any }> = ({ navigation }) => {
  const { user, refreshUser, logout } = useAuth();
  const [profile, setProfile] = useState<any>(user || {});
  const [name, setName] = useState(user?.name || '');
  const [designation, setDesignation] = useState(user?.designation || '');
  const [phone, setPhone] = useState('');
  const [emergencyContact, setEmergencyContact] = useState('');
  const [currentAddress, setCurrentAddress] = useState('');
  const [bloodGroup, setBloodGroup] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    apiRequest('/auth/me')
      .then((res) => {
        const u = res?.user || res?.data;
        if (!u) return;
        setProfile(u);
        setName(u.name || '');
        setDesignation(u.designation || '');
        setPhone(u.phone || '');
        setEmergencyContact(u.emergencyContact || '');
        setCurrentAddress(u.currentAddress || '');
        setBloodGroup(u.bloodGroup || '');
      })
      .catch(() => {});
  }, []);

  const handleSave = async () => {
    if (!name.trim()) {
      Alert.alert('Validation', 'Name cannot be empty.');
      return;
    }
    setSaving(true);
    try {
      await apiRequest('/auth/profile', {
        method: 'PUT',
        body: {
          name: name.trim(),
          designation: designation.trim(),
          phone: phone.trim(),
          emergencyContact: emergencyContact.trim(),
          currentAddress: currentAddress.trim(),
          bloodGroup: bloodGroup.trim(),
        },
      });
      await refreshUser();
      Alert.alert('Updated', 'Profile updated successfully!');
    } catch (err: any) {
      Alert.alert('Error', err?.message || 'Unable to update profile.');
    } finally {
      setSaving(false);
    }
  };

  const bank = profile?.bankDetails || {};

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <View style={styles.header}>
        <Pressable onPress={() => navigation.goBack()} style={styles.backBtn}>
          <Ionicons name="arrow-back" size={22} color="#0F172A" />
        </Pressable>
        <Text style={styles.title}>My Profile</Text>
        <View style={{ width: 38 }} />
      </View>

      <ScrollView contentContainerStyle={styles.scroll}>
        <LinearGradient colors={['#0F2557', '#2563EB']} style={[styles.hero, SHADOWS.blueGlow]}>
          <View style={styles.avatar}>
            <Text style={styles.avatarTxt}>{String(name || 'U').charAt(0).toUpperCase()}</Text>
          </View>
          <Text style={styles.heroName}>{showVal(name)}</Text>
          <Text style={styles.heroMeta}>
            {showVal(profile?.employeeCode)} • {String(profile?.role || '').replace('_', ' ').toUpperCase()}
          </Text>
          <Text style={styles.heroBranch}>Branch: {showVal(profile?.branchName)}</Text>
        </LinearGradient>

        <View style={[styles.card, SHADOWS.soft]}>
          <Text style={styles.secHeading}>Personal &amp; Work Info</Text>
          <Text style={styles.label}>Full Name</Text>
          <TextInput style={styles.input} value={name} onChangeText={setName} />

          <Text style={styles.label}>Corporate Email</Text>
          <TextInput style={[styles.input, styles.disabledInput]} value={showVal(profile?.email)} editable={false} />

          <Text style={styles.label}>Designation</Text>
          <TextInput style={styles.input} value={designation} onChangeText={setDesignation} placeholder="No data" />

          <Text style={styles.label}>Phone</Text>
          <TextInput style={styles.input} value={phone} onChangeText={setPhone} placeholder="No data" />

          <Text style={styles.label}>Emergency Contact</Text>
          <TextInput style={styles.input} value={emergencyContact} onChangeText={setEmergencyContact} placeholder="No data" />

          <Text style={styles.label}>Current Address</Text>
          <TextInput style={styles.input} value={currentAddress} onChangeText={setCurrentAddress} placeholder="No data" />

          <Text style={styles.label}>Blood Group</Text>
          <TextInput style={styles.input} value={bloodGroup} onChangeText={setBloodGroup} placeholder="No data" />

          <GradientButton3D
            title="Update Profile"
            loading={saving}
            onPress={handleSave}
            style={{ marginTop: 16 }}
          />
        </View>

        <View style={[styles.card, SHADOWS.soft]}>
          <Text style={styles.secHeading}>Banking &amp; Statutory Info</Text>
          {[
            ['Bank Name', showVal(bank.bankName)],
            ['Account Number', showVal(bank.accountNumber)],
            ['IFSC Code', showVal(bank.ifscCode)],
            ['PAN Number', showVal(bank.panNumber)],
            ['UAN Number', showVal(bank.uanNumber)],
          ].map(([k, v]) => (
            <View key={k} style={styles.infoRow}>
              <Text style={styles.infoKey}>{k}</Text>
              <Text style={[styles.infoVal, v === 'No data' && styles.noDataTxt]}>{v}</Text>
            </View>
          ))}
        </View>

        <Pressable onPress={logout} style={[styles.logoutBtn, SHADOWS.soft]}>
          <Ionicons name="log-out-outline" size={20} color={COLORS.rose} />
          <Text style={styles.logoutTxt}>Sign Out</Text>
        </Pressable>
      </ScrollView>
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
  title: { fontSize: 18, fontWeight: '800', color: '#0F172A' },
  scroll: { padding: 16, gap: 14, paddingBottom: 32 },
  hero: { borderRadius: 22, padding: 20, alignItems: 'center' },
  avatar: {
    width: 68,
    height: 68,
    borderRadius: 34,
    backgroundColor: 'rgba(255,255,255,0.22)',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 10,
  },
  avatarTxt: { fontSize: 28, fontWeight: '800', color: '#FFFFFF' },
  heroName: { fontSize: 19, fontWeight: '800', color: '#FFFFFF' },
  heroMeta: { fontSize: 11.5, color: '#DBEAFE', fontWeight: '700', marginTop: 4 },
  heroBranch: { fontSize: 11, color: '#BFDBFE', marginTop: 3 },
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 18,
    padding: 16,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  secHeading: { fontSize: 14, fontWeight: '800', color: '#0F172A', marginBottom: 6 },
  label: { fontSize: 12, fontWeight: '700', color: '#334155', marginTop: 10, marginBottom: 5 },
  input: {
    backgroundColor: '#F8FAFC',
    borderWidth: 1,
    borderColor: '#E2E8F0',
    borderRadius: 12,
    paddingHorizontal: 14,
    height: 44,
    fontSize: 13.5,
    color: COLORS.text,
  },
  disabledInput: { backgroundColor: '#F1F5F9', color: COLORS.textMuted },
  infoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: '#F1F5F9',
  },
  infoKey: { fontSize: 12, fontWeight: '600', color: COLORS.textMuted },
  infoVal: { fontSize: 12.5, fontWeight: '700', color: '#0F172A' },
  noDataTxt: { color: '#94A3B8', fontStyle: 'italic', fontWeight: '500' },
  logoutBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 15,
    borderWidth: 1,
    borderColor: '#FECACA',
  },
  logoutTxt: { fontSize: 15, fontWeight: '800', color: COLORS.rose },
});
