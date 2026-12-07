import React, { useEffect, useRef, useState } from 'react';
import {
  ActivityIndicator,
  Animated,
  Easing,
  Modal,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { CameraView, useCameraPermissions } from 'expo-camera';
import * as ImageManipulator from 'expo-image-manipulator';
import * as LocalAuthentication from 'expo-local-authentication';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { apiRequest } from '../api/client';

interface SciFiBiometricModalProps {
  visible: boolean;
  mode: 'enroll' | 'verify';
  title?: string;
  subtitle?: string;
  allowFingerprint?: boolean;
  allowFace?: boolean;
  onClose: () => void;
  onSuccess: (payload: {
    faceSnapshotBase64?: string;
    fingerprintVerified?: boolean;
    method: 'face' | 'fingerprint';
  }) => Promise<void> | void;
}

const FINGER_RIDGE_WIDTHS = [34, 52, 68, 82, 92, 98, 98, 92, 82, 68, 52, 34];

export const SciFiBiometricModal: React.FC<SciFiBiometricModalProps> = ({
  visible,
  mode,
  title,
  subtitle,
  allowFingerprint = true,
  allowFace = true,
  onClose,
  onSuccess,
}) => {
  const cameraRef = useRef<CameraView | null>(null);
  const [permission, requestPermission] = useCameraPermissions();

  const [activeMethod, setActiveMethod] = useState<'face' | 'fingerprint'>(allowFace ? 'face' : 'fingerprint');
  const [statusText, setStatusText] = useState('ALIGN FACE INSIDE CYBER RETICLE');
  const [cameraReady, setCameraReady] = useState(false);
  const [busy, setBusy] = useState(false);
  const busyRef = useRef(false);
  const [verified, setVerified] = useState(false);
  const [faceAligned, setFaceAligned] = useState(false);
  const [fingerFillPct, setFingerFillPct] = useState(0);
  const [attempts, setAttempts] = useState(0);
  const [errorMsg, setErrorMsg] = useState('');

  const spinAnim = useRef(new Animated.Value(0)).current;
  const laserAnim = useRef(new Animated.Value(0)).current;
  const pulseAnim = useRef(new Animated.Value(1)).current;
  const fillAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (!visible) return;
    setVerified(false);
    setFaceAligned(false);
    setErrorMsg('');
    setBusy(false);
    busyRef.current = false;
    setCameraReady(false);
    setFingerFillPct(0);
    setAttempts(0);
    fillAnim.setValue(0);
    setActiveMethod(allowFace ? 'face' : 'fingerprint');
    setStatusText(allowFace ? 'ALIGN FACE INSIDE CYBER RETICLE' : 'PLACE FINGER TO FILL BIOMETRIC LINES');

    const spinLoop = Animated.loop(
      Animated.timing(spinAnim, {
        toValue: 1,
        duration: 9000,
        easing: Easing.linear,
        useNativeDriver: true,
      })
    );
    const laserLoop = Animated.loop(
      Animated.sequence([
        Animated.timing(laserAnim, {
          toValue: 1,
          duration: 1800,
          easing: Easing.inOut(Easing.sin),
          useNativeDriver: true,
        }),
        Animated.timing(laserAnim, {
          toValue: 0,
          duration: 1800,
          easing: Easing.inOut(Easing.sin),
          useNativeDriver: true,
        }),
      ])
    );
    const pulseLoop = Animated.loop(
      Animated.sequence([
        Animated.timing(pulseAnim, {
          toValue: 1.06,
          duration: 1100,
          easing: Easing.inOut(Easing.sin),
          useNativeDriver: true,
        }),
        Animated.timing(pulseAnim, {
          toValue: 1,
          duration: 1100,
          easing: Easing.inOut(Easing.sin),
          useNativeDriver: true,
        }),
      ])
    );

    spinLoop.start();
    laserLoop.start();
    pulseLoop.start();
    const isBlockedToday = Boolean(errorMsg && /LOCKED for today/i.test(errorMsg));
  const isFaceGreen = activeMethod === 'face' ? (verified || faceAligned) && !errorMsg : verified;
  const isFaceRed = activeMethod === 'face' ? Boolean(errorMsg) || !faceAligned : Boolean(errorMsg);
  const hudColor = isFaceRed ? '#F43F5E' : isFaceGreen ? '#10B981' : '#00F0FF';

  return () => {
      spinLoop.stop();
      laserLoop.stop();
      pulseLoop.stop();
    };
  }, [visible, allowFace, spinAnim, laserAnim, pulseAnim, fillAnim]);

  // Silent live Red -> Green face alignment check (identical to Web HUD)
  useEffect(() => {
    if (!visible || activeMethod !== 'face' || !cameraReady || !permission?.granted || verified) {
      return;
    }
    let cancelled = false;
    let timer: ReturnType<typeof setTimeout> | null = null;

    const checkLoop = async () => {
      if (cancelled) return;
      if (!busyRef.current && cameraRef.current) {
        try {
          const snap = await cameraRef.current.takePictureAsync({
            quality: 0.25,
            base64: false,
            shutterSound: false,
            skipProcessing: true,
          });
          if (!cancelled && snap?.uri && !busyRef.current) {
            const small = await ImageManipulator.manipulateAsync(
              snap.uri,
              [{ resize: { width: 240 } }],
              { compress: 0.45, format: ImageManipulator.SaveFormat.JPEG, base64: true }
            );
            if (!cancelled && small?.base64 && !busyRef.current) {
              const res = await apiRequest('/auth/check-face-position', {
                method: 'POST',
                body: { faceSnapshotBase64: `data:image/jpeg;base64,${small.base64}` },
                token: null,
              }).catch(() => ({ detected: false }));
              if (!cancelled && !busyRef.current) {
                const ok = Boolean(res?.detected);
                setFaceAligned(ok);
                setStatusText(ok ? 'FACE LOCKED • READY TO SCAN' : 'POSITION FACE INSIDE CIRCLE');
              }
            }
          }
        } catch {
          // ignore transient camera frame errors
        }
      }
      if (!cancelled) {
        timer = setTimeout(checkLoop, 1200);
      }
    };

    timer = setTimeout(checkLoop, 600);
    return () => {
      cancelled = true;
      if (timer) clearTimeout(timer);
    };
  }, [visible, activeMethod, cameraReady, permission?.granted, verified]);

  // Auto-trigger OS fingerprint sensor as soon as user switches to Fingerprint tab
  useEffect(() => {
    if (visible && activeMethod === 'fingerprint' && !busyRef.current && !verified) {
      const t = setTimeout(() => {
        void handleFingerprintScan();
      }, 250);
      return () => clearTimeout(t);
    }
  }, [visible, activeMethod]);

  const animateFingerFill = (toPct: number) => {
    setFingerFillPct(toPct);
    Animated.timing(fillAnim, {
      toValue: toPct / 100,
      duration: 420,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: false,
    }).start();
  };

  const handleFaceScan = async () => {
    if (busyRef.current) return;
    setErrorMsg('');
    if (!permission?.granted) {
      const res = await requestPermission();
      if (!res.granted) {
        setErrorMsg('Camera permission is required for AI Face Scan.');
        return;
      }
    }

    busyRef.current = true;
    setBusy(true);
    setStatusText('CAPTURING BIOMETRIC MESH...');
    try {
      let base64 = '';
      if (cameraRef.current) {
        const photo = await cameraRef.current.takePictureAsync({
          quality: 0.55,
          base64: false,
        });
        if (photo?.uri) {
          const resized = await ImageManipulator.manipulateAsync(
            photo.uri,
            [{ resize: { width: 480 } }],
            { compress: 0.65, format: ImageManipulator.SaveFormat.JPEG, base64: true }
          );
          base64 = resized?.base64 ? `data:image/jpeg;base64,${resized.base64}` : '';
        }
      }
      if (!base64 || base64.length < 40) {
        throw new Error('Could not capture face frame. Ensure good lighting and retry.');
      }
      setStatusText('VERIFYING BIOMETRIC MATCH...');
      await onSuccess({ faceSnapshotBase64: base64, method: 'face' });
      setVerified(true);
      setStatusText('BIOMETRIC SIGNATURE VERIFIED');
    } catch (err: any) {
      setVerified(false);
      setErrorMsg(err?.message || 'Face scan failed. Please retry.');
      setStatusText('SCAN FAILED • RETRY');
    } finally {
      busyRef.current = false;
      setBusy(false);
    }
  };

  const handleFingerprintScan = async () => {
    if (busyRef.current) return;
    setErrorMsg('');

    if (Platform.OS === 'web') {
      setErrorMsg('Hardware Fingerprint sensor is only available on Android/iOS mobile devices. Please use Face Scan.');
      return;
    }

    busyRef.current = true;
    setBusy(true);
    const nextAttempt = attempts + 1;
    setAttempts(nextAttempt);

    // Fill to 40% while waiting for the real OS hardware fingerprint sensor
    animateFingerFill(40);
    setStatusText(`TOUCH HARDWARE SENSOR (${nextAttempt})...`);

    try {
      const hasHardware = await LocalAuthentication.hasHardwareAsync();
      const isEnrolled = await LocalAuthentication.isEnrolledAsync();
      const types = await LocalAuthentication.supportedAuthenticationTypesAsync();
      const hasFingerprintHardware = types.includes(LocalAuthentication.AuthenticationType.FINGERPRINT);
      if (!hasHardware || !isEnrolled || !hasFingerprintHardware) {
        animateFingerFill(0);
        throw new Error('Dedicated Fingerprint hardware/enrollment not found on this device. Please use Face Scan.');
      }

      const auth = await LocalAuthentication.authenticateAsync({
        promptMessage: title || 'Place Finger on Sensor to Verify',
        cancelLabel: 'Cancel',
        disableDeviceFallback: true,
        requireConfirmation: true,
      });

      if (!auth.success) {
        animateFingerFill(0);
        throw new Error(
          auth.error === 'user_cancel'
            ? 'Fingerprint scan cancelled. Place your real finger on the sensor to punch.'
            : 'Fingerprint did not match! Lift and place your enrolled finger firmly.'
        );
      }

      animateFingerFill(100);
      setVerified(true);
      setStatusText('FINGERPRINT 100% VERIFIED');
      await onSuccess({ fingerprintVerified: true, method: 'fingerprint' });
    } catch (err: any) {
      setVerified(false);
      setErrorMsg(err?.message || 'Biometric verification failed.');
      setStatusText('SENSOR VERIFICATION REQUIRED');
    } finally {
      busyRef.current = false;
      setBusy(false);
    }
  };

  const spinInterpolate = spinAnim.interpolate({
    inputRange: [0, 1],
    outputRange: ['0deg', '360deg'],
  });
  const laserTranslateY = laserAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [-92, 92],
  });
  const fillHeight = fillAnim.interpolate({
    inputRange: [0, 1],
    outputRange: ['0%', '100%'],
  });

  const filledRidgeCount = Math.round((fingerFillPct / 100) * FINGER_RIDGE_WIDTHS.length);

  const isBlockedToday = Boolean(errorMsg && /LOCKED for today/i.test(errorMsg));
  const isFaceGreen = activeMethod === 'face' ? (verified || faceAligned) && !errorMsg : verified;
  const isFaceRed = activeMethod === 'face' ? Boolean(errorMsg) || !faceAligned : Boolean(errorMsg);
  const hudColor = isFaceRed ? '#F43F5E' : isFaceGreen ? '#10B981' : '#00F0FF';

  return (
    <Modal visible={visible} transparent animationType="fade">
      <View style={styles.backdrop}>
        <LinearGradient colors={['#050D22', '#091A3E', '#030816']} style={styles.card}>
          {/* Header */}
          <View style={styles.headerRow}>
            <LinearGradient colors={['#00F0FF', '#2563EB']} style={styles.headIcon}>
              <Ionicons
                name={activeMethod === 'face' ? 'scan-outline' : 'finger-print-outline'}
                size={20}
                color="#030816"
              />
            </LinearGradient>
            <View style={{ flex: 1 }}>
              <Text style={styles.title}>
                {title || (mode === 'enroll' ? 'AI Face Enrollment' : 'Biometric Punch Verification')}
              </Text>
              <Text style={styles.sub}>
                {subtitle || 'Neural Face Scan & Ridge-Fill Fingerprint Guard'}
              </Text>
            </View>
            <Pressable disabled={busy} onPress={onClose} style={[styles.closeBtn, busy && { opacity: 0.45 }]}>
              <Ionicons name="close" size={18} color="#CBD5E1" />
            </Pressable>
          </View>

          {/* Mode Switcher */}
          {mode === 'verify' && allowFace && allowFingerprint && (
            <View style={styles.modeSwitch}>
              <Pressable
                disabled={busy}
                onPress={() => {
                  setErrorMsg('');
                  setActiveMethod('face');
                  setStatusText('ALIGN FACE INSIDE CYBER RETICLE');
                }}
                style={[styles.modeBtn, activeMethod === 'face' && styles.modeBtnActive]}
              >
                <Ionicons name="camera-outline" size={14} color={activeMethod === 'face' ? '#030816' : '#94A3B8'} />
                <Text style={[styles.modeTxt, activeMethod === 'face' && styles.modeTxtActive]}>Face Scan</Text>
              </Pressable>
              <Pressable
                disabled={busy}
                onPress={() => {
                  setErrorMsg('');
                  setActiveMethod('fingerprint');
                  setStatusText('PLACE FINGER TO FILL BIOMETRIC LINES');
                }}
                style={[styles.modeBtn, activeMethod === 'fingerprint' && styles.modeBtnActive]}
              >
                <Ionicons name="finger-print-outline" size={14} color={activeMethod === 'fingerprint' ? '#030816' : '#94A3B8'} />
                <Text style={[styles.modeTxt, activeMethod === 'fingerprint' && styles.modeTxtActive]}>Fingerprint</Text>
              </Pressable>
            </View>
          )}

          {/* Telemetry Pill */}
          <View
            style={[
              styles.telemetryPill,
              isFaceRed
                ? { backgroundColor: 'rgba(244, 63, 94, 0.16)', borderColor: '#F43F5E' }
                : isFaceGreen
                  ? { backgroundColor: 'rgba(16, 185, 129, 0.16)', borderColor: '#10B981' }
                  : null,
            ]}
          >
            <View style={[styles.dot, { backgroundColor: hudColor }]} />
            <Text
              style={[
                styles.telemetryTxt,
                isFaceRed ? { color: '#FDA4AF' } : isFaceGreen ? { color: '#6EE7B7' } : null,
              ]}
            >
              {statusText}
            </Text>
          </View>

          {/* Futuristic HUD Viewport */}
          <View style={styles.hudCenter}>
            <Animated.View
              style={[
                styles.outerRing,
                {
                  transform: [{ rotate: spinInterpolate }],
                  borderColor: hudColor,
                },
              ]}
            />
            {activeMethod === 'face' ? (
              <View style={[styles.cameraCircle, { borderColor: hudColor }]}>
                {permission?.granted ? (
                  <>
                    <CameraView
                      ref={cameraRef}
                      style={StyleSheet.absoluteFill}
                      facing="front"
                      onCameraReady={() => setCameraReady(true)}
                    />
                    {!cameraReady && (
                      <View style={styles.permPlaceholder}>
                        <ActivityIndicator color="#00F0FF" />
                        <Text style={styles.permTxt}>Warming Camera Optics...</Text>
                      </View>
                    )}
                  </>
                ) : (
                  <View style={styles.permPlaceholder}>
                    <Ionicons name="videocam-off-outline" size={34} color="#38BDF8" />
                    <Text style={styles.permTxt}>Camera permission needed</Text>
                    <Pressable onPress={requestPermission} style={styles.permBtn}>
                      <Text style={styles.permBtnTxt}>Grant Camera</Text>
                    </Pressable>
                  </View>
                )}
                <Animated.View
                  style={[
                    styles.laserBeam,
                    {
                      transform: [{ translateY: laserTranslateY }],
                      backgroundColor: hudColor,
                    },
                  ]}
                />
              </View>
            ) : (
              <Pressable onPress={handleFingerprintScan} disabled={busy}>
                <Animated.View
                  style={[
                    styles.fingerCircle,
                    { transform: [{ scale: pulseAnim }] },
                    verified && { borderColor: '#10B981' },
                  ]}
                >
                  {/* Animated Rising Neon Fill Backdrop */}
                  <Animated.View
                    style={[
                      styles.fingerFillBg,
                      {
                        height: fillHeight,
                        backgroundColor: verified ? 'rgba(16, 185, 129, 0.25)' : 'rgba(0, 240, 255, 0.22)',
                      },
                    ]}
                  />
                  {/* Progressive Ridge-Line Stack */}
                  <View style={styles.ridgeStack}>
                    {FINGER_RIDGE_WIDTHS.map((w, idx) => {
                      const ridgeFromBottom = FINGER_RIDGE_WIDTHS.length - 1 - idx;
                      const isFilled = ridgeFromBottom < filledRidgeCount;
                      return (
                        <View
                          key={idx}
                          style={[
                            styles.ridgeLine,
                            {
                              width: w,
                              backgroundColor: isFilled
                                ? verified
                                  ? '#10B981'
                                  : '#00F0FF'
                                : 'rgba(148, 163, 184, 0.28)',
                            },
                          ]}
                        />
                      );
                    })}
                  </View>
                  <Text style={styles.fillPctTxt}>{fingerFillPct}%</Text>
                </Animated.View>
              </Pressable>
            )}
          </View>

          {errorMsg ? (
            <View style={styles.errBox}>
              <Ionicons name="warning-outline" size={15} color="#FDA4AF" />
              <Text style={styles.errTxt}>{errorMsg}</Text>
            </View>
          ) : null}

          {/* Actions */}
          <View style={styles.footerRow}>
            <Pressable disabled={busy} onPress={onClose} style={[styles.cancelBtn, busy && { opacity: 0.45 }]}>
              <Text style={styles.cancelTxt}>Cancel</Text>
            </Pressable>
            <Pressable
              disabled={busy || isBlockedToday || (activeMethod === 'face' && !faceAligned)}
              onPress={activeMethod === 'face' ? handleFaceScan : handleFingerprintScan}
              style={{ flex: 1 }}
            >
              <LinearGradient
                colors={
                  isBlockedToday || (activeMethod === 'face' && !faceAligned && !errorMsg)
                    ? ['#475569', '#334155']
                    : verified || (activeMethod === 'face' && faceAligned && !errorMsg)
                      ? ['#10B981', '#059669']
                      : errorMsg
                        ? ['#F43F5E', '#E11D48']
                        : ['#00F0FF', '#2563EB']
                }
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 0 }}
                style={[
                  styles.scanBtn,
                  (busy || isBlockedToday || (activeMethod === 'face' && !faceAligned)) && { opacity: 0.7 },
                ]}
              >
                {busy ? (
                  <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                    <ActivityIndicator color="#030816" />
                    <Text style={styles.scanBtnTxt}>Processing...</Text>
                  </View>
                ) : (
                  <>
                    <Ionicons
                      name={isBlockedToday ? 'lock-closed' : activeMethod === 'face' ? 'shield-checkmark' : 'finger-print'}
                      size={18}
                      color={errorMsg || isBlockedToday || (activeMethod === 'face' && !faceAligned) ? '#FFFFFF' : '#030816'}
                    />
                    <Text
                      style={[
                        styles.scanBtnTxt,
                        (errorMsg || isBlockedToday || (activeMethod === 'face' && !faceAligned)) && { color: '#FFFFFF' },
                      ]}
                    >
                      {isBlockedToday
                        ? 'Locked Today • Contact Admin'
                        : mode === 'enroll'
                          ? !faceAligned
                            ? 'Position Face Inside Circle'
                            : 'Capture & Lock Face ID'
                          : activeMethod === 'face'
                            ? !faceAligned
                              ? 'Position Face Inside Circle'
                              : errorMsg
                                ? 'Scan Face & Punch Again'
                                : 'Scan Face & Punch'
                            : errorMsg
                              ? 'Retry Fingerprint Scan'
                              : 'Scan Fingerprint'}
                    </Text>
                  </>
                )}
              </LinearGradient>
            </Pressable>
          </View>
        </LinearGradient>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(2, 6, 23, 0.88)',
    justifyContent: 'center',
    padding: 18,
  },
  card: {
    borderRadius: 28,
    padding: 20,
    borderWidth: 1,
    borderColor: 'rgba(0, 240, 255, 0.32)',
    gap: 14,
  },
  headerRow: { flexDirection: 'row', alignItems: 'center', gap: 11 },
  headIcon: {
    width: 40,
    height: 40,
    borderRadius: 13,
    alignItems: 'center',
    justifyContent: 'center',
  },
  title: { fontSize: 16.5, fontWeight: '800', color: '#FFFFFF' },
  sub: { fontSize: 11, color: '#94A3B8', fontWeight: '600', marginTop: 1 },
  closeBtn: {
    width: 34,
    height: 34,
    borderRadius: 11,
    backgroundColor: 'rgba(255,255,255,0.08)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  modeSwitch: {
    flexDirection: 'row',
    backgroundColor: 'rgba(255,255,255,0.06)',
    borderRadius: 12,
    padding: 4,
    gap: 6,
  },
  modeBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: 8,
    borderRadius: 9,
  },
  modeBtnActive: { backgroundColor: '#00F0FF' },
  modeTxt: { fontSize: 12, fontWeight: '700', color: '#94A3B8' },
  modeTxtActive: { color: '#030816' },
  telemetryPill: {
    alignSelf: 'center',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
    paddingHorizontal: 13,
    paddingVertical: 6,
    borderRadius: 999,
    backgroundColor: 'rgba(0, 240, 255, 0.1)',
    borderWidth: 1,
    borderColor: 'rgba(0, 240, 255, 0.28)',
  },
  dot: { width: 7, height: 7, borderRadius: 4 },
  telemetryTxt: { fontSize: 10.5, fontWeight: '800', color: '#67E8F9', letterSpacing: 0.7 },
  hudCenter: {
    height: 238,
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
  },
  outerRing: {
    position: 'absolute',
    width: 230,
    height: 230,
    borderRadius: 115,
    borderWidth: 2,
    borderStyle: 'dashed',
  },
  cameraCircle: {
    width: 206,
    height: 206,
    borderRadius: 103,
    overflow: 'hidden',
    borderWidth: 2.5,
    borderColor: '#00F0FF',
    backgroundColor: '#020817',
    alignItems: 'center',
    justifyContent: 'center',
  },
  fingerCircle: {
    width: 184,
    height: 184,
    borderRadius: 92,
    borderWidth: 2.5,
    borderColor: '#00F0FF',
    backgroundColor: 'rgba(0, 240, 255, 0.05)',
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  fingerFillBg: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
  },
  ridgeStack: {
    alignItems: 'center',
    justifyContent: 'center',
    gap: 5,
    paddingVertical: 8,
  },
  ridgeLine: {
    height: 4,
    borderRadius: 4,
  },
  fillPctTxt: {
    marginTop: 6,
    fontSize: 12,
    fontWeight: '800',
    color: '#67E8F9',
    letterSpacing: 0.8,
  },
  laserBeam: {
    position: 'absolute',
    left: 10,
    right: 10,
    height: 3,
    backgroundColor: '#00F0FF',
  },
  permPlaceholder: { alignItems: 'center', gap: 8, padding: 14 },
  permTxt: { fontSize: 11.5, color: '#CBD5E1', textAlign: 'center', fontWeight: '600' },
  permBtn: {
    backgroundColor: '#00F0FF',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 8,
  },
  permBtnTxt: { fontSize: 11.5, fontWeight: '800', color: '#030816' },
  errBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
    backgroundColor: 'rgba(244, 63, 94, 0.16)',
    borderWidth: 1,
    borderColor: 'rgba(244, 63, 94, 0.45)',
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 9,
  },
  errTxt: { flex: 1, fontSize: 11.5, color: '#FDA4AF', fontWeight: '600' },
  footerRow: { flexDirection: 'row', gap: 10, marginTop: 4 },
  cancelBtn: {
    paddingHorizontal: 16,
    justifyContent: 'center',
    borderRadius: 13,
    backgroundColor: 'rgba(255,255,255,0.08)',
  },
  cancelTxt: { color: '#CBD5E1', fontWeight: '700', fontSize: 13 },
  scanBtn: {
    height: 46,
    borderRadius: 13,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  scanBtnTxt: { fontSize: 13, fontWeight: '800', color: '#030816' },
});
