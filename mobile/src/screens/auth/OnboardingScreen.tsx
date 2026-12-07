import React, { useEffect, useRef, useState } from 'react';
import {
  Animated,
  Easing,
  Image,
  NativeScrollEvent,
  NativeSyntheticEvent,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  View,
  useWindowDimensions,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { COLORS, SHADOWS } from '../../theme/theme';
import { markOnboardingSeen } from '../../api/client';

const USE_NATIVE = Platform.OS !== 'web';

/* ------------------------------------------------------------------ */
/*  Data                                                               */
/* ------------------------------------------------------------------ */

interface MiniBadgeSpec {
  icon: keyof typeof Ionicons.glyphMap;
  colors: [string, string];
  label: string;
  pos: { top?: number; bottom?: number; left?: number; right?: number };
  animType: 'bob' | 'pulse' | 'tilt' | 'orbit';
}

interface SlideSpec {
  id: number;
  title: string;
  subtitle: string;
  tint: [string, string];
  badges: MiniBadgeSpec[];
}

const SLIDES: SlideSpec[] = [
  {
    id: 0,
    title: 'Manage Your\nTeam Easily',
    subtitle: 'Smart multi-branch attendance, leaves & team tasks in one place',
    tint: ['#FFFFFF', '#E8F0FF'],
    badges: [
      { icon: 'people', colors: ['#3B82F6', '#1D4ED8'], label: 'Team', pos: { top: 14, left: 4 }, animType: 'bob' },
      { icon: 'bar-chart', colors: ['#8B5CF6', '#6D28D9'], label: 'KPIs', pos: { top: 30, right: 2 }, animType: 'pulse' },
      { icon: 'checkmark-done', colors: ['#10B981', '#059669'], label: 'Tasks', pos: { bottom: 40, left: 0 }, animType: 'tilt' },
      { icon: 'chatbubbles', colors: ['#F59E0B', '#D97706'], label: 'Chat', pos: { bottom: 22, right: 8 }, animType: 'orbit' },
    ],
  },
  {
    id: 1,
    title: 'GPS Attendance\n& Leave Quotas',
    subtitle: '150m geofence punch-in, live shift timer & instant leave approvals',
    tint: ['#FFFFFF', '#E6F6F1'],
    badges: [
      { icon: 'location', colors: ['#2563EB', '#1E40AF'], label: '150m GPS', pos: { top: 14, left: 2 }, animType: 'orbit' },
      { icon: 'time', colors: ['#10B981', '#047857'], label: '08h 30m', pos: { top: 34, right: 0 }, animType: 'bob' },
      { icon: 'calendar', colors: ['#EC4899', '#BE185D'], label: 'PL • CL', pos: { bottom: 40, left: 0 }, animType: 'pulse' },
      { icon: 'shield-checkmark', colors: ['#7C3AED', '#5B21B6'], label: 'Verified', pos: { bottom: 20, right: 6 }, animType: 'tilt' },
    ],
  },
  {
    id: 2,
    title: 'Automated Payroll\n& 0% Advances',
    subtitle: 'Auto LOP sync, official A4 PDF payslips & employee welfare loans',
    tint: ['#FFFFFF', '#EAF1FF'],
    badges: [
      { icon: 'wallet', colors: ['#2563EB', '#1D4ED8'], label: '0% Loan', pos: { top: 14, left: 2 }, animType: 'pulse' },
      { icon: 'document-text', colors: ['#0EA5E9', '#0369A1'], label: 'A4 PDF', pos: { top: 34, right: 0 }, animType: 'tilt' },
      { icon: 'cash', colors: ['#10B981', '#059669'], label: 'Paid Days', pos: { bottom: 40, left: 0 }, animType: 'bob' },
      { icon: 'trending-up', colors: ['#F59E0B', '#B45309'], label: 'EMI Sync', pos: { bottom: 20, right: 6 }, animType: 'orbit' },
    ],
  },
];

/* ------------------------------------------------------------------ */
/*  Small building blocks                                              */
/* ------------------------------------------------------------------ */

/** Expanding ring used for the GPS radar. */
const PulseRing: React.FC<{ delay: number; size: number }> = ({ delay, size }) => {
  const p = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    const loop = Animated.loop(
      Animated.timing(p, {
        toValue: 1,
        duration: 2400,
        easing: Easing.out(Easing.quad),
        useNativeDriver: USE_NATIVE,
      })
    );
    const t = setTimeout(() => loop.start(), delay);
    return () => {
      clearTimeout(t);
      loop.stop();
    };
  }, [p, delay]);

  return (
    <Animated.View
      pointerEvents="none"
      style={{
        position: 'absolute',
        width: size,
        height: size,
        borderRadius: size / 2,
        borderWidth: 1.5,
        borderColor: 'rgba(255,255,255,0.75)',
        opacity: p.interpolate({ inputRange: [0, 1], outputRange: [0.75, 0] }),
        transform: [{ scale: p.interpolate({ inputRange: [0, 1], outputRange: [0.35, 1.6] }) }],
      }}
    />
  );
};

/** A fake-extruded card: two offset layers behind the face give thickness. */
const SolidCard: React.FC<{ w: number; h: number; children: React.ReactNode }> = ({ w, h, children }) => (
  <View style={{ width: w, height: h }}>
    <View style={[styles.extrude, { width: w, height: h, top: 16, left: 8, opacity: 0.22 }]} />
    <View style={[styles.extrude, { width: w, height: h, top: 8, left: 4, opacity: 0.45 }]} />
    <View style={[styles.cardFace, SHADOWS.card3D, { width: w, height: h }]}>
      {children}
      <LinearGradient
        pointerEvents="none"
        colors={['rgba(255,255,255,0.38)', 'rgba(255,255,255,0)']}
        start={{ x: 0, y: 0 }}
        end={{ x: 0.7, y: 0.7 }}
        style={StyleSheet.absoluteFill}
      />
    </View>
  </View>
);

const PhotoHero: React.FC<{ w: number; h: number }> = ({ w, h }) => (
  <SolidCard w={w} h={h}>
    <LinearGradient colors={['#FFFFFF', '#DCE8FF']} style={styles.fill}>
      <Image
        source={require('../../../assets/onboarding-hero.jpg')}
        style={{ width: w - 16, height: h - 16, borderRadius: 18 }}
        resizeMode="contain"
      />
    </LinearGradient>
  </SolidCard>
);

const RadarHero: React.FC<{ w: number; h: number }> = ({ w, h }) => (
  <SolidCard w={w} h={h}>
    <LinearGradient colors={['#1E3A8A', '#2563EB']} style={[styles.fill, { justifyContent: 'space-between' }]}>
      <View style={styles.radarArea}>
        <PulseRing delay={0} size={w * 0.55} />
        <PulseRing delay={800} size={w * 0.55} />
        <PulseRing delay={1600} size={w * 0.55} />
        <View style={styles.pinOuter}>
          <View style={styles.pinInner}>
            <Ionicons name="location" size={26} color="#1E3A8A" />
          </View>
        </View>
      </View>
      <View style={styles.radarFooter}>
        <View style={styles.liveDot} />
        <View>
          <Text style={styles.propTitle}>GPS Verified</Text>
          <Text style={styles.propSub}>150m geofence active</Text>
        </View>
      </View>
    </LinearGradient>
  </SolidCard>
);

const PayslipHero: React.FC<{ w: number; h: number }> = ({ w, h }) => (
  <SolidCard w={w} h={h}>
    <View style={[styles.fill, { backgroundColor: '#FFFFFF' }]}>
      <LinearGradient colors={['#0F2557', '#2563EB']} style={styles.slipHeader}>
        <Ionicons name="document-text" size={16} color="#FFFFFF" />
        <Text style={styles.slipHeaderText}>Payslip • Nov 2026</Text>
      </LinearGradient>

      <View style={styles.slipBody}>
        {[
          ['Paid days', '28'],
          ['LOP', '0'],
          ['Advance EMI', '₹ 2,000'],
        ].map(([k, v]) => (
          <View key={k} style={styles.slipRow}>
            <Text style={styles.slipKey}>{k}</Text>
            <Text style={styles.slipVal}>{v}</Text>
          </View>
        ))}

        <View style={styles.slipDivider} />

        <Text style={styles.slipNetLabel}>Net pay</Text>
        <Text style={styles.slipNet}>₹ 42,500</Text>

        <View style={styles.slipChip}>
          <Ionicons name="checkmark-circle" size={12} color="#047857" />
          <Text style={styles.slipChipText}>0% interest loan</Text>
        </View>
      </View>
    </View>
  </SolidCard>
);

/* ------------------------------------------------------------------ */
/*  Screen                                                             */
/* ------------------------------------------------------------------ */

export const OnboardingScreen: React.FC<{ navigation: any }> = ({ navigation }) => {
  const { width: winW, height: winH } = useWindowDimensions();
  const [measuredWidth, setMeasuredWidth] = useState(
    Platform.OS === 'web' ? Math.min(winW, 384) : winW
  );
  const width = measuredWidth;
  const height = Platform.OS === 'web' ? Math.min(winH, 836) : winH;
  const stageSize = Math.min(width - 32, height * 0.4, 310);
  const cardW = stageSize * 0.68;
  const cardH = stageSize * 0.80;
  const ctaWidth = width - 40;

  const [activeIndex, setActiveIndex] = useState(0);
  const activeRef = useRef(0);
  const scrollRef = useRef<any>(null);

  // Scroll position drives every parallax / fade / dot effect
  const scrollX = useRef(new Animated.Value(0)).current;

  // Idle loops
  const float = useRef(new Animated.Value(0)).current; // 0 → 1 → 0
  const tilt = useRef(new Animated.Value(-1)).current; // -1 → 1 → -1
  const spin = useRef(new Animated.Value(0)).current; // 0 → 1 (linear)
  const shimmer = useRef(new Animated.Value(0)).current;
  const intro = useRef(new Animated.Value(0)).current;
  const pressScale = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    const floatLoop = Animated.loop(
      Animated.sequence([
        Animated.timing(float, { toValue: 1, duration: 2400, easing: Easing.inOut(Easing.sin), useNativeDriver: USE_NATIVE }),
        Animated.timing(float, { toValue: 0, duration: 2400, easing: Easing.inOut(Easing.sin), useNativeDriver: USE_NATIVE }),
      ])
    );
    const tiltLoop = Animated.loop(
      Animated.sequence([
        Animated.timing(tilt, { toValue: 1, duration: 3200, easing: Easing.inOut(Easing.sin), useNativeDriver: USE_NATIVE }),
        Animated.timing(tilt, { toValue: -1, duration: 3200, easing: Easing.inOut(Easing.sin), useNativeDriver: USE_NATIVE }),
      ])
    );
    const spinLoop = Animated.loop(
      Animated.timing(spin, { toValue: 1, duration: 22000, easing: Easing.linear, useNativeDriver: USE_NATIVE })
    );
    const shimmerLoop = Animated.loop(
      Animated.sequence([
        Animated.timing(shimmer, { toValue: 1, duration: 1300, easing: Easing.inOut(Easing.quad), useNativeDriver: USE_NATIVE }),
        Animated.delay(1700),
        Animated.timing(shimmer, { toValue: 0, duration: 0, useNativeDriver: USE_NATIVE }),
      ])
    );

    floatLoop.start();
    tiltLoop.start();
    spinLoop.start();
    shimmerLoop.start();
    Animated.spring(intro, { toValue: 1, friction: 7, tension: 50, useNativeDriver: USE_NATIVE }).start();

    return () => {
      floatLoop.stop();
      tiltLoop.stop();
      spinLoop.stop();
      shimmerLoop.stop();
    };
  }, [float, tilt, spin, shimmer, intro]);

  /* ---------- navigation ---------- */

  const goToSlide = (idx: number) => {
    const clamped = Math.max(0, Math.min(SLIDES.length - 1, idx));
    activeRef.current = clamped;
    setActiveIndex(clamped);
    const node = scrollRef.current?.getNode ? scrollRef.current.getNode() : scrollRef.current;
    node?.scrollTo?.({ x: clamped * width, animated: true });
  };

  const handleCta = () => {
    if (activeIndex < SLIDES.length - 1) goToSlide(activeIndex + 1);
    else {
      void markOnboardingSeen();
      navigation.replace('Login');
    }
  };

  const onScroll = Animated.event([{ nativeEvent: { contentOffset: { x: scrollX } } }], {
    useNativeDriver: USE_NATIVE,
    listener: (e: NativeSyntheticEvent<NativeScrollEvent>) => {
      const idx = Math.round(e.nativeEvent.contentOffset.x / width);
      if (idx !== activeRef.current && idx >= 0 && idx < SLIDES.length) {
        activeRef.current = idx;
        setActiveIndex(idx);
      }
    },
  });

  /* ---------- helpers ---------- */

  const pageRange = (i: number) => [(i - 1) * width, i * width, (i + 1) * width];

  const badgeTransform = (type: MiniBadgeSpec['animType'], bi: number, pageIdx: number) => {
    const even = bi % 2 === 0;
    // Badges sit "closer" than the hero card, so they travel further while swiping
    const parallax = scrollX.interpolate({
      inputRange: pageRange(pageIdx),
      outputRange: [width * 0.24, 0, -width * 0.24],
    });
    switch (type) {
      case 'bob':
        return [
          { translateX: parallax },
          { translateY: float.interpolate({ inputRange: [0, 1], outputRange: even ? [-8, 5] : [5, -8] }) },
        ];
      case 'pulse':
        return [
          { translateX: parallax },
          { scale: float.interpolate({ inputRange: [0, 1], outputRange: even ? [0.95, 1.08] : [1.08, 0.95] }) },
        ];
      case 'tilt':
        return [
          { translateX: parallax },
          { rotate: tilt.interpolate({ inputRange: [-1, 1], outputRange: even ? ['-6deg', '6deg'] : ['6deg', '-6deg'] }) },
          { translateY: float.interpolate({ inputRange: [0, 1], outputRange: [-4, 4] }) },
        ];
      case 'orbit':
        return [
          { translateX: parallax },
          { translateX: float.interpolate({ inputRange: [0, 1], outputRange: [-5, 5] }) },
          { translateY: float.interpolate({ inputRange: [0, 1], outputRange: [4, -6] }) },
        ];
    }
  };

  const spinDeg = spin.interpolate({ inputRange: [0, 1], outputRange: ['0deg', '360deg'] });

  /* ---------- render ---------- */

  return (
    <SafeAreaView style={styles.safe}>
      {/* Background: tint cross-fades per slide + parallax blobs */}
      <View style={StyleSheet.absoluteFill} pointerEvents="none">
        {SLIDES.map((s, i) => (
          <Animated.View
            key={s.id}
            style={[
              StyleSheet.absoluteFill,
              {
                opacity: scrollX.interpolate({
                  inputRange: pageRange(i),
                  outputRange: [0, 1, 0],
                  extrapolate: 'clamp',
                }),
              },
            ]}
          >
            <LinearGradient colors={s.tint} style={StyleSheet.absoluteFill} />
          </Animated.View>
        ))}

        <Animated.View
          style={[
            styles.blobA,
            {
              transform: [
                {
                  translateX: scrollX.interpolate({
                    inputRange: [0, (SLIDES.length - 1) * width],
                    outputRange: [0, -90],
                    extrapolate: 'clamp',
                  }),
                },
                { translateY: float.interpolate({ inputRange: [0, 1], outputRange: [0, 16] }) },
              ],
            },
          ]}
        />
        <Animated.View
          style={[
            styles.blobB,
            {
              transform: [
                {
                  translateX: scrollX.interpolate({
                    inputRange: [0, (SLIDES.length - 1) * width],
                    outputRange: [0, 70],
                    extrapolate: 'clamp',
                  }),
                },
                { translateY: float.interpolate({ inputRange: [0, 1], outputRange: [10, -10] }) },
              ],
            },
          ]}
        />
      </View>

      <View
        style={styles.container}
        onLayout={(e) => {
          const w = e.nativeEvent.layout.width;
          if (w > 0 && Math.abs(w - measuredWidth) > 2) {
            setMeasuredWidth(w);
          }
        }}
      >
        {/* Top row */}
        <View style={styles.topRow}>
          {activeIndex > 0 ? (
            <Pressable onPress={() => goToSlide(activeIndex - 1)} hitSlop={10} style={styles.backRow}>
              <Ionicons name="chevron-back" size={16} color={COLORS.navy} />
              <Text style={styles.stepTag}>Back</Text>
            </Pressable>
          ) : (
            <Text style={styles.stepTag}>
              {activeIndex + 1} / {SLIDES.length}
            </Text>
          )}
          <Pressable
            onPress={() => {
              void markOnboardingSeen();
              navigation.replace('Login');
            }}
            hitSlop={10}
          >
            <Text style={styles.skipText}>Skip</Text>
          </Pressable>
        </View>

        {/* Pager */}
        <Animated.ScrollView
          ref={scrollRef}
          horizontal
          pagingEnabled
          snapToInterval={width}
          decelerationRate="fast"
          bounces={false}
          showsHorizontalScrollIndicator={false}
          scrollEventThrottle={16}
          onScroll={onScroll}
          style={styles.pager}
        >
          {SLIDES.map((s, i) => {
            const range = pageRange(i);

            const textStyle = {
              opacity: scrollX.interpolate({ inputRange: range, outputRange: [0, 1, 0], extrapolate: 'clamp' }),
              transform: [
                {
                  translateX: scrollX.interpolate({
                    inputRange: range,
                    outputRange: [width * 0.18, 0, -width * 0.18],
                  }),
                },
              ],
            };

            const stageFade = scrollX.interpolate({
              inputRange: range,
              outputRange: [0, 1, 0],
              extrapolate: 'clamp',
            });

            const scrollCardTransform = [
              { perspective: 900 },
              {
                rotateY: scrollX.interpolate({
                  inputRange: range,
                  outputRange: ['38deg', '0deg', '-38deg'],
                  extrapolate: 'clamp',
                }),
              },
              {
                translateX: scrollX.interpolate({
                  inputRange: range,
                  outputRange: [width * 0.08, 0, -width * 0.08],
                  extrapolate: 'clamp',
                }),
              },
            ];

            const idleCardTransform = [
              { perspective: 900 },
              { rotateY: tilt.interpolate({ inputRange: [-1, 1], outputRange: ['-8deg', '8deg'] }) },
              { rotateX: float.interpolate({ inputRange: [0, 1], outputRange: ['5deg', '1deg'] }) },
              { translateY: float.interpolate({ inputRange: [0, 1], outputRange: [-7, 5] }) },
            ];

            return (
              <View key={s.id} style={[styles.page, { width }]}>
                <Animated.View style={[styles.headerBlock, textStyle]}>
                  <Text style={styles.title}>{s.title}</Text>
                  <Text style={styles.subtitle}>{s.subtitle}</Text>
                </Animated.View>

                <Animated.View
                  style={{
                    width: stageSize,
                    height: stageSize,
                    alignItems: 'center',
                    justifyContent: 'center',
                    opacity: Animated.multiply(stageFade, intro),
                    transform: [{ scale: intro.interpolate({ inputRange: [0, 1], outputRange: [0.86, 1] }) }],
                  }}
                >
                  {/* Soft halo */}
                  <LinearGradient
                    colors={['rgba(37,99,235,0.14)', 'rgba(37,99,235,0.02)']}
                    style={{
                      position: 'absolute',
                      width: stageSize * 0.9,
                      height: stageSize * 0.9,
                      borderRadius: stageSize,
                    }}
                  />

                  {/* Slowly rotating orbit ring with a satellite dot */}
                  <Animated.View
                    style={{
                      position: 'absolute',
                      width: stageSize * 0.96,
                      height: stageSize * 0.96,
                      borderRadius: stageSize,
                      borderWidth: 1,
                      borderColor: 'rgba(37,99,235,0.18)',
                      transform: [{ rotate: spinDeg }],
                    }}
                  >
                    <View style={styles.satellite} />
                  </Animated.View>

                  {/* Ground shadow */}
                  <Animated.View
                    style={{
                      position: 'absolute',
                      bottom: stageSize * 0.05,
                      width: cardW * 0.8,
                      height: 16,
                      borderRadius: 50,
                      backgroundColor: 'rgba(15,37,87,0.20)',
                      opacity: float.interpolate({ inputRange: [0, 1], outputRange: [0.9, 0.55] }),
                      transform: [{ scaleX: float.interpolate({ inputRange: [0, 1], outputRange: [1, 0.82] }) }],
                    }}
                  />

                  {/* 3D hero card */}
                  <Animated.View style={{ transform: scrollCardTransform as any }}>
                    <Animated.View style={{ transform: idleCardTransform as any }}>
                      {i === 0 && <PhotoHero w={cardW} h={cardH} />}
                      {i === 1 && <RadarHero w={cardW} h={cardH} />}
                      {i === 2 && <PayslipHero w={cardW} h={cardH} />}
                    </Animated.View>
                  </Animated.View>

                  {/* Floating badges */}
                  {s.badges.map((b, bi) => (
                    <Animated.View
                      key={b.label}
                      style={[styles.miniBadge, SHADOWS.card3D, b.pos, { transform: badgeTransform(b.animType, bi, i) as any }]}
                    >
                      <LinearGradient colors={b.colors} style={styles.miniIconBox}>
                        <Ionicons name={b.icon} size={15} color="#FFFFFF" />
                      </LinearGradient>
                      <Text style={styles.miniLabel}>{b.label}</Text>
                    </Animated.View>
                  ))}
                </Animated.View>
              </View>
            );
          })}
        </Animated.ScrollView>

        {/* Bottom */}
        <View style={styles.bottomBlock}>
          {/* Dots: active dot stretches as you swipe */}
          <View style={styles.dots}>
            {SLIDES.map((s, idx) => {
              const r = pageRange(idx);
              return (
                <Pressable key={s.id} onPress={() => goToSlide(idx)} hitSlop={10}>
                  <Animated.View
                    style={[
                      styles.dot,
                      {
                        transform: [
                          {
                            scaleX: scrollX.interpolate({
                              inputRange: r,
                              outputRange: [1, 3, 1],
                              extrapolate: 'clamp',
                            }),
                          },
                        ],
                      },
                    ]}
                  >
                    <Animated.View
                      style={[
                        styles.dotFill,
                        {
                          opacity: scrollX.interpolate({
                            inputRange: r,
                            outputRange: [0, 1, 0],
                            extrapolate: 'clamp',
                          }),
                        },
                      ]}
                    />
                  </Animated.View>
                </Pressable>
              );
            })}
          </View>

          {/* CTA with shimmer sweep */}
          <Pressable
            onPress={handleCta}
            onPressIn={() => Animated.spring(pressScale, { toValue: 0.96, useNativeDriver: USE_NATIVE }).start()}
            onPressOut={() => Animated.spring(pressScale, { toValue: 1, friction: 4, useNativeDriver: USE_NATIVE }).start()}
          >
            <Animated.View style={{ transform: [{ scale: pressScale }] }}>
              <LinearGradient
                colors={['#0B1E4E', '#1B3E9C']}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
                style={[styles.ctaBtn, SHADOWS.blueGlow]}
              >
                <Animated.View
                  pointerEvents="none"
                  style={[
                    styles.shine,
                    {
                      transform: [
                        {
                          translateX: shimmer.interpolate({
                            inputRange: [0, 1],
                            outputRange: [-120, ctaWidth + 60],
                          }),
                        },
                        { rotate: '20deg' },
                      ],
                    },
                  ]}
                />
                <View style={styles.ctaRow}>
                  <Text style={styles.ctaText}>
                    {activeIndex < SLIDES.length - 1 ? 'Get Started' : 'Continue to Sign In'}
                  </Text>
                  <Animated.View
                    style={{
                      transform: [{ translateX: float.interpolate({ inputRange: [0, 1], outputRange: [0, 5] }) }],
                    }}
                  >
                    <Ionicons name="arrow-forward" size={18} color="#FFFFFF" />
                  </Animated.View>
                </View>
              </LinearGradient>
            </Animated.View>
          </Pressable>
        </View>
      </View>
    </SafeAreaView>
  );
};

/* ------------------------------------------------------------------ */
/*  Styles                                                             */
/* ------------------------------------------------------------------ */

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: '#FFFFFF' },
  container: {
    flex: 1,
    paddingTop: 12,
    paddingBottom: 24,
    paddingHorizontal: 20,
  },
  topRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  backRow: { flexDirection: 'row', alignItems: 'center', gap: 2 },
  stepTag: { fontSize: 12, fontWeight: '700', color: COLORS.textMuted },
  skipText: { fontSize: 13, fontWeight: '700', color: COLORS.royalBlue },

  // pager is allowed to bleed to screen edges so slides can swipe full-width
  pager: { flex: 1, marginHorizontal: -20 },
  page: { alignItems: 'center', justifyContent: 'space-evenly', paddingHorizontal: 20 },

  headerBlock: { alignItems: 'center' },
  title: {
    fontSize: 28,
    fontWeight: '800',
    color: '#0F172A',
    textAlign: 'center',
    lineHeight: 34,
    letterSpacing: -0.6,
  },
  subtitle: {
    fontSize: 13,
    color: COLORS.textMuted,
    marginTop: 8,
    textAlign: 'center',
    lineHeight: 19,
    paddingHorizontal: 10,
  },

  // background blobs
  blobA: {
    position: 'absolute',
    top: -70,
    right: -90,
    width: 260,
    height: 260,
    borderRadius: 130,
    backgroundColor: 'rgba(37,99,235,0.10)',
  },
  blobB: {
    position: 'absolute',
    bottom: 110,
    left: -110,
    width: 230,
    height: 230,
    borderRadius: 115,
    backgroundColor: 'rgba(14,165,233,0.10)',
  },
  satellite: {
    position: 'absolute',
    top: -5,
    alignSelf: 'center',
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: '#2563EB',
  },

  // 3D card
  extrude: { position: 'absolute', borderRadius: 26, backgroundColor: '#1E3A8A' },
  cardFace: {
    borderRadius: 26,
    overflow: 'hidden',
    backgroundColor: '#FFFFFF',
    borderWidth: 1.5,
    borderColor: 'rgba(255,255,255,0.7)',
  },
  fill: { flex: 1, alignItems: 'center', justifyContent: 'center' },

  // radar
  radarArea: { flex: 1, alignSelf: 'stretch', alignItems: 'center', justifyContent: 'center' },
  pinOuter: {
    width: 74,
    height: 74,
    borderRadius: 37,
    backgroundColor: 'rgba(255,255,255,0.22)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  pinInner: {
    width: 52,
    height: 52,
    borderRadius: 26,
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
  },
  radarFooter: {
    alignSelf: 'stretch',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: 'rgba(11,30,78,0.55)',
  },
  liveDot: { width: 9, height: 9, borderRadius: 5, backgroundColor: '#34D399' },
  propTitle: { fontSize: 13, fontWeight: '800', color: '#FFFFFF' },
  propSub: { fontSize: 10.5, fontWeight: '600', color: '#DBEAFE', marginTop: 1 },

  // payslip
  slipHeader: {
    alignSelf: 'stretch',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 14,
    paddingVertical: 11,
  },
  slipHeaderText: { fontSize: 11.5, fontWeight: '800', color: '#FFFFFF' },
  slipBody: { flex: 1, alignSelf: 'stretch', padding: 14, gap: 7 },
  slipRow: { flexDirection: 'row', justifyContent: 'space-between' },
  slipKey: { fontSize: 11, fontWeight: '600', color: '#64748B' },
  slipVal: { fontSize: 11, fontWeight: '800', color: '#0F172A' },
  slipDivider: { height: 1, backgroundColor: '#E2E8F0', marginTop: 2 },
  slipNetLabel: { fontSize: 10.5, fontWeight: '700', color: '#64748B', marginTop: 2 },
  slipNet: { fontSize: 24, fontWeight: '800', color: '#0F2557', letterSpacing: -0.5 },
  slipChip: {
    alignSelf: 'flex-start',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: '#D1FAE5',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 999,
  },
  slipChipText: { fontSize: 10, fontWeight: '800', color: '#047857' },

  // badges
  miniBadge: {
    position: 'absolute',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: 'rgba(255,255,255,0.96)',
    paddingHorizontal: 9,
    paddingVertical: 6,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  miniIconBox: {
    width: 26,
    height: 26,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  miniLabel: { fontSize: 11, fontWeight: '700', color: '#0F172A' },

  // bottom
  bottomBlock: { gap: 18 },
  dots: { flexDirection: 'row', justifyContent: 'center', alignItems: 'center', gap: 14 },
  dot: { width: 8, height: 8, borderRadius: 4, backgroundColor: '#CBD5E1', overflow: 'hidden' },
  dotFill: { flex: 1, backgroundColor: '#0F2557' },
  ctaBtn: {
    borderRadius: 999,
    paddingVertical: 17,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  shine: {
    position: 'absolute',
    top: -20,
    bottom: -20,
    width: 56,
    backgroundColor: 'rgba(255,255,255,0.16)',
  },
  ctaRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  ctaText: { color: '#FFFFFF', fontSize: 16, fontWeight: '800', letterSpacing: 0.2 },
});