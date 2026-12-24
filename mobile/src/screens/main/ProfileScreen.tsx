import React, { useEffect, useState } from 'react';
import {
  Platform,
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
import * as LocalAuthentication from 'expo-local-authentication';
import { apiRequest, loadSession, saveSession } from '../../api/client';
import { useAuth } from '../../context/AuthContext';
import { COLORS, SHADOWS } from '../../theme/theme';
import { GradientButton3D, StatusPill } from '../../components/UI3D';
import { SciFiBiometricModal } from '../../components/SciFiBiometricModal';
import { PrettyAlertModal, PrettyAlertState } from '../../components/PrettyAlertModal';

const showVal = (v: any) => {
  if (v === null || v === undefined) return 'No data';
  const s = String(v).trim();
  return s.length > 0 ? s : 'No data';
};

export const ProfileScreen: React.FC<{ navigation: any }> = ({ navigation }) => {
  const { user, refreshUser, logout } = useAuth();
  const [profile, setProfile] = useState<any>(user || {});

  // Personal & Work Info
  const [name, setName] = useState(user?.name || '');
  const [designation, setDesignation] = useState(user?.designation || '');
  const [phone, setPhone] = useState('');
  const [emergencyContact, setEmergencyContact] = useState('');
  const [currentAddress, setCurrentAddress] = useState('');
  const [bloodGroup, setBloodGroup] = useState('');
  const [dateOfBirth, setDateOfBirth] = useState('');
  const [bio, setBio] = useState('');

  // Banking & Statutory Info
  const [bankName, setBankName] = useState('');
  const [accountNumber, setAccountNumber] = useState('');
  const [ifscCode, setIfscCode] = useState('');
  const [panNumber, setPanNumber] = useState('');
  const [uanNumber, setUanNumber] = useState('');
  const [pfNumber, setPfNumber] = useState('');
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [changingPwd, setChangingPwd] = useState(false);

  const [hasEnrolledFace, setHasEnrolledFace] = useState(false);
  const [faceModalOpen, setFaceModalOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [alertModal, setAlertModal] = useState<PrettyAlertState>({ visible: false, title: '', message: '' });

  const loadProfile = () => {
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
        setDateOfBirth(u.dateOfBirth || '');
        setBio(u.bio || '');
        const b = u.bankDetails || {};
        setBankName(b.bankName || '');
        setAccountNumber(b.accountNumber || '');
        setIfscCode(b.ifscCode || '');
        setPanNumber(b.panNumber || '');
        setUanNumber(b.uanNumber || '');
        setPfNumber(b.pfNumber || '');
        setHasEnrolledFace(Array.isArray(u.faceDescriptor) && u.faceDescriptor.length >= 64);
      })
      .catch(() => {});
  };

  useEffect(() => {
    loadProfile();
  }, []);

  const handleSave = async () => {
    if (!name.trim()) {
      setAlertModal({
        visible: true,
        variant: 'warning',
        title: 'Missing Name',
        message: 'Full name cannot be empty.',
        confirmTone: 'primary',
      });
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
          dateOfBirth: dateOfBirth.trim(),
          bio: bio.trim(),
          bankDetails: {
            bankName: bankName.trim(),
            accountNumber: accountNumber.trim(),
            ifscCode: ifscCode.trim().toUpperCase(),
            panNumber: panNumber.trim().toUpperCase(),
            uanNumber: uanNumber.trim(),
            pfNumber: pfNumber.trim(),
          },
        },
      });
      await refreshUser();
      loadProfile();
      setAlertModal({
        visible: true,
        variant: 'success',
        title: 'Profile Updated',
        message: 'All personal, work & banking details saved successfully!',
        confirmTone: 'success',
      });
    } catch (err: any) {
      setAlertModal({
        visible: true,
        variant: 'error',
        title: 'Update Failed',
        message: err?.message || 'Unable to update profile.',
        confirmTone: 'danger',
      });
    } finally {
      setSaving(false);
    }
  };

  const handleLinkFingerprint = async () => {
    if (Platform.OS === 'web') {
      setAlertModal({
        visible: true,
        variant: 'info',
        title: 'Mobile Only Feature',
        message: 'Hardware Fingerprint linking is only available on Android/iOS mobile devices.',
        confirmTone: 'primary',
      });
      return;
    }
    try {
      const hasHardware = await LocalAuthentication.hasHardwareAsync();
      const isEnrolled = await LocalAuthentication.isEnrolledAsync();
      const types = await LocalAuthentication.supportedAuthenticationTypesAsync();
      const hasFinger = types.includes(LocalAuthentication.AuthenticationType.FINGERPRINT);
      if (!hasHardware || !isEnrolled || !hasFinger) {
        setAlertModal({
          visible: true,
          variant: 'error',
          title: 'Sensor Unavailable',
          message: 'Dedicated Fingerprint sensor or enrolled finger not found on this device.',
          confirmTone: 'danger',
        });
        return;
      }
      const res = await LocalAuthentication.authenticateAsync({
        promptMessage: 'Link Fingerprint for WorkSync Quick Login',
        cancelLabel: 'Cancel',
        disableDeviceFallback: true,
        requireConfirmation: true,
      });
      if (!res.success) {
        setAlertModal({
          visible: true,
          variant: 'error',
          title: 'Verification Cancelled',
          message: 'Fingerprint did not match or was cancelled.',
          confirmTone: 'danger',
        });
        return;
      }
      const sess = await loadSession();
      if (sess.token && sess.user) {
        await saveSession(sess.token, sess.user);
      }
      setAlertModal({
        visible: true,
        variant: 'success',
        title: 'Fingerprint Linked',
        message: 'Your device Fingerprint is now linked for Quick App Sign-In! (Note: Attendance Punch always uses Face ID.)',
        confirmTone: 'success',
      });
    } catch (err: any) {
      setAlertModal({
        visible: true,
        variant: 'error',
        title: 'Link Failed',
        message: err?.message || 'Unable to link fingerprint.',
        confirmTone: 'danger',
      });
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
              <Text style={{ fontSize: 18, fontWeight: '800', color: '#FFFFFF' }}>My Profile</Text>
              <Text style={{ fontSize: 11.5, color: '#BFDBFE', fontWeight: '500', marginTop: 1 }}>
                Personal, bank &amp; biometric settings
              </Text>
            </View>
            <View style={{ width: 40 }} />
          </View>
        </LinearGradient>
      </View>

      <ScrollView style={{ flex: 1, backgroundColor: '#D6E2F7' }} contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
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

        {/* Biometric Security Setup Card */}
        <View style={[styles.card, SHADOWS.soft]}>
          <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 10 }}>
            <Text style={[styles.secHeading, { marginBottom: 0 }]}>Biometric Security</Text>
            <StatusPill
              label={hasEnrolledFace ? 'Face ID Enrolled' : 'Face Required'}
              bg={hasEnrolledFace ? COLORS.emeraldSoft : COLORS.roseSoft}
              color={hasEnrolledFace ? COLORS.emerald : COLORS.rose}
            />
          </View>
          <Text style={{ fontSize: 12, color: COLORS.textMuted, marginBottom: 12, lineHeight: 17 }}>
            {hasEnrolledFace && user?.role === 'employee'
              ? 'Your Face ID is permanently locked for anti-buddy-punching security. Contact Branch Admin or Super Admin to reset.'
              : 'Face ID is mandatory for Attendance Punch & Quick Login. Fingerprint can be linked for Mobile Quick Login only.'}
          </Text>

          <View style={{ flexDirection: 'row', gap: 10 }}>
            {!(hasEnrolledFace && user?.role === 'employee') ? (
              <Pressable
                onPress={() => setFaceModalOpen(true)}
                style={[styles.bioActionBtn, { backgroundColor: '#EFF6FF', borderColor: '#BFDBFE' }]}
              >
                <Ionicons name="scan-outline" size={18} color={COLORS.royalBlue} />
                <Text style={[styles.bioActionTxt, { color: COLORS.royalBlue }]}>
                  {hasEnrolledFace ? 'Update Face ID' : 'Enroll Face ID'}
                </Text>
              </Pressable>
            ) : (
              <View
                style={[styles.bioActionBtn, { backgroundColor: '#ECFDF5', borderColor: '#A7F3D0' }]}
              >
                <Ionicons name="lock-closed" size={16} color={COLORS.emerald} />
                <Text style={[styles.bioActionTxt, { color: COLORS.emerald }]}>
                  Face ID Locked
                </Text>
              </View>
            )}
            <Pressable
              onPress={handleLinkFingerprint}
              style={[styles.bioActionBtn, { backgroundColor: '#F5F3FF', borderColor: '#DDD6FE' }]}
            >
              <Ionicons name="finger-print" size={18} color="#6D28D9" />
              <Text style={[styles.bioActionTxt, { color: '#6D28D9' }]}>
                Link Fingerprint
              </Text>
            </Pressable>
          </View>
        </View>

        {/* Personal & Work Info */}
        <View style={[styles.card, SHADOWS.soft]}>
          <Text style={styles.secHeading}>Personal &amp; Work Info</Text>
          <Text style={styles.label}>Full Name</Text>
          <TextInput style={styles.input} value={name} onChangeText={setName} />

          <Text style={styles.label}>Corporate Email</Text>
          <TextInput style={[styles.input, styles.disabledInput]} value={showVal(profile?.email)} editable={false} />

          <Text style={styles.label}>Designation</Text>
          <TextInput style={styles.input} value={designation} onChangeText={setDesignation} placeholder="e.g. Software Engineer" />

          <Text style={styles.label}>Phone Number</Text>
          <TextInput style={styles.input} value={phone} onChangeText={setPhone} keyboardType="phone-pad" placeholder="e.g. +91 9876543210" />

          <Text style={styles.label}>Emergency Contact</Text>
          <TextInput style={styles.input} value={emergencyContact} onChangeText={setEmergencyContact} keyboardType="phone-pad" placeholder="Family / Emergency number" />

          <Text style={styles.label}>Date of Birth</Text>
          <TextInput style={styles.input} value={dateOfBirth} onChangeText={setDateOfBirth} placeholder="DD/MM/YYYY" />

          <Text style={styles.label}>Blood Group</Text>
          <TextInput style={styles.input} value={bloodGroup} onChangeText={setBloodGroup} placeholder="e.g. O+, B+" />

          <Text style={styles.label}>Current Address</Text>
          <TextInput style={[styles.input, { minHeight: 62, textAlignVertical: 'top' }]} value={currentAddress} onChangeText={setCurrentAddress} multiline placeholder="Full residential address" />

          <Text style={styles.label}>Professional Bio</Text>
          <TextInput style={[styles.input, { minHeight: 62, textAlignVertical: 'top' }]} value={bio} onChangeText={setBio} multiline placeholder="Short bio or role summary" />
        </View>

        {/* Editable Banking & Statutory Info */}
        <View style={[styles.card, SHADOWS.soft]}>
          <Text style={styles.secHeading}>Banking &amp; Statutory Info</Text>

          <Text style={styles.label}>Bank Name</Text>
          <TextInput style={styles.input} value={bankName} onChangeText={setBankName} placeholder="e.g. HDFC Bank" />

          <Text style={styles.label}>Account Number</Text>
          <TextInput style={styles.input} value={accountNumber} onChangeText={setAccountNumber} keyboardType="number-pad" placeholder="Enter bank account number" />

          <Text style={styles.label}>IFSC Code</Text>
          <TextInput style={styles.input} value={ifscCode} onChangeText={setIfscCode} autoCapitalize="characters" placeholder="e.g. HDFC0001234" />

          <Text style={styles.label}>PAN Number</Text>
          <TextInput style={styles.input} value={panNumber} onChangeText={setPanNumber} autoCapitalize="characters" placeholder="e.g. ABCDE1234F" />

          <Text style={styles.label}>UAN Number</Text>
          <TextInput style={styles.input} value={uanNumber} onChangeText={setUanNumber} keyboardType="number-pad" placeholder="12-digit UAN" />

          <Text style={styles.label}>PF Number</Text>
          <TextInput style={styles.input} value={pfNumber} onChangeText={setPfNumber} placeholder="PF account number" />

          <GradientButton3D
            title="Save Full Profile"
            icon="checkmark-circle-outline"
            loading={saving}
            onPress={handleSave}
            style={{ marginTop: 18 }}
          />
        </View>

        {/* Change Password */}
        <View style={[styles.card, SHADOWS.soft]}>
          <Text style={styles.secHeading}>Password &amp; Security</Text>

          <Text style={styles.label}>Current Password</Text>
          <TextInput
            style={styles.input}
            value={currentPassword}
            onChangeText={setCurrentPassword}
            secureTextEntry
            placeholder="Enter current password"
          />

          <Text style={styles.label}>New Password (Min 6 chars)</Text>
          <TextInput
            style={styles.input}
            value={newPassword}
            onChangeText={setNewPassword}
            secureTextEntry
            placeholder="Enter new password"
          />

          <Text style={styles.label}>Confirm New Password</Text>
          <TextInput
            style={styles.input}
            value={confirmPassword}
            onChangeText={setConfirmPassword}
            secureTextEntry
            placeholder="Re-enter new password"
          />

          <GradientButton3D
            title="Update Password"
            icon="key-outline"
            loading={changingPwd}
            onPress={async () => {
              if (!currentPassword || !newPassword) {
                setAlertModal({ visible: true, title: 'Missing Fields', message: 'Please enter your current and new password.' });
                return;
              }
              if (newPassword.length < 6) {
                setAlertModal({ visible: true, title: 'Weak Password', message: 'New password must be at least 6 characters.' });
                return;
              }
              if (newPassword !== confirmPassword) {
                setAlertModal({ visible: true, title: 'Mismatch', message: 'New password and confirmation do not match.' });
                return;
              }
              setChangingPwd(true);
              try {
                await apiRequest('/auth/change-password', {
                  method: 'PUT',
                  body: JSON.stringify({ currentPassword, newPassword }),
                });
                setCurrentPassword('');
                setNewPassword('');
                setConfirmPassword('');
                setAlertModal({ visible: true, title: 'Success', message: 'Your login password has been updated.' });
              } catch (err: any) {
                setAlertModal({ visible: true, title: 'Error', message: err?.message || 'Failed to update password.' });
              } finally {
                setChangingPwd(false);
              }
            }}
            style={{ marginTop: 14 }}
          />
        </View>

        <Pressable onPress={logout} style={[styles.logoutBtn, SHADOWS.soft]}>
          <Ionicons name="log-out-outline" size={20} color={COLORS.rose} />
          <Text style={styles.logoutTxt}>Sign Out</Text>
        </Pressable>
      </ScrollView>

      <SciFiBiometricModal
        visible={faceModalOpen}
        mode="enroll"
        allowFace={true}
        allowFingerprint={false}
        title={hasEnrolledFace ? 'Update Face ID' : 'Enroll Face ID'}
        subtitle="Look straight into the camera to lock your Face ID"
        onClose={() => setFaceModalOpen(false)}
        onSuccess={async ({ faceSnapshotBase64 }) => {
          const targetId = (profile as any)?._id || user?.id;
          if (!targetId) throw new Error('User ID not found.');
          await apiRequest(`/employees/${targetId}/enroll-face`, {
            method: 'POST',
            body: { faceImageUrl: faceSnapshotBase64 },
          });
          setHasEnrolledFace(true);
          setFaceModalOpen(false);
          loadProfile();
          setAlertModal({
            visible: true,
            variant: 'success',
            title: 'Face ID Saved',
            message: 'Your Face ID has been enrolled & locked to your profile!',
            confirmTone: 'success',
          });
        }}
      />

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
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: '#FFFFFF',
    borderBottomWidth: 1,
    borderBottomColor: '#E2E8F0',
  },
  backBtn: { width: 38, height: 38, alignItems: 'center', justifyContent: 'center' },
  title: { fontSize: 18, fontWeight: '800', color: '#0F172A' },
  scroll: { padding: 16, paddingBottom: 32, gap: 14 },
  hero: { borderRadius: 22, padding: 20, alignItems: 'center' },
  avatar: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: 'rgba(255,255,255,0.2)',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 10,
  },
  avatarTxt: { fontSize: 26, fontWeight: '800', color: '#FFFFFF' },
  heroName: { fontSize: 19, fontWeight: '800', color: '#FFFFFF' },
  heroMeta: { fontSize: 12, color: '#BFDBFE', marginTop: 3 },
  heroBranch: { fontSize: 12, color: '#E0F2FE', marginTop: 2 },
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 18,
    padding: 16,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  secHeading: { fontSize: 14.5, fontWeight: '800', color: '#0F172A', marginBottom: 10 },
  bioActionBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: 12,
    borderRadius: 12,
    borderWidth: 1,
  },
  bioActionTxt: { fontSize: 12.5, fontWeight: '700' },
  label: { fontSize: 11.5, fontWeight: '700', color: COLORS.textMuted, marginTop: 10, marginBottom: 4 },
  input: {
    backgroundColor: '#F8FAFC',
    borderWidth: 1,
    borderColor: '#E2E8F0',
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 13.5,
    color: '#0F172A',
  },
  disabledInput: { backgroundColor: '#F1F5F9', color: '#64748B' },
  logoutBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    paddingVertical: 14,
    borderWidth: 1,
    borderColor: '#FECDD3',
  },
  logoutTxt: { fontSize: 14, fontWeight: '800', color: COLORS.rose },
});
