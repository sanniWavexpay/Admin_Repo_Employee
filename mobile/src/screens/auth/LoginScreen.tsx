import React, { useEffect, useRef, useState } from 'react';
import {
  Alert,
  Animated,
  Easing,
  KeyboardAvoidingView,
  LayoutChangeEvent,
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
import { COLORS, SHADOWS } from '../../theme/theme';
import { SciFiBiometricModal } from '../../components/SciFiBiometricModal';
import {
  getBioLoginLock,
  recordBioLoginFailure,
  resetBioLoginLock,
} from '../../api/client';
import { useAuth } from '../../context/AuthContext';
import { GradientButton3D } from '../../components/UI3D';

const USE_NATIVE = Platform.OS !== 'web';
const BLUE = '#2563EB';

type UserRole = 'super_admin' | 'branch_admin' | 'employee';

const ROLE_OPTIONS: {
  role: UserRole;
  label: string;
  icon: keyof typeof Ionicons.glyphMap;
  email: string;
  hint: string;
}[] = [
  { role: 'super_admin', label: 'Super Admin', icon: 'shield-checkmark', email: 'superadmin@worksync.io', hint: 'Full control across every branch' },
  { role: 'branch_admin', label: 'Branch Admin', icon: 'business', email: 'priya.verma@worksync.io', hint: 'Manage your branch team & approvals' },
  { role: 'employee', label: 'Employee', icon: 'person', email: 'employee@worksync.io', hint: 'Attendance, leaves, payslips & tasks' },
];

/* ------------------------------------------------------------------ */
/*  Input shell: border, fill and glow animate on focus                */
/* ------------------------------------------------------------------ */

const FieldBox: React.FC<{ focused: boolean; children: React.ReactNode }> = ({ focused, children }) => {
  const a = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.timing(a, { toValue: focused ? 1 : 0, duration: 200, useNativeDriver: false }).start();
  }, [focused, a]);

  return (
    <Animated.View
      style={[
        styles.inputRow,
        {
          borderColor: a.interpolate({ inputRange: [0, 1], outputRange: ['#E2E8F0', BLUE] }),
          backgroundColor: a.interpolate({ inputRange: [0, 1], outputRange: ['#F8FAFC', '#FFFFFF'] }),
          shadowColor: BLUE,
          shadowOffset: { width: 0, height: 5 },
          shadowRadius: 12,
          shadowOpacity: a.interpolate({ inputRange: [0, 1], outputRange: [0, 0.2] }),
        },
      ]}
    >
      {children}
    </Animated.View>
  );
};

/* ------------------------------------------------------------------ */
/*  Screen                                                             */
/* ------------------------------------------------------------------ */

export const LoginScreen: React.FC<{ navigation: any }> = ({ navigation }) => {
  const { login, loginWithFace, loginWithFingerprint } = useAuth();
  const [bioLoginOpen, setBioLoginOpen] = useState(false);
  const [bioLockedUntil, setBioLockedUntil] = useState(0);
  const [bioFailedCount, setBioFailedCount] = useState(0);

  useEffect(() => {
    getBioLoginLock().then((st) => {
      setBioFailedCount(st.failedCount);
      setBioLockedUntil(st.lockedUntil);
    });
  }, []);

  const isBioLocked24h = bioLockedUntil > Date.now();
  const [selectedRole, setSelectedRole] = useState<UserRole>('super_admin');
  const [email, setEmail] = useState('superadmin@worksync.io');
  const [password, setPassword] = useState('password123');
  const [showPass, setShowPass] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);
  const [focusedField, setFocusedField] = useState<'email' | 'password' | null>(null);
  const [errorMsg, setErrorMsg] = useState('');
  const [loading, setLoading] = useState(false);
  const [barWidth, setBarWidth] = useState(0);

  // animation values
  const enter = useRef(new Animated.Value(0)).current; // page entrance 0 → 1
  const float = useRef(new Animated.Value(0)).current; // idle float 0 ↔ 1
  const tilt = useRef(new Animated.Value(-1)).current; // logo tilt -1 ↔ 1
  const pill = useRef(new Animated.Value(0)).current; // role indicator position (index)
  const shake = useRef(new Animated.Value(0)).current;
  const bioPulse = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.timing(enter, {
      toValue: 1,
      duration: 1000,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: USE_NATIVE,
    }).start();

    const floatLoop = Animated.loop(
      Animated.sequence([
        Animated.timing(float, { toValue: 1, duration: 2800, easing: Easing.inOut(Easing.sin), useNativeDriver: USE_NATIVE }),
        Animated.timing(float, { toValue: 0, duration: 2800, easing: Easing.inOut(Easing.sin), useNativeDriver: USE_NATIVE }),
      ])
    );
    const tiltLoop = Animated.loop(
      Animated.sequence([
        Animated.timing(tilt, { toValue: 1, duration: 3200, easing: Easing.inOut(Easing.sin), useNativeDriver: USE_NATIVE }),
        Animated.timing(tilt, { toValue: -1, duration: 3200, easing: Easing.inOut(Easing.sin), useNativeDriver: USE_NATIVE }),
      ])
    );
    const bioLoop = Animated.loop(
      Animated.timing(bioPulse, { toValue: 1, duration: 1900, easing: Easing.out(Easing.quad), useNativeDriver: USE_NATIVE })
    );

    floatLoop.start();
    tiltLoop.start();
    bioLoop.start();
    return () => {
      floatLoop.stop();
      tiltLoop.stop();
      bioLoop.stop();
    };
  }, [enter, float, tilt, bioPulse]);

  /** Staggered reveal driven by the single `enter` value. */
  const reveal = (start: number) => {
    const end = Math.min(start + 0.35, 1);
    return {
      opacity: enter.interpolate({ inputRange: [start, end], outputRange: [0, 1], extrapolate: 'clamp' as const }),
      transform: [
        {
          translateY: enter.interpolate({ inputRange: [start, end], outputRange: [20, 0], extrapolate: 'clamp' as const }),
        },
      ],
    };
  };

  const showError = (msg: string) => {
    setErrorMsg(msg);
    shake.setValue(0);
    Animated.sequence([
      Animated.timing(shake, { toValue: 1, duration: 60, useNativeDriver: USE_NATIVE }),
      Animated.timing(shake, { toValue: -1, duration: 90, useNativeDriver: USE_NATIVE }),
      Animated.timing(shake, { toValue: 1, duration: 90, useNativeDriver: USE_NATIVE }),
      Animated.timing(shake, { toValue: 0, duration: 60, useNativeDriver: USE_NATIVE }),
    ]).start();
  };

  const handleRoleSelect = (opt: (typeof ROLE_OPTIONS)[number], idx: number) => {
    setSelectedRole(opt.role);
    setEmail(opt.email);
    setPassword('password123');
    setErrorMsg('');
    Animated.spring(pill, { toValue: idx, friction: 8, tension: 90, useNativeDriver: USE_NATIVE }).start();
  };

  const handleLogin = async () => {
    setErrorMsg('');
    if (!email.trim() || password.length < 6) {
      showError('Please enter a valid corporate email and password (min 6 chars).');
      return;
    }
    setLoading(true);
    try {
      await login(email.trim().toLowerCase(), password, selectedRole);
      await resetBioLoginLock();
      setBioFailedCount(0);
      setBioLockedUntil(0);
    } catch (err: any) {
      showError(err?.message || 'Invalid email or password. Please verify your credentials.');
    } finally {
      setLoading(false);
    }
  };

  const onBarLayout = (e: LayoutChangeEvent) => setBarWidth(e.nativeEvent.layout.width);

  // role bar: padding 4, gap 4 → each tab width
  const tabW = barWidth > 0 ? (barWidth - 8 - 8) / 3 : 0;
  const activeOpt = ROLE_OPTIONS.find((o) => o.role === selectedRole)!;

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView
          contentContainerStyle={styles.scroll}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          {/* ---------------- Hero ---------------- */}
          <LinearGradient
            colors={['#050F2E', '#0F2557', '#1D4ED8']}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={styles.heroHeader}
          >
            {/* floating light orbs */}
            <Animated.View
              pointerEvents="none"
              style={[
                styles.orbTop,
                { transform: [{ translateY: float.interpolate({ inputRange: [0, 1], outputRange: [0, 14] }) }] },
              ]}
            />
            <Animated.View
              pointerEvents="none"
              style={[
                styles.orbBottom,
                { transform: [{ translateY: float.interpolate({ inputRange: [0, 1], outputRange: [8, -10] }) }] },
              ]}
            />
            <View pointerEvents="none" style={styles.ringDeco} />

            {/* floating glass chips for depth */}
            <Animated.View
              pointerEvents="none"
              style={[
                styles.glassChip,
                { top: 30, right: 28 },
                {
                  transform: [
                    { translateY: float.interpolate({ inputRange: [0, 1], outputRange: [-5, 6] }) },
                    { rotate: tilt.interpolate({ inputRange: [-1, 1], outputRange: ['-8deg', '8deg'] }) },
                  ],
                },
              ]}
            >
              <Ionicons name="shield-checkmark" size={17} color="#FFFFFF" />
            </Animated.View>
            <Animated.View
              pointerEvents="none"
              style={[
                styles.glassChip,
                styles.glassChipSm,
                { top: 92, right: 78 },
                {
                  transform: [
                    { translateY: float.interpolate({ inputRange: [0, 1], outputRange: [6, -6] }) },
                    { rotate: tilt.interpolate({ inputRange: [-1, 1], outputRange: ['7deg', '-7deg'] }) },
                  ],
                },
              ]}
            >
              <Ionicons name="finger-print" size={15} color="#BFDBFE" />
            </Animated.View>

            {/* brand */}
            <Animated.View style={[styles.brandRow, reveal(0)]}>
              <Animated.View
                style={{
                  transform: [
                    { perspective: 600 },
                    { rotateY: tilt.interpolate({ inputRange: [-1, 1], outputRange: ['-14deg', '14deg'] }) },
                    { translateY: float.interpolate({ inputRange: [0, 1], outputRange: [-2, 3] }) },
                  ],
                }}
              >
                <View style={styles.logoWrap}>
                  <View style={[styles.logoExtrude, { top: 6, left: 3, opacity: 0.4 }]} />
                  <LinearGradient colors={['#60A5FA', '#2563EB']} style={styles.logoFace}>
                    <Ionicons name="people" size={22} color="#FFFFFF" />
                    <LinearGradient
                      pointerEvents="none"
                      colors={['rgba(255,255,255,0.45)', 'rgba(255,255,255,0)']}
                      start={{ x: 0, y: 0 }}
                      end={{ x: 0.8, y: 0.8 }}
                      style={StyleSheet.absoluteFill}
                    />
                  </LinearGradient>
                </View>
              </Animated.View>
              <View>
                <Text style={styles.brandName}>WorkSync</Text>
                <Text style={styles.brandTag}>Enterprise HRMS</Text>
              </View>
            </Animated.View>

            <Animated.View style={reveal(0.1)}>
              <Text style={styles.heroTitle}>Welcome Back</Text>
              <Text style={styles.heroSub}>Sign in to continue to your workspace</Text>
            </Animated.View>
          </LinearGradient>

          {/* ---------------- Sheet ---------------- */}
          <Animated.View
            style={[
              styles.sheet,
              SHADOWS.card3D,
              {
                opacity: enter.interpolate({ inputRange: [0.15, 0.6], outputRange: [0, 1], extrapolate: 'clamp' }),
                transform: [
                  { translateY: enter.interpolate({ inputRange: [0.1, 0.7], outputRange: [70, 0], extrapolate: 'clamp' }) },
                ],
              },
            ]}
          >
            {/* Role switcher with sliding indicator */}
            <Text style={styles.sectionLabel}>Sign in as</Text>
            <View style={styles.roleBar} onLayout={onBarLayout}>
              {tabW > 0 && (
                <Animated.View
                  pointerEvents="none"
                  style={[
                    styles.rolePill,
                    SHADOWS.soft,
                    {
                      width: tabW,
                      transform: [
                        {
                          translateX: pill.interpolate({
                            inputRange: [0, 1, 2],
                            outputRange: [0, tabW + 4, (tabW + 4) * 2],
                          }),
                        },
                      ],
                    },
                  ]}
                >
                  <LinearGradient
                    colors={['#3B82F6', '#1D4ED8']}
                    start={{ x: 0, y: 0 }}
                    end={{ x: 1, y: 1 }}
                    style={StyleSheet.absoluteFill}
                  />
                </Animated.View>
              )}

              {ROLE_OPTIONS.map((opt, idx) => {
                const active = selectedRole === opt.role;
                return (
                  <Pressable key={opt.role} onPress={() => handleRoleSelect(opt, idx)} style={styles.roleTab}>
                    <Ionicons name={opt.icon} size={15} color={active ? '#FFFFFF' : COLORS.textMuted} />
                    <Text style={[styles.roleTxt, active && styles.roleTxtActive]} numberOfLines={1}>
                      {opt.label}
                    </Text>
                  </Pressable>
                );
              })}
            </View>
            <Text style={styles.roleHint}>{activeOpt.hint}</Text>

            {errorMsg ? (
              <Animated.View
                style={[
                  styles.errorBanner,
                  {
                    transform: [
                      { translateX: shake.interpolate({ inputRange: [-1, 1], outputRange: [-7, 7] }) },
                    ],
                  },
                ]}
              >
                <Ionicons name="alert-circle" size={16} color={COLORS.rose} />
                <Text style={styles.errorTxt}>{errorMsg}</Text>
              </Animated.View>
            ) : null}

            {/* Email */}
            <Animated.View style={reveal(0.3)}>
              <Text style={styles.fieldLabel}>Corporate Email</Text>
              <FieldBox focused={focusedField === 'email'}>
                <Ionicons
                  name="mail-outline"
                  size={18}
                  color={focusedField === 'email' ? BLUE : COLORS.textMuted}
                />
                <TextInput
                  style={styles.input}
                  placeholder="name@worksync.io"
                  placeholderTextColor="#94A3B8"
                  autoCapitalize="none"
                  keyboardType="email-address"
                  value={email}
                  onFocus={() => setFocusedField('email')}
                  onBlur={() => setFocusedField(null)}
                  onChangeText={setEmail}
                />
              </FieldBox>
            </Animated.View>

            {/* Password */}
            <Animated.View style={reveal(0.4)}>
              <Text style={styles.fieldLabel}>Password</Text>
              <FieldBox focused={focusedField === 'password'}>
                <Ionicons
                  name="lock-closed-outline"
                  size={18}
                  color={focusedField === 'password' ? BLUE : COLORS.textMuted}
                />
                <TextInput
                  style={styles.input}
                  placeholder="Enter your password"
                  placeholderTextColor="#94A3B8"
                  secureTextEntry={!showPass}
                  value={password}
                  onFocus={() => setFocusedField('password')}
                  onBlur={() => setFocusedField(null)}
                  onChangeText={setPassword}
                />
                <Pressable onPress={() => setShowPass(!showPass)} hitSlop={8}>
                  <Ionicons
                    name={showPass ? 'eye-off-outline' : 'eye-outline'}
                    size={18}
                    color={COLORS.textMuted}
                  />
                </Pressable>
              </FieldBox>
            </Animated.View>

            {/* Remember + Forgot */}
            <Animated.View style={[styles.metaRow, reveal(0.5)]}>
              <Pressable onPress={() => setRememberMe(!rememberMe)} style={styles.rememberRow} hitSlop={8}>
                <Ionicons
                  name={rememberMe ? 'checkbox' : 'square-outline'}
                  size={18}
                  color={rememberMe ? BLUE : COLORS.textMuted}
                />
                <Text style={styles.rememberTxt}>Remember me</Text>
              </Pressable>

              <Pressable onPress={() => navigation.navigate('ForgotOtp')} hitSlop={8}>
                <Text style={styles.forgotText}>Forgot Password?</Text>
              </Pressable>
            </Animated.View>

            {/* Sign in */}
            <Animated.View style={reveal(0.6)}>
              <GradientButton3D
                title="Sign In to WorkSync"
                icon="log-in-outline"
                onPress={handleLogin}
                loading={loading}
                colors={['#2563EB', '#1E3A8A']}
                style={{ marginTop: 6 }}
              />
            </Animated.View>

            <Animated.View style={reveal(0.7)}>
              <View style={styles.dividerRow}>
                <View style={styles.line} />
                <Text style={styles.dividerText}>Or quick unlock</Text>
                <View style={styles.line} />
              </View>

              <Pressable
                disabled={isBioLocked24h}
                onPress={() => setBioLoginOpen(true)}
                style={[
                  styles.bioCard,
                  SHADOWS.soft,
                  isBioLocked24h && { opacity: 0.5, backgroundColor: '#F1F5F9', borderColor: '#CBD5E1' },
                ]}
              >
                <View style={styles.bioIconWrap}>
                  {!isBioLocked24h && (
                    <Animated.View
                      pointerEvents="none"
                      style={[
                        styles.bioRing,
                        {
                          opacity: bioPulse.interpolate({ inputRange: [0, 1], outputRange: [0.55, 0] }),
                          transform: [{ scale: bioPulse.interpolate({ inputRange: [0, 1], outputRange: [0.8, 1.7] }) }],
                        },
                      ]}
                    />
                  )}
                  <Ionicons
                    name={isBioLocked24h ? 'lock-closed' : 'scan-outline'}
                    size={22}
                    color={isBioLocked24h ? '#94A3B8' : BLUE}
                  />
                </View>
                <Text style={[styles.bioTxt, isBioLocked24h && { color: '#64748B' }]}>
                  {isBioLocked24h ? 'Biometric Locked (24h)' : 'Face ID / Fingerprint Login'}
                </Text>
              </Pressable>

              {isBioLocked24h ? (
                <View
                  style={{
                    flexDirection: 'row',
                    alignItems: 'center',
                    gap: 8,
                    marginTop: 10,
                    paddingHorizontal: 12,
                    paddingVertical: 9,
                    borderRadius: 12,
                    backgroundColor: '#FFF1F2',
                    borderWidth: 1,
                    borderColor: '#FECDD3',
                  }}
                >
                  <Ionicons name="alert-circle" size={16} color="#E11D48" />
                  <Text style={{ flex: 1, fontSize: 11.5, fontWeight: '600', color: '#BE123C' }}>
                    5 failed biometric attempts! Biometric login is disabled for 24 hours. Please sign in with Email &amp; Password.
                  </Text>
                </View>
              ) : null}

              <SciFiBiometricModal
                visible={bioLoginOpen}
                mode="verify"
                title="Biometric Quick Sign-In"
                subtitle={`Verify Face ID or Fingerprint (${bioFailedCount}/5 failed tries)`}
                allowFace={true}
                allowFingerprint={true}
                onClose={() => setBioLoginOpen(false)}
                onSuccess={async ({ faceSnapshotBase64, fingerprintVerified, method }) => {
                  try {
                    if (method === 'face' && faceSnapshotBase64) {
                      await loginWithFace(faceSnapshotBase64);
                    } else if (method === 'fingerprint' && fingerprintVerified) {
                      await loginWithFingerprint();
                    }
                    await resetBioLoginLock();
                    setBioFailedCount(0);
                    setBioLockedUntil(0);
                    setBioLoginOpen(false);
                  } catch (err: any) {
                    const nextLock = await recordBioLoginFailure();
                    setBioFailedCount(nextLock.failedCount);
                    setBioLockedUntil(nextLock.lockedUntil);
                    if (nextLock.lockedUntil > Date.now()) {
                      setBioLoginOpen(false);
                      throw new Error(
                        '5 failed attempts! Biometric login is now locked for 24 hours. Use Email & Password.'
                      );
                    }
                    throw new Error(
                      `${err?.message || 'Biometric login failed.'} (Attempt ${nextLock.failedCount}/5)`
                    );
                  }
                }}
              />

              <View style={styles.secureRow}>
                <Ionicons name="lock-closed" size={11} color="#94A3B8" />
                <Text style={styles.secureTxt}>Secure, encrypted sign-in</Text>
              </View>
            </Animated.View>
          </Animated.View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
};

/* ------------------------------------------------------------------ */
/*  Styles                                                             */
/* ------------------------------------------------------------------ */

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: '#050F2E' },
  scroll: { flexGrow: 1, paddingBottom: 28, backgroundColor: '#F4F7FC' },

  heroHeader: {
    paddingTop: 22,
    paddingBottom: 54,
    paddingHorizontal: 22,
    borderBottomLeftRadius: 36,
    borderBottomRightRadius: 36,
    overflow: 'hidden',
  },
  orbTop: {
    position: 'absolute',
    top: -50,
    right: -40,
    width: 190,
    height: 190,
    borderRadius: 95,
    backgroundColor: 'rgba(96,165,250,0.18)',
  },
  orbBottom: {
    position: 'absolute',
    bottom: -40,
    left: -30,
    width: 150,
    height: 150,
    borderRadius: 75,
    backgroundColor: 'rgba(59,130,246,0.16)',
  },
  ringDeco: {
    position: 'absolute',
    top: -20,
    right: 10,
    width: 170,
    height: 170,
    borderRadius: 85,
    borderWidth: 1,
    borderColor: 'rgba(191,219,254,0.16)',
  },
  glassChip: {
    position: 'absolute',
    width: 40,
    height: 40,
    borderRadius: 13,
    backgroundColor: 'rgba(255,255,255,0.14)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.28)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  glassChipSm: { width: 32, height: 32, borderRadius: 10 },

  brandRow: { flexDirection: 'row', alignItems: 'center', gap: 12, marginBottom: 20 },
  logoWrap: { width: 46, height: 46 },
  logoExtrude: {
    position: 'absolute',
    width: 46,
    height: 46,
    borderRadius: 15,
    backgroundColor: '#0B1E4E',
  },
  logoFace: {
    width: 46,
    height: 46,
    borderRadius: 15,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.5)',
  },
  brandName: { fontSize: 17, fontWeight: '800', color: '#FFFFFF', letterSpacing: -0.2 },
  brandTag: { fontSize: 11, color: '#BFDBFE', fontWeight: '600', marginTop: 1 },
  heroTitle: { fontSize: 30, fontWeight: '800', color: '#FFFFFF', letterSpacing: -0.7 },
  heroSub: { fontSize: 13, color: '#DBEAFE', marginTop: 5, fontWeight: '500' },

  sheet: {
    marginTop: -30,
    marginHorizontal: 16,
    backgroundColor: '#FFFFFF',
    borderRadius: 28,
    padding: 18,
    borderWidth: 1,
    borderColor: '#E6ECF5',
  },
  sectionLabel: { fontSize: 12, fontWeight: '800', color: '#334155', marginBottom: 8 },

  roleBar: {
    flexDirection: 'row',
    backgroundColor: '#EEF2F8',
    borderRadius: 15,
    padding: 4,
    gap: 4,
  },
  rolePill: {
    position: 'absolute',
    top: 4,
    bottom: 4,
    left: 4,
    borderRadius: 11,
    overflow: 'hidden',
  },
  roleTab: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 4,
    paddingVertical: 10,
    paddingHorizontal: 4,
    borderRadius: 11,
  },
  roleTxt: { fontSize: 10.5, fontWeight: '700', color: '#475569' },
  roleTxtActive: { color: '#FFFFFF' },
  roleHint: { fontSize: 11.5, color: COLORS.textMuted, fontWeight: '500', marginTop: 8, marginBottom: 14 },

  errorBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: '#FEF2F2',
    borderWidth: 1,
    borderColor: '#FECACA',
    borderRadius: 12,
    padding: 10,
    marginBottom: 12,
  },
  errorTxt: { flex: 1, fontSize: 11.5, fontWeight: '600', color: COLORS.rose },

  fieldLabel: { fontSize: 11.5, fontWeight: '700', color: '#334155', marginBottom: 6, marginTop: 4 },
  inputRow: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1.5,
    borderRadius: 15,
    paddingHorizontal: 16,
    height: 52,
    gap: 12,
    marginBottom: 10,
  },
  input: { flex: 1, fontSize: 14, color: COLORS.text, fontWeight: '500', paddingLeft: 6 },

  metaRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 2,
    marginBottom: 12,
  },
  rememberRow: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  rememberTxt: { fontSize: 12, color: '#475569', fontWeight: '600' },
  forgotText: { fontSize: 12, fontWeight: '700', color: BLUE },

  dividerRow: { flexDirection: 'row', alignItems: 'center', gap: 10, marginTop: 18, marginBottom: 14 },
  line: { flex: 1, height: 1, backgroundColor: '#E2E8F0' },
  dividerText: { fontSize: 11, color: COLORS.textMuted, fontWeight: '600' },

  bioCard: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
    paddingVertical: 12,
    borderRadius: 15,
    backgroundColor: '#F8FAFC',
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  bioIconWrap: { width: 30, height: 30, alignItems: 'center', justifyContent: 'center' },
  bioRing: {
    position: 'absolute',
    width: 30,
    height: 30,
    borderRadius: 15,
    borderWidth: 1.5,
    borderColor: BLUE,
  },
  bioTxt: { fontSize: 12.5, fontWeight: '700', color: '#0F172A' },

  secureRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 5,
    marginTop: 16,
  },
  secureTxt: { fontSize: 10.5, color: '#94A3B8', fontWeight: '600' },
});