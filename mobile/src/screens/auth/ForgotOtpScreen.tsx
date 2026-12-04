import React, { useEffect, useRef, useState } from 'react';
import {
  Alert,
  Animated,
  Easing,
  Image,
  KeyboardAvoidingView,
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
import { apiRequest } from '../../api/client';
import { GradientButton3D } from '../../components/UI3D';

const USE_NATIVE = Platform.OS !== 'web';
const BLUE = '#2563EB';
const OTP_LEN = 6;
const RESEND_SECONDS = 30;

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

export const ForgotOtpScreen: React.FC<{ navigation: any }> = ({ navigation }) => {
  const [step, setStep] = useState<1 | 2>(1);
  const [email, setEmail] = useState('');
  const [digits, setDigits] = useState<string[]>(Array(OTP_LEN).fill(''));
  const [newPassword, setNewPassword] = useState('');
  const [showPass, setShowPass] = useState(false);
  const [loading, setLoading] = useState(false);
  const [cooldown, setCooldown] = useState(0);
  const [focusedField, setFocusedField] = useState<'email' | 'password' | null>(null);
  const [focusedBox, setFocusedBox] = useState<number | null>(null);
  const inputRefs = useRef<any[]>([]);

  // animation values
  const enter = useRef(new Animated.Value(0)).current;
  const float = useRef(new Animated.Value(0)).current;
  const tilt = useRef(new Animated.Value(-1)).current;
  const spin = useRef(new Animated.Value(0)).current;
  const formAnim = useRef(new Animated.Value(1)).current;
  const progress = useRef(new Animated.Value(0.5)).current;
  const shake = useRef(new Animated.Value(0)).current;
  const pops = useRef(Array.from({ length: OTP_LEN }, () => new Animated.Value(1))).current;

  useEffect(() => {
    Animated.timing(enter, {
      toValue: 1,
      duration: 1000,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: USE_NATIVE,
    }).start();

    const floatLoop = Animated.loop(
      Animated.sequence([
        Animated.timing(float, { toValue: 1, duration: 2600, easing: Easing.inOut(Easing.sin), useNativeDriver: USE_NATIVE }),
        Animated.timing(float, { toValue: 0, duration: 2600, easing: Easing.inOut(Easing.sin), useNativeDriver: USE_NATIVE }),
      ])
    );
    const tiltLoop = Animated.loop(
      Animated.sequence([
        Animated.timing(tilt, { toValue: 1, duration: 3200, easing: Easing.inOut(Easing.sin), useNativeDriver: USE_NATIVE }),
        Animated.timing(tilt, { toValue: -1, duration: 3200, easing: Easing.inOut(Easing.sin), useNativeDriver: USE_NATIVE }),
      ])
    );
    const spinLoop = Animated.loop(
      Animated.timing(spin, { toValue: 1, duration: 20000, easing: Easing.linear, useNativeDriver: USE_NATIVE })
    );

    floatLoop.start();
    tiltLoop.start();
    spinLoop.start();
    return () => {
      floatLoop.stop();
      tiltLoop.stop();
      spinLoop.stop();
    };
  }, [enter, float, tilt, spin]);

  // Transition between step 1 and step 2
  useEffect(() => {
    formAnim.setValue(0);
    Animated.timing(formAnim, {
      toValue: 1,
      duration: 450,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: USE_NATIVE,
    }).start();
    Animated.timing(progress, {
      toValue: step === 1 ? 0.5 : 1,
      duration: 500,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: false,
    }).start();
  }, [step, formAnim, progress]);

  // Resend countdown
  useEffect(() => {
    if (cooldown <= 0) return;
    const t = setTimeout(() => setCooldown((c) => c - 1), 1000);
    return () => clearTimeout(t);
  }, [cooldown]);

  const shakeOtp = () => {
    shake.setValue(0);
    Animated.sequence([
      Animated.timing(shake, { toValue: 1, duration: 60, useNativeDriver: USE_NATIVE }),
      Animated.timing(shake, { toValue: -1, duration: 90, useNativeDriver: USE_NATIVE }),
      Animated.timing(shake, { toValue: 1, duration: 90, useNativeDriver: USE_NATIVE }),
      Animated.timing(shake, { toValue: 0, duration: 60, useNativeDriver: USE_NATIVE }),
    ]).start();
  };

  const popBox = (idx: number) => {
    Animated.sequence([
      Animated.spring(pops[idx], { toValue: 1.14, friction: 4, tension: 200, useNativeDriver: USE_NATIVE }),
      Animated.spring(pops[idx], { toValue: 1, friction: 5, useNativeDriver: USE_NATIVE }),
    ]).start();
  };

  /* ---------- OTP input handling ---------- */

  const handleDigitChange = (val: string, idx: number) => {
    const onlyNums = val.replace(/[^0-9]/g, '');

    // Paste / SMS autofill: spread across boxes
    if (onlyNums.length > 2) {
      const next = [...digits];
      onlyNums
        .slice(0, OTP_LEN - idx)
        .split('')
        .forEach((ch, k) => {
          next[idx + k] = ch;
          popBox(idx + k);
        });
      setDigits(next);
      const last = Math.min(idx + onlyNums.length, OTP_LEN - 1);
      inputRefs.current[last]?.focus();
      return;
    }

    const clean = onlyNums.slice(-1);
    const next = [...digits];
    next[idx] = clean;
    setDigits(next);
    if (clean) {
      popBox(idx);
      if (idx < OTP_LEN - 1) inputRefs.current[idx + 1]?.focus();
    }
  };

  const handleKeyPress = (key: string, idx: number) => {
    if (key === 'Backspace' && !digits[idx] && idx > 0) {
      const next = [...digits];
      next[idx - 1] = '';
      setDigits(next);
      inputRefs.current[idx - 1]?.focus();
    }
  };

  /* ---------- API ---------- */

  const handleSendOtp = async () => {
    if (!email.trim()) {
      Alert.alert('Email Required', 'Enter your corporate email address.');
      return;
    }
    setLoading(true);
    try {
      const res = await apiRequest('/auth/forgot-password', {
        method: 'POST',
        body: { email: email.trim() },
        token: null,
      });
      Alert.alert('OTP Sent', res?.message || 'Check your email or server log for your 6-digit OTP.');
      setDigits(Array(OTP_LEN).fill(''));
      setCooldown(RESEND_SECONDS);
      setStep(2);
      setTimeout(() => inputRefs.current[0]?.focus(), 500);
    } catch (err: any) {
      Alert.alert('Error', err?.message || 'Unable to send OTP.');
    } finally {
      setLoading(false);
    }
  };

  const handleResend = async () => {
    if (cooldown > 0 || loading) return;
    setLoading(true);
    try {
      const res = await apiRequest('/auth/forgot-password', {
        method: 'POST',
        body: { email: email.trim() },
        token: null,
      });
      Alert.alert('OTP Sent', res?.message || 'Check your email or server log for your 6-digit OTP.');
      setDigits(Array(OTP_LEN).fill(''));
      setCooldown(RESEND_SECONDS);
      inputRefs.current[0]?.focus();
    } catch (err: any) {
      Alert.alert('Error', err?.message || 'Unable to send OTP.');
    } finally {
      setLoading(false);
    }
  };

  const handleReset = async () => {
    const otp = digits.join('');
    if (otp.length < OTP_LEN || newPassword.length < 6) {
      shakeOtp();
      Alert.alert('Invalid Input', 'Enter the 6-digit OTP and password (min 6 characters).');
      return;
    }
    setLoading(true);
    try {
      await apiRequest('/auth/reset-password', {
        method: 'POST',
        body: { email: email.trim(), otp, newPassword },
        token: null,
      });
      Alert.alert('Success', 'Password reset! Sign in with your new password.', [
        { text: 'Go to Login', onPress: () => navigation.goBack() },
      ]);
    } catch (err: any) {
      shakeOtp();
      Alert.alert('Error', err?.message || 'Failed to reset password.');
    } finally {
      setLoading(false);
    }
  };

  /* ---------- derived ---------- */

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

  const stepStyle = {
    opacity: formAnim,
    transform: [{ translateX: formAnim.interpolate({ inputRange: [0, 1], outputRange: [step === 2 ? 28 : -28, 0] }) }],
  };

  const spinDeg = spin.interpolate({ inputRange: [0, 1], outputRange: ['0deg', '360deg'] });
  const otpFull = digits.every((d) => d !== '');

  return (
    <SafeAreaView style={styles.safe}>
      {/* soft tinted backdrop */}
      <LinearGradient colors={['#DCE8FF', '#F4F7FC']} style={styles.backdrop} pointerEvents="none" />
      <Animated.View
        pointerEvents="none"
        style={[
          styles.blob,
          { transform: [{ translateY: float.interpolate({ inputRange: [0, 1], outputRange: [0, 16] }) }] },
        ]}
      />

      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView
          contentContainerStyle={styles.scroll}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          {/* top bar: back + step progress */}
          <Animated.View style={[styles.topBar, reveal(0)]}>
            <Pressable
              onPress={() => (step === 2 ? setStep(1) : navigation.goBack())}
              style={[styles.backBtn, SHADOWS.soft]}
              hitSlop={8}
            >
              <Ionicons name="arrow-back" size={20} color={COLORS.navyDark} />
            </Pressable>

            <View style={styles.progressWrap}>
              <Text style={styles.stepText}>Step {step} of 2</Text>
              <View style={styles.progressTrack}>
                <Animated.View
                  style={[
                    styles.progressFill,
                    { width: progress.interpolate({ inputRange: [0, 1], outputRange: ['0%', '100%'] }) },
                  ]}
                />
              </View>
            </View>
          </Animated.View>

          {/* hero stage */}
          <Animated.View
            style={[
              styles.stage,
              {
                opacity: enter.interpolate({ inputRange: [0.05, 0.5], outputRange: [0, 1], extrapolate: 'clamp' }),
                transform: [
                  { scale: enter.interpolate({ inputRange: [0, 0.7], outputRange: [0.85, 1], extrapolate: 'clamp' }) },
                ],
              },
            ]}
          >
            <LinearGradient
              colors={['rgba(37,99,235,0.16)', 'rgba(37,99,235,0.02)']}
              style={styles.halo}
            />

            <Animated.View style={[styles.orbitRing, { transform: [{ rotate: spinDeg }] }]}>
              <View style={styles.satellite} />
            </Animated.View>

            <Animated.View
              style={[
                styles.groundShadow,
                {
                  opacity: float.interpolate({ inputRange: [0, 1], outputRange: [0.9, 0.55] }),
                  transform: [{ scaleX: float.interpolate({ inputRange: [0, 1], outputRange: [1, 0.82] }) }],
                },
              ]}
            />

            {/* 3D shield card */}
            <Animated.View
              style={{
                transform: [
                  { perspective: 800 },
                  { rotateY: tilt.interpolate({ inputRange: [-1, 1], outputRange: ['-12deg', '12deg'] }) },
                  { rotateX: float.interpolate({ inputRange: [0, 1], outputRange: ['4deg', '1deg'] }) },
                  { translateY: float.interpolate({ inputRange: [0, 1], outputRange: [-7, 5] }) },
                ],
              }}
            >
              <View style={styles.cardWrap}>
                <View style={[styles.extrude, { top: 14, left: 7, opacity: 0.2 }]} />
                <View style={[styles.extrude, { top: 7, left: 3, opacity: 0.42 }]} />
                <View style={[styles.cardFace, SHADOWS.card3D]}>
                  <LinearGradient colors={['#FFFFFF', '#DCE8FF']} style={styles.cardFill}>
                    <Image
                      source={require('../../../assets/otp-shield.jpg')}
                      style={styles.shieldImg}
                      resizeMode="contain"
                    />
                  </LinearGradient>
                  <LinearGradient
                    pointerEvents="none"
                    colors={['rgba(255,255,255,0.4)', 'rgba(255,255,255,0)']}
                    start={{ x: 0, y: 0 }}
                    end={{ x: 0.7, y: 0.7 }}
                    style={StyleSheet.absoluteFill}
                  />
                </View>
              </View>
            </Animated.View>

            {/* floating badges */}
            <Animated.View
              style={[
                styles.floatBadge,
                SHADOWS.card3D,
                { top: 26, right: 34 },
                {
                  transform: [
                    { translateY: float.interpolate({ inputRange: [0, 1], outputRange: [-6, 6] }) },
                    { rotate: tilt.interpolate({ inputRange: [-1, 1], outputRange: ['-7deg', '7deg'] }) },
                  ],
                },
              ]}
            >
              <LinearGradient colors={['#3B82F6', '#1D4ED8']} style={styles.badgeIcon}>
                <Ionicons name="lock-closed" size={15} color="#FFFFFF" />
              </LinearGradient>
            </Animated.View>
            <Animated.View
              style={[
                styles.floatBadge,
                SHADOWS.card3D,
                { bottom: 30, left: 32 },
                {
                  transform: [
                    { translateY: float.interpolate({ inputRange: [0, 1], outputRange: [6, -6] }) },
                    { rotate: tilt.interpolate({ inputRange: [-1, 1], outputRange: ['7deg', '-7deg'] }) },
                  ],
                },
              ]}
            >
              <LinearGradient colors={['#10B981', '#047857']} style={styles.badgeIcon}>
                <Ionicons name="key" size={15} color="#FFFFFF" />
              </LinearGradient>
            </Animated.View>
          </Animated.View>

          {/* heading */}
          <Animated.View style={[styles.center, reveal(0.25)]}>
            <Text style={styles.title}>{step === 1 ? 'Reset Password' : 'Verify OTP'}</Text>
            <Text style={styles.sub}>
              {step === 1
                ? 'Enter your corporate email to receive a 6-digit security code'
                : `Enter the 6-digit code sent to\n${email}`}
            </Text>
          </Animated.View>

          {/* form sheet */}
          <Animated.View style={[styles.sheet, SHADOWS.card3D, reveal(0.4)]}>
            <Animated.View style={stepStyle}>
              {step === 1 ? (
                <View style={styles.form}>
                  <View>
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
                    <Text style={styles.helper}>Can&apos;t find the email? Check your spam folder too.</Text>
                  </View>

                  <GradientButton3D
                    title="Send 6-Digit Code"
                    icon="paper-plane-outline"
                    loading={loading}
                    onPress={handleSendOtp}
                    colors={['#2563EB', '#1E3A8A']}
                  />
                </View>
              ) : (
                <View style={styles.form}>
                  <View>
                    <View style={styles.otpHeader}>
                      <Text style={styles.fieldLabel}>Security code</Text>
                      <Pressable onPress={() => setStep(1)} hitSlop={8}>
                        <Text style={styles.linkText}>Change email</Text>
                      </Pressable>
                    </View>

                    <Animated.View
                      style={[
                        styles.otpRow,
                        { transform: [{ translateX: shake.interpolate({ inputRange: [-1, 1], outputRange: [-8, 8] }) }] },
                      ]}
                    >
                      {digits.map((d, idx) => {
                        const focused = focusedBox === idx;
                        return (
                          <Animated.View key={idx} style={{ flex: 1, transform: [{ scale: pops[idx] }] }}>
                            <TextInput
                              ref={(el) => {
                                inputRefs.current[idx] = el;
                              }}
                              style={[
                                styles.otpBox,
                                d ? styles.otpBoxFilled : null,
                                focused ? styles.otpBoxFocused : null,
                              ]}
                              keyboardType="number-pad"
                              maxLength={OTP_LEN}
                              value={d}
                              selectTextOnFocus
                              textContentType={idx === 0 ? 'oneTimeCode' : 'none'}
                              autoComplete={idx === 0 ? 'sms-otp' : 'off'}
                              onFocus={() => setFocusedBox(idx)}
                              onBlur={() => setFocusedBox(null)}
                              onChangeText={(val) => handleDigitChange(val, idx)}
                              onKeyPress={(e) => handleKeyPress(e.nativeEvent.key, idx)}
                            />
                          </Animated.View>
                        );
                      })}
                    </Animated.View>

                    <View style={styles.resendRow}>
                      <Text style={styles.helper}>Didn&apos;t get the code?</Text>
                      {cooldown > 0 ? (
                        <Text style={styles.cooldownText}>
                          Resend in 0:{cooldown.toString().padStart(2, '0')}
                        </Text>
                      ) : (
                        <Pressable onPress={handleResend} hitSlop={8}>
                          <Text style={styles.linkText}>Resend code</Text>
                        </Pressable>
                      )}
                    </View>
                  </View>

                  <View>
                    <Text style={styles.fieldLabel}>New Password</Text>
                    <FieldBox focused={focusedField === 'password'}>
                      <Ionicons
                        name="lock-closed-outline"
                        size={18}
                        color={focusedField === 'password' ? BLUE : COLORS.textMuted}
                      />
                      <TextInput
                        style={styles.input}
                        placeholder="New Password (min 6 chars)"
                        placeholderTextColor="#94A3B8"
                        secureTextEntry={!showPass}
                        value={newPassword}
                        onFocus={() => setFocusedField('password')}
                        onBlur={() => setFocusedField(null)}
                        onChangeText={setNewPassword}
                      />
                      <Pressable onPress={() => setShowPass(!showPass)} hitSlop={8}>
                        <Ionicons
                          name={showPass ? 'eye-off-outline' : 'eye-outline'}
                          size={18}
                          color={COLORS.textMuted}
                        />
                      </Pressable>
                    </FieldBox>
                  </View>

                  <GradientButton3D
                    title="Verify & Reset Password"
                    icon={otpFull ? 'checkmark-circle-outline' : undefined}
                    loading={loading}
                    onPress={handleReset}
                    colors={['#2563EB', '#1E3A8A']}
                  />
                </View>
              )}
            </Animated.View>
          </Animated.View>

          <Animated.View style={[styles.secureRow, reveal(0.55)]}>
            <Ionicons name="lock-closed" size={11} color="#94A3B8" />
            <Text style={styles.secureTxt}>Secure, encrypted account recovery</Text>
          </Animated.View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
};

/* ------------------------------------------------------------------ */
/*  Styles                                                             */
/* ------------------------------------------------------------------ */

const CARD = 124;

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: '#F4F7FC' },
  backdrop: { position: 'absolute', top: 0, left: 0, right: 0, height: 360 },
  blob: {
    position: 'absolute',
    top: -60,
    right: -80,
    width: 240,
    height: 240,
    borderRadius: 120,
    backgroundColor: 'rgba(37,99,235,0.09)',
  },
  scroll: { flexGrow: 1, paddingHorizontal: 20, paddingTop: 12, paddingBottom: 32 },

  topBar: { flexDirection: 'row', alignItems: 'center', gap: 16 },
  backBtn: {
    width: 42,
    height: 42,
    borderRadius: 14,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E2E8F0',
    alignItems: 'center',
    justifyContent: 'center',
  },
  progressWrap: { flex: 1, gap: 6 },
  stepText: { fontSize: 11.5, fontWeight: '700', color: COLORS.textMuted },
  progressTrack: { height: 6, borderRadius: 3, backgroundColor: '#DCE5F3', overflow: 'hidden' },
  progressFill: { height: 6, borderRadius: 3, backgroundColor: BLUE },

  stage: {
    width: 230,
    height: 220,
    alignSelf: 'center',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 6,
  },
  halo: { position: 'absolute', width: 200, height: 200, borderRadius: 100 },
  orbitRing: {
    position: 'absolute',
    width: 210,
    height: 210,
    borderRadius: 105,
    borderWidth: 1,
    borderColor: 'rgba(37,99,235,0.2)',
  },
  satellite: {
    position: 'absolute',
    top: -5,
    alignSelf: 'center',
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: BLUE,
  },
  groundShadow: {
    position: 'absolute',
    bottom: 14,
    width: 96,
    height: 14,
    borderRadius: 50,
    backgroundColor: 'rgba(15,37,87,0.20)',
  },

  cardWrap: { width: CARD, height: CARD },
  extrude: {
    position: 'absolute',
    width: CARD,
    height: CARD,
    borderRadius: 30,
    backgroundColor: '#1E3A8A',
  },
  cardFace: {
    width: CARD,
    height: CARD,
    borderRadius: 30,
    overflow: 'hidden',
    backgroundColor: '#FFFFFF',
    borderWidth: 1.5,
    borderColor: 'rgba(255,255,255,0.75)',
  },
  cardFill: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  shieldImg: { width: CARD - 22, height: CARD - 22 },

  floatBadge: {
    position: 'absolute',
    backgroundColor: 'rgba(255,255,255,0.96)',
    padding: 6,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  badgeIcon: { width: 28, height: 28, borderRadius: 9, alignItems: 'center', justifyContent: 'center' },

  center: { alignItems: 'center', marginTop: 8, marginBottom: 22 },
  title: { fontSize: 28, fontWeight: '800', color: '#0F172A', letterSpacing: -0.6 },
  sub: { fontSize: 13, color: COLORS.textMuted, textAlign: 'center', marginTop: 8, lineHeight: 19, paddingHorizontal: 10 },

  sheet: {
    backgroundColor: '#FFFFFF',
    borderRadius: 28,
    padding: 18,
    borderWidth: 1,
    borderColor: '#E6ECF5',
  },
  form: { gap: 18 },
  fieldLabel: { fontSize: 11.5, fontWeight: '700', color: '#334155', marginBottom: 8 },
  helper: { fontSize: 11.5, color: COLORS.textMuted, fontWeight: '500', marginTop: 8 },
  inputRow: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1.5,
    borderRadius: 15,
    paddingHorizontal: 14,
    height: 52,
    gap: 10,
  },
  input: { flex: 1, fontSize: 14, color: COLORS.text, fontWeight: '500' },

  otpHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  otpRow: { flexDirection: 'row', gap: 8 },
  otpBox: {
    height: 56,
    borderRadius: 14,
    borderWidth: 1.5,
    borderColor: '#D5DEEC',
    backgroundColor: '#F8FAFC',
    textAlign: 'center',
    fontSize: 21,
    fontWeight: '800',
    color: '#0F172A',
  },
  otpBoxFilled: { borderColor: BLUE, backgroundColor: '#EFF6FF' },
  otpBoxFocused: {
    borderColor: BLUE,
    backgroundColor: '#FFFFFF',
    shadowColor: BLUE,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.25,
    shadowRadius: 8,
    elevation: 3,
  },
  resendRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  linkText: { fontSize: 12, fontWeight: '800', color: BLUE, marginTop: 8 },
  cooldownText: { fontSize: 12, fontWeight: '700', color: '#64748B', marginTop: 8 },

  secureRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 5,
    marginTop: 18,
  },
  secureTxt: { fontSize: 10.5, color: '#94A3B8', fontWeight: '600' },
});