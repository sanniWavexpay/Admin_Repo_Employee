import React, { useEffect, useState } from 'react';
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
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { apiRequest } from '../../api/client';
import { useAuth } from '../../context/AuthContext';
import { COLORS, SHADOWS } from '../../theme/theme';
import { GradientButton3D } from '../../components/UI3D';

export const SettingsScreen: React.FC<{ navigation: any }> = ({ navigation }) => {
  const { user, logout } = useAuth();
  const isSuperAdmin = user?.role === 'super_admin';

  const [geofenceEnabled, setGeofenceEnabled] = useState(true);
  const [geofenceRadius, setGeofenceRadius] = useState('150');
  const [shiftStart, setShiftStart] = useState('09:30');
  const [shiftEnd, setShiftEnd] = useState('18:30');
  const [graceMinutes, setGraceMinutes] = useState('15');
  const [lunchMinutes, setLunchMinutes] = useState('45');
  const [earnedPL, setEarnedPL] = useState('12');
  const [casualCL, setCasualCL] = useState('4');
  const [sickSL, setSickSL] = useState('3');
  const [allowHalfDay, setAllowHalfDay] = useState(true);
  const [loanEnabled, setLoanEnabled] = useState(true);
  const [weeklyOffRule, setWeeklyOffRule] = useState<'SUNDAY_ONLY' | 'SAT_SUN' | 'ALT_SAT_SUN'>('SUNDAY_ONLY');
  const [requireMobileFace, setRequireMobileFace] = useState(true);
  const [requireMobileFingerprint, setRequireMobileFingerprint] = useState(true);
  const [biometric, setBiometric] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    apiRequest('/attendance/policy')
      .then((res) => {
        const p = res?.data;
        if (!p) return;
        if (p.gpsRadiusMeters !== undefined) setGeofenceRadius(String(p.gpsRadiusMeters));
        if (p.shiftStartTime) setShiftStart(String(p.shiftStartTime));
        if (p.shiftEndTime) setShiftEnd(String(p.shiftEndTime));
        if (p.graceMinutes !== undefined) setGraceMinutes(String(p.graceMinutes));
        if (p.lunchAllowanceMinutes !== undefined) setLunchMinutes(String(p.lunchAllowanceMinutes));
        if (p.leavePolicy?.earnedPL !== undefined) setEarnedPL(String(p.leavePolicy.earnedPL));
        if (p.leavePolicy?.casualCL !== undefined) setCasualCL(String(p.leavePolicy.casualCL));
        if (p.leavePolicy?.sickSL !== undefined) setSickSL(String(p.leavePolicy.sickSL));
        if (p.leavePolicy?.allowHalfDay !== undefined) setAllowHalfDay(Boolean(p.leavePolicy.allowHalfDay));
        if (p.loanPolicy?.enabled !== undefined) setLoanEnabled(Boolean(p.loanPolicy.enabled));
        if (p.payrollPolicy?.weeklyOffRule) setWeeklyOffRule(p.payrollPolicy.weeklyOffRule);
        if (p.biometricPolicy?.requireFaceForMobilePunch !== undefined) {
          setRequireMobileFace(Boolean(p.biometricPolicy.requireFaceForMobilePunch));
        }
        if (p.biometricPolicy?.requireFingerprintForMobilePunch !== undefined) {
          setRequireMobileFingerprint(Boolean(p.biometricPolicy.requireFingerprintForMobilePunch));
        }
      })
      .catch(() => {});
  }, []);

  const handleSavePolicy = async () => {
    setSaving(true);
    try {
      await apiRequest('/attendance/policy', {
        method: 'PUT',
        body: {
          shiftStartTime: shiftStart.trim() || '09:30',
          shiftEndTime: shiftEnd.trim() || '18:30',
          gpsRadiusMeters: Number.isFinite(Number(geofenceRadius)) && geofenceRadius.trim() !== '' ? Number(geofenceRadius) : 150,
          graceMinutes: Number.isFinite(Number(graceMinutes)) && graceMinutes.trim() !== '' ? Number(graceMinutes) : 15,
          lunchAllowanceMinutes: Number.isFinite(Number(lunchMinutes)) && lunchMinutes.trim() !== '' ? Number(lunchMinutes) : 45,
          leavePolicy: {
            earnedPL: Number.isFinite(Number(earnedPL)) && earnedPL.trim() !== '' ? Number(earnedPL) : 12,
            casualCL: Number.isFinite(Number(casualCL)) && casualCL.trim() !== '' ? Number(casualCL) : 4,
            sickSL: Number.isFinite(Number(sickSL)) && sickSL.trim() !== '' ? Number(sickSL) : 3,
            allowHalfDay,
          },
          loanPolicy: { enabled: loanEnabled },
          payrollPolicy: { weeklyOffRule },
          biometricPolicy: {
            requireFaceForMobilePunch: requireMobileFace,
            requireFingerprintForMobilePunch: requireMobileFingerprint,
          },
        },
      });
      Alert.alert('Saved', 'Live Company Policies updated across Web & Mobile!');
    } catch (err: any) {
      Alert.alert('Error', err?.message || 'Unable to save policies.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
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
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
            <Pressable
              onPress={() => (navigation.canGoBack() ? navigation.goBack() : null)}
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
                {isSuperAdmin ? 'Policies & Settings' : 'App Settings'}
              </Text>
              <Text style={{ fontSize: 11.5, color: '#BFDBFE', fontWeight: '500', marginTop: 1 }}>
                Preferences, security &amp; workspace rules
              </Text>
            </View>
            <View style={{ width: 40 }} />
          </View>
        </LinearGradient>
      </View>

      <ScrollView style={{ flex: 1, backgroundColor: '#D6E2F7' }} contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
        <Pressable onPress={() => navigation.navigate('Profile')} style={[styles.profileLink, SHADOWS.soft]}>
          <Ionicons name="person-circle" size={24} color={COLORS.royalBlue} />
          <View style={{ flex: 1 }}>
            <Text style={styles.pName}>{user?.name || 'WorkSync User'}</Text>
            <Text style={styles.pSub}>View &amp; edit personal &amp; bank details</Text>
          </View>
          <Ionicons name="chevron-forward" size={18} color="#94A3B8" />
        </Pressable>

        <View style={[styles.card, SHADOWS.soft]}>
          <View style={[styles.row, styles.rowBorder]}>
            <Ionicons name="location-outline" size={20} color="#334155" />
            <Text style={styles.rowLabel}>Strict Geofence</Text>
            <Switch
              value={geofenceEnabled}
              disabled={!isSuperAdmin}
              onValueChange={setGeofenceEnabled}
              trackColor={{ false: '#CBD5E1', true: COLORS.royalBlue }}
            />
          </View>

          <View style={[styles.row, styles.rowBorder]}>
            <Ionicons name="finger-print-outline" size={20} color="#334155" />
            <Text style={styles.rowLabel}>Biometric Unlock</Text>
            <Switch
              value={biometric}
              onValueChange={setBiometric}
              trackColor={{ false: '#CBD5E1', true: COLORS.royalBlue }}
            />
          </View>

          <View style={[styles.row, styles.rowBorder]}>
            <Ionicons name="calendar-outline" size={20} color="#334155" />
            <Text style={styles.rowLabel}>Allow 0.5 Half-Day Leave</Text>
            <Switch
              value={allowHalfDay}
              disabled={!isSuperAdmin}
              onValueChange={setAllowHalfDay}
              trackColor={{ false: '#CBD5E1', true: COLORS.royalBlue }}
            />
          </View>

          <View style={styles.row}>
            <Ionicons name="wallet-outline" size={20} color="#334155" />
            <Text style={styles.rowLabel}>Employee Welfare Loans</Text>
            <Switch
              value={loanEnabled}
              disabled={!isSuperAdmin}
              onValueChange={setLoanEnabled}
              trackColor={{ false: '#CBD5E1', true: COLORS.royalBlue }}
            />
          </View>
        </View>

        {isSuperAdmin && (
          <View style={[styles.card, SHADOWS.soft, { paddingVertical: 14, gap: 10 }]}>
            <Text style={styles.secTitle}>Shift, Geofence &amp; Quota Policies</Text>

            <View style={{ flexDirection: 'row', gap: 10 }}>
              <View style={{ flex: 1 }}>
                <Text style={styles.inLabel}>Shift Start</Text>
                <TextInput style={styles.input} value={shiftStart} onChangeText={setShiftStart} />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={styles.inLabel}>Shift End</Text>
                <TextInput style={styles.input} value={shiftEnd} onChangeText={setShiftEnd} />
              </View>
            </View>

            <View style={{ flexDirection: 'row', gap: 10 }}>
              <View style={{ flex: 1 }}>
                <Text style={styles.inLabel}>Geofence (m)</Text>
                <TextInput
                  style={styles.input}
                  keyboardType="numeric"
                  value={geofenceRadius}
                  onChangeText={setGeofenceRadius}
                />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={styles.inLabel}>Grace (mins)</Text>
                <TextInput
                  style={styles.input}
                  keyboardType="numeric"
                  value={graceMinutes}
                  onChangeText={setGraceMinutes}
                />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={styles.inLabel}>Lunch (mins)</Text>
                <TextInput
                  style={styles.input}
                  keyboardType="numeric"
                  value={lunchMinutes}
                  onChangeText={setLunchMinutes}
                />
              </View>
            </View>

            <View style={{ flexDirection: 'row', gap: 10 }}>
              <View style={{ flex: 1 }}>
                <Text style={styles.inLabel}>Earned (PL)</Text>
                <TextInput
                  style={styles.input}
                  keyboardType="numeric"
                  value={earnedPL}
                  onChangeText={setEarnedPL}
                />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={styles.inLabel}>Casual (CL)</Text>
                <TextInput
                  style={styles.input}
                  keyboardType="numeric"
                  value={casualCL}
                  onChangeText={setCasualCL}
                />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={styles.inLabel}>Sick (SL)</Text>
                <TextInput
                  style={styles.input}
                  keyboardType="numeric"
                  value={sickSL}
                  onChangeText={setSickSL}
                />
              </View>
            </View>

            <Text style={styles.inLabel}>Paid Weekly Off Rule (Full Salary, Zero LOP)</Text>
            <View style={{ flexDirection: 'row', gap: 6 }}>
              {(
                [
                  ['SUNDAY_ONLY', 'Sun Only'],
                  ['SAT_SUN', 'Sat + Sun'],
                  ['ALT_SAT_SUN', '2nd/4th Sat'],
                ] as const
              ).map(([key, lbl]) => {
                const active = weeklyOffRule === key;
                return (
                  <Pressable
                    key={key}
                    onPress={() => setWeeklyOffRule(key)}
                    style={[
                      styles.woChip,
                      active && { backgroundColor: COLORS.royalBlue, borderColor: COLORS.royalBlue },
                    ]}
                  >
                    <Text style={[styles.woTxt, active && { color: '#FFFFFF' }]}>{lbl}</Text>
                  </Pressable>
                );
              })}
            </View>

            <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingTop: 4 }}>
              <Text style={styles.inLabel}>Mobile Camera Face Scan on Punch</Text>
              <Switch
                value={requireMobileFace}
                onValueChange={setRequireMobileFace}
                trackColor={{ false: '#CBD5E1', true: COLORS.royalBlue }}
              />
            </View>
            <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingTop: 2 }}>
              <Text style={styles.inLabel}>Mobile Fingerprint Scan on Punch</Text>
              <Switch
                value={requireMobileFingerprint}
                onValueChange={setRequireMobileFingerprint}
                trackColor={{ false: '#CBD5E1', true: COLORS.royalBlue }}
              />
            </View>

            <GradientButton3D title="Save Company Policies" loading={saving} onPress={handleSavePolicy} />
          </View>
        )}

        <Pressable onPress={logout} style={[styles.logoutBtn, SHADOWS.soft]}>
          <Ionicons name="log-out-outline" size={20} color={COLORS.rose} />
          <Text style={styles.logoutTxt}>Logout</Text>
        </Pressable>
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
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: '#FFFFFF',
  },
  backBtn: { width: 38, height: 38, alignItems: 'center', justifyContent: 'center' },
  title: { fontSize: 18, fontWeight: '800', color: '#0F172A' },
  scroll: { padding: 16, gap: 14, paddingBottom: 32 },
  profileLink: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 14,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  pName: { fontSize: 14.5, fontWeight: '800', color: '#0F172A' },
  pSub: { fontSize: 11.5, color: COLORS.textMuted },
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 18,
    paddingHorizontal: 16,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  row: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 13 },
  rowBorder: { borderBottomWidth: 1, borderBottomColor: '#F1F5F9' },
  rowLabel: { flex: 1, fontSize: 13.5, fontWeight: '700', color: '#0F172A' },
  secTitle: { fontSize: 13.5, fontWeight: '800', color: '#0F172A' },
  inLabel: { fontSize: 11, fontWeight: '700', color: COLORS.textMuted, marginBottom: 4 },
  input: {
    backgroundColor: '#F8FAFC',
    borderWidth: 1,
    borderColor: '#E2E8F0',
    borderRadius: 10,
    paddingHorizontal: 10,
    height: 40,
    fontSize: 13,
  },
  logoutBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
    borderColor: '#FECACA',
  },
  logoutTxt: { fontSize: 15, fontWeight: '800', color: COLORS.rose },
  woChip: {
    flex: 1,
    paddingVertical: 9,
    borderRadius: 10,
    backgroundColor: '#F8FAFC',
    borderWidth: 1,
    borderColor: '#E2E8F0',
    alignItems: 'center',
  },
  woTxt: { fontSize: 11.5, fontWeight: '700', color: '#475569' },
});
