import React, { useEffect, useRef, useState } from 'react';
import {
  Animated,
  Easing,
  LayoutChangeEvent,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
  useWindowDimensions,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { COLORS, SHADOWS } from '../theme/theme';

const USE_NATIVE = Platform.OS !== 'web';
const BLUE = '#2563EB';

/* ------------------------------------------------------------------ */
/*  Types                                                              */
/* ------------------------------------------------------------------ */

/**
 * Custom ranges (calendar days or whole months) are encoded inside the preset
 * itself as "CUSTOM:YYYY-MM-DD:YYYY-MM-DD". That keeps the existing API intact:
 * the parent just stores the preset in state and calls getDateRangeBounds(preset).
 */
type CustomPreset = `CUSTOM:${string}:${string}`;

export type DatePreset =
  | 'ALL'
  | 'THIS_YEAR'
  | 'TODAY'
  | 'LAST_7'
  | 'LAST_30'
  | 'THIS_MONTH'
  | CustomPreset;

export const isCustomPreset = (p: DatePreset): p is CustomPreset =>
  typeof p === 'string' && p.startsWith('CUSTOM:');

export const makeCustomPreset = (start: string, end: string): DatePreset =>
  `CUSTOM:${start}:${end}` as CustomPreset;

/* ------------------------------------------------------------------ */
/*  Date helpers                                                       */
/* ------------------------------------------------------------------ */

const MONTHS_SHORT = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const MONTHS_FULL = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December',
];
const WEEK_DAYS = ['S', 'M', 'T', 'W', 'T', 'F', 'S'];

const pad = (n: number) => String(n).padStart(2, '0');
const toIsoYMD = (y: number, m: number, d: number) => `${y}-${pad(m + 1)}-${pad(d)}`;
const toIso = (dt: Date) => toIsoYMD(dt.getFullYear(), dt.getMonth(), dt.getDate());
const isValidIso = (s: string) => /^\d{4}-\d{2}-\d{2}$/.test(s);
const parseIso = (s: string) => {
  const [y, m, d] = s.split('-').map(Number);
  return new Date(y, m - 1, d);
};
const daysInMonth = (y: number, m: number) => new Date(y, m + 1, 0).getDate();

const rangeLabel = (start: string, end: string) => {
  const s = parseIso(start);
  const e = parseIso(end);
  const sy = s.getFullYear();
  const ey = e.getFullYear();
  const sm = s.getMonth();
  const em = e.getMonth();

  const monthAligned = s.getDate() === 1 && e.getDate() === daysInMonth(ey, em);
  if (monthAligned) {
    if (sy === ey && sm === em) return `${MONTHS_SHORT[sm]} ${sy}`;
    return `${MONTHS_SHORT[sm]} ${sy} – ${MONTHS_SHORT[em]} ${ey}`;
  }
  if (start === end) return `${s.getDate()} ${MONTHS_SHORT[sm]} ${sy}`;
  if (sy === ey) return `${s.getDate()} ${MONTHS_SHORT[sm]} – ${e.getDate()} ${MONTHS_SHORT[em]} ${sy}`;
  return `${s.getDate()} ${MONTHS_SHORT[sm]} ${sy} – ${e.getDate()} ${MONTHS_SHORT[em]} ${ey}`;
};

const dayCount = (start: string, end: string) =>
  Math.round((parseIso(end).getTime() - parseIso(start).getTime()) / 86400000) + 1;

const shortDate = (iso: string | null) => {
  if (!iso) return '—';
  const d = parseIso(iso);
  return `${d.getDate()} ${MONTHS_SHORT[d.getMonth()]} ${d.getFullYear()}`;
};

export function getDateRangeBounds(preset: DatePreset): { start: string; end: string; label: string } {
  // Custom range (calendar or month picker)
  if (isCustomPreset(preset)) {
    const parts = preset.split(':');
    const a = parts[1] || '';
    const b = parts[2] || '';
    if (isValidIso(a) && isValidIso(b)) {
      const start = a <= b ? a : b;
      const end = a <= b ? b : a;
      return { start, end, label: rangeLabel(start, end) };
    }
    return { start: '', end: '', label: 'All Dates' };
  }

  const now = new Date();
  const y = now.getFullYear();
  const m = now.getMonth();
  const d = now.getDate();

  switch (preset) {
    case 'THIS_YEAR':
      return { start: `${y}-01-01`, end: `${y}-12-31`, label: `Jan 1 – Dec 31, ${y}` };
    case 'TODAY': {
      const t = toIso(now);
      return { start: t, end: t, label: 'Today' };
    }
    case 'LAST_7': {
      const s = new Date(y, m, d - 6);
      return { start: toIso(s), end: toIso(now), label: 'Last 7 Days' };
    }
    case 'LAST_30': {
      const s = new Date(y, m, d - 29);
      return { start: toIso(s), end: toIso(now), label: 'Last 30 Days' };
    }
    case 'THIS_MONTH': {
      const s = new Date(y, m, 1);
      const e = new Date(y, m + 1, 0);
      return { start: toIso(s), end: toIso(e), label: 'This Month' };
    }
    default:
      return { start: '', end: '', label: 'All Dates' };
  }
}

/* ------------------------------------------------------------------ */
/*  Component                                                          */
/* ------------------------------------------------------------------ */

type TabIndex = 0 | 1 | 2;
const TABS = ['Quick', 'Date Range', 'Months'] as const;

export const DateFilterModal: React.FC<{
  visible: boolean;
  onClose: () => void;
  selected: DatePreset;
  onSelect: (preset: DatePreset) => void;
}> = ({ visible, onClose, selected, onSelect }) => {
  const { height } = useWindowDimensions();

  const [tab, setTab] = useState<TabIndex>(0);
  const [tabsWidth, setTabsWidth] = useState(0);

  // calendar (day range) state
  const now = new Date();
  const todayIso = toIso(now);
  const [viewY, setViewY] = useState(now.getFullYear());
  const [viewM, setViewM] = useState(now.getMonth());
  const [rStart, setRStart] = useState<string | null>(null);
  const [rEnd, setREnd] = useState<string | null>(null);

  // month range state (index = year * 12 + month)
  const [mYear, setMYear] = useState(now.getFullYear());
  const [mStart, setMStart] = useState<number | null>(null);
  const [mEnd, setMEnd] = useState<number | null>(null);

  // animation
  const pill = useRef(new Animated.Value(0)).current;
  const contentAnim = useRef(new Animated.Value(1)).current;
  const monthAnim = useRef(new Animated.Value(1)).current;

  const playContent = () => {
    contentAnim.setValue(0);
    Animated.timing(contentAnim, {
      toValue: 1,
      duration: 320,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: USE_NATIVE,
    }).start();
  };

  const playMonth = () => {
    monthAnim.setValue(0);
    Animated.timing(monthAnim, {
      toValue: 1,
      duration: 260,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: USE_NATIVE,
    }).start();
  };

  const goTab = (t: TabIndex, animated = true) => {
    setTab(t);
    if (animated) {
      Animated.spring(pill, { toValue: t, friction: 8, tension: 90, useNativeDriver: USE_NATIVE }).start();
      playContent();
    } else {
      pill.setValue(t);
    }
  };

  // Reset / prefill every time the sheet opens
  useEffect(() => {
    if (!visible) return;
    const n = new Date();

    setViewY(n.getFullYear());
    setViewM(n.getMonth());
    setRStart(null);
    setREnd(null);
    setMYear(n.getFullYear());
    setMStart(null);
    setMEnd(null);

    if (isCustomPreset(selected)) {
      const { start, end } = getDateRangeBounds(selected);
      if (start && end) {
        const s = parseIso(start);
        const e = parseIso(end);
        const aligned = s.getDate() === 1 && e.getDate() === daysInMonth(e.getFullYear(), e.getMonth());

        setRStart(start);
        setREnd(end);
        setViewY(s.getFullYear());
        setViewM(s.getMonth());

        if (aligned) {
          setMStart(s.getFullYear() * 12 + s.getMonth());
          setMEnd(e.getFullYear() * 12 + e.getMonth());
          setMYear(s.getFullYear());
          goTab(2, false);
        } else {
          goTab(1, false);
        }
        return;
      }
    }
    goTab(0, false);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [visible]);

  const apply = (start: string, end: string) => {
    onSelect(makeCustomPreset(start, end));
    onClose();
  };

  /* ---------- quick presets ---------- */

  const options: { key: DatePreset; title: string; sub: string; icon: keyof typeof Ionicons.glyphMap }[] = [
    { key: 'THIS_YEAR', title: 'This Year (Jan 1 – Dec 31)', sub: 'Full annual calendar view', icon: 'calendar' },
    { key: 'ALL', title: 'All Dates', sub: 'Show all historical records', icon: 'infinite-outline' },
    { key: 'TODAY', title: 'Today', sub: 'Only today’s live entries', icon: 'today-outline' },
    { key: 'LAST_7', title: 'Last 7 Days', sub: 'Rolling 7-day window', icon: 'time-outline' },
    { key: 'LAST_30', title: 'Last 30 Days', sub: 'Rolling 30-day window', icon: 'stats-chart-outline' },
    { key: 'THIS_MONTH', title: 'This Month', sub: '1st to end of current month', icon: 'calendar-outline' },
  ];

  const customSelected = isCustomPreset(selected);
  const selectedLabel = getDateRangeBounds(selected).label;

  /* ---------- calendar (day range) ---------- */

  const pickDay = (iso: string) => {
    if (!rStart || (rStart && rEnd)) {
      setRStart(iso);
      setREnd(null);
    } else if (iso < rStart) {
      setREnd(rStart);
      setRStart(iso);
    } else {
      setREnd(iso);
    }
  };

  const changeMonth = (delta: number) => {
    let m = viewM + delta;
    let y = viewY;
    if (m < 0) {
      m = 11;
      y -= 1;
    } else if (m > 11) {
      m = 0;
      y += 1;
    }
    setViewM(m);
    setViewY(y);
    playMonth();
  };

  const jumpToday = () => {
    const n = new Date();
    setViewY(n.getFullYear());
    setViewM(n.getMonth());
    playMonth();
  };

  const firstDow = new Date(viewY, viewM, 1).getDay();
  const dim = daysInMonth(viewY, viewM);
  const cells: (string | null)[] = [
    ...Array.from({ length: firstDow }, () => null),
    ...Array.from({ length: dim }, (_, i) => toIsoYMD(viewY, viewM, i + 1)),
  ];
  while (cells.length % 7 !== 0) cells.push(null);
  const weeks: (string | null)[][] = [];
  for (let i = 0; i < cells.length; i += 7) weeks.push(cells.slice(i, i + 7));

  const canApplyDays = !!rStart;
  const effectiveEnd = rEnd || rStart;

  /* ---------- month range ---------- */

  const pickMonth = (idx: number) => {
    if (mStart === null || (mStart !== null && mEnd !== null)) {
      setMStart(idx);
      setMEnd(null);
    } else if (idx < mStart) {
      setMEnd(mStart);
      setMStart(idx);
    } else {
      setMEnd(idx);
    }
  };

  const canApplyMonths = mStart !== null;
  const monthStartIdx = mStart;
  const monthEndIdx = mEnd !== null ? mEnd : mStart;

  const applyMonths = () => {
    if (monthStartIdx === null || monthEndIdx === null) return;
    const sy = Math.floor(monthStartIdx / 12);
    const sm = monthStartIdx % 12;
    const ey = Math.floor(monthEndIdx / 12);
    const em = monthEndIdx % 12;
    apply(toIsoYMD(sy, sm, 1), toIsoYMD(ey, em, daysInMonth(ey, em)));
  };

  const monthSummary = () => {
    if (monthStartIdx === null || monthEndIdx === null) return null;
    const count = monthEndIdx - monthStartIdx + 1;
    const a = `${MONTHS_SHORT[monthStartIdx % 12]} ${Math.floor(monthStartIdx / 12)}`;
    const b = `${MONTHS_SHORT[monthEndIdx % 12]} ${Math.floor(monthEndIdx / 12)}`;
    return { a, b, count };
  };
  const mSum = monthSummary();

  /* ---------- layout helpers ---------- */

  const onTabsLayout = (e: LayoutChangeEvent) => setTabsWidth(e.nativeEvent.layout.width);
  const tabW = tabsWidth > 0 ? (tabsWidth - 8 - 8) / 3 : 0;

  const contentStyle = {
    opacity: contentAnim,
    transform: [{ translateY: contentAnim.interpolate({ inputRange: [0, 1], outputRange: [12, 0] }) }],
  };

  /* ---------------------------------------------------------------- */
  /*  Render                                                           */
  /* ---------------------------------------------------------------- */

  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
      <Pressable style={styles.backdrop} onPress={onClose}>
        <Pressable style={[styles.sheet, SHADOWS.card3D, { maxHeight: height * 0.92 }]} onPress={() => {}}>
          <View style={styles.handle} />

          {/* Header */}
          <View style={styles.headRow}>
            <LinearGradient colors={['#3B82F6', '#1D4ED8']} style={styles.headIcon}>
              <Ionicons name="calendar" size={17} color="#FFFFFF" />
            </LinearGradient>
            <View style={{ flex: 1 }}>
              <Text style={styles.title}>Select Date Range</Text>
              <Text style={styles.subtitle} numberOfLines={1}>
                Showing: {selectedLabel}
              </Text>
            </View>
            <Pressable onPress={onClose} style={styles.closeBtn} hitSlop={8}>
              <Ionicons name="close" size={18} color={COLORS.textMuted} />
            </Pressable>
          </View>

          {/* Tabs with sliding indicator */}
          <View style={styles.tabBar} onLayout={onTabsLayout}>
            {tabW > 0 && (
              <Animated.View
                pointerEvents="none"
                style={[
                  styles.tabPill,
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
            {TABS.map((t, i) => {
              const active = tab === i;
              const icon: keyof typeof Ionicons.glyphMap =
                i === 0 ? 'flash-outline' : i === 1 ? 'calendar-outline' : 'grid-outline';
              return (
                <Pressable key={t} onPress={() => goTab(i as TabIndex)} style={styles.tabBtn}>
                  <Ionicons name={icon} size={14} color={active ? '#FFFFFF' : '#64748B'} />
                  <Text style={[styles.tabTxt, active && styles.tabTxtActive]} numberOfLines={1}>
                    {t}
                  </Text>
                </Pressable>
              );
            })}
          </View>

          {/* Body */}
          <ScrollView
            style={{ flexGrow: 0 }}
            contentContainerStyle={{ paddingBottom: 4 }}
            showsVerticalScrollIndicator={false}
            bounces={false}
            keyboardShouldPersistTaps="handled"
          >
            <Animated.View style={contentStyle}>
              {/* ---------------- QUICK ---------------- */}
              {tab === 0 && (
                <View>
                  {customSelected && (
                    <Pressable onPress={() => goTab(1)} style={[styles.row, styles.rowActive]}>
                      <LinearGradient colors={['#3B82F6', '#1D4ED8']} style={styles.iconBox}>
                        <Ionicons name="options" size={18} color="#FFFFFF" />
                      </LinearGradient>
                      <View style={{ flex: 1 }}>
                        <Text style={[styles.optTitle, styles.optTitleActive]}>{selectedLabel}</Text>
                        <Text style={styles.optSub}>Custom range • tap to edit</Text>
                      </View>
                      <Ionicons name="checkmark-circle" size={20} color={BLUE} />
                    </Pressable>
                  )}

                  {options.map((o) => {
                    const active = selected === o.key;
                    return (
                      <Pressable
                        key={o.key}
                        onPress={() => {
                          onSelect(o.key);
                          onClose();
                        }}
                        style={[styles.row, active && styles.rowActive]}
                      >
                        {active ? (
                          <LinearGradient colors={['#3B82F6', '#1D4ED8']} style={styles.iconBox}>
                            <Ionicons name={o.icon} size={18} color="#FFFFFF" />
                          </LinearGradient>
                        ) : (
                          <View style={[styles.iconBox, styles.iconBoxIdle]}>
                            <Ionicons name={o.icon} size={18} color={BLUE} />
                          </View>
                        )}
                        <View style={{ flex: 1 }}>
                          <Text style={[styles.optTitle, active && styles.optTitleActive]}>{o.title}</Text>
                          <Text style={styles.optSub}>{o.sub}</Text>
                        </View>
                        {active && <Ionicons name="checkmark-circle" size={20} color={BLUE} />}
                      </Pressable>
                    );
                  })}
                </View>
              )}

              {/* ---------------- DATE RANGE (calendar) ---------------- */}
              {tab === 1 && (
                <View>
                  {/* From / To summary */}
                  <View style={styles.summaryRow}>
                    <View style={[styles.summaryBox, rStart && styles.summaryBoxOn]}>
                      <Text style={styles.summaryLbl}>FROM</Text>
                      <Text style={[styles.summaryVal, !rStart && styles.summaryEmpty]}>{shortDate(rStart)}</Text>
                    </View>
                    <Ionicons name="arrow-forward" size={16} color="#94A3B8" />
                    <View style={[styles.summaryBox, !!rEnd && styles.summaryBoxOn]}>
                      <Text style={styles.summaryLbl}>TO</Text>
                      <Text style={[styles.summaryVal, !rEnd && styles.summaryEmpty]}>{shortDate(rEnd)}</Text>
                    </View>
                  </View>

                  {/* Month navigation */}
                  <View style={styles.calHead}>
                    <Pressable onPress={() => changeMonth(-1)} style={styles.navBtn} hitSlop={8}>
                      <Ionicons name="chevron-back" size={18} color="#0F172A" />
                    </Pressable>
                    <Pressable onPress={jumpToday} style={styles.calTitleWrap} hitSlop={6}>
                      <Text style={styles.calTitle}>
                        {MONTHS_FULL[viewM]} {viewY}
                      </Text>
                    </Pressable>
                    <Pressable onPress={() => changeMonth(1)} style={styles.navBtn} hitSlop={8}>
                      <Ionicons name="chevron-forward" size={18} color="#0F172A" />
                    </Pressable>
                  </View>

                  {/* Weekday labels */}
                  <View style={styles.weekRow}>
                    {WEEK_DAYS.map((w, i) => (
                      <Text key={`${w}-${i}`} style={styles.weekTxt}>
                        {w}
                      </Text>
                    ))}
                  </View>

                  {/* Day grid */}
                  <Animated.View
                    style={{
                      opacity: monthAnim,
                      transform: [{ translateY: monthAnim.interpolate({ inputRange: [0, 1], outputRange: [8, 0] }) }],
                    }}
                  >
                    {weeks.map((week, wi) => (
                      <View key={wi} style={styles.weekRow}>
                        {week.map((iso, di) => {
                          if (!iso) return <View key={`e-${wi}-${di}`} style={styles.dayCell} />;

                          const isStart = iso === rStart;
                          const isEnd = iso === rEnd;
                          const edge = isStart || isEnd;
                          const hasRange = !!rStart && !!rEnd && rStart !== rEnd;
                          const inRange = hasRange && iso > (rStart as string) && iso < (rEnd as string);
                          const isToday = iso === todayIso;
                          const dayNum = Number(iso.slice(8, 10));

                          return (
                            <Pressable key={iso} onPress={() => pickDay(iso)} style={styles.dayCell}>
                              {inRange && <View style={[styles.band, { left: 0, right: 0 }]} />}
                              {hasRange && isStart && <View style={[styles.band, { left: '50%', right: 0 }]} />}
                              {hasRange && isEnd && <View style={[styles.band, { left: 0, right: '50%' }]} />}

                              {edge ? (
                                <LinearGradient colors={['#3B82F6', '#1D4ED8']} style={[styles.dayCircle, SHADOWS.soft]}>
                                  <Text style={styles.dayTxtEdge}>{dayNum}</Text>
                                </LinearGradient>
                              ) : (
                                <View style={[styles.dayCircle, isToday && styles.dayToday]}>
                                  <Text
                                    style={[
                                      styles.dayTxt,
                                      inRange && styles.dayTxtRange,
                                      isToday && styles.dayTxtToday,
                                    ]}
                                  >
                                    {dayNum}
                                  </Text>
                                </View>
                              )}
                            </Pressable>
                          );
                        })}
                      </View>
                    ))}
                  </Animated.View>

                  {/* helper line */}
                  <Text style={styles.helper}>
                    {!rStart
                      ? 'Tap a start date, then an end date'
                      : !rEnd
                        ? 'Now tap an end date (or apply for a single day)'
                        : `${dayCount(rStart, rEnd)} day${dayCount(rStart, rEnd) > 1 ? 's' : ''} selected`}
                  </Text>
                </View>
              )}

              {/* ---------------- MONTHS ---------------- */}
              {tab === 2 && (
                <View>
                  <View style={styles.summaryRow}>
                    <View style={[styles.summaryBox, mStart !== null && styles.summaryBoxOn]}>
                      <Text style={styles.summaryLbl}>FROM MONTH</Text>
                      <Text style={[styles.summaryVal, mSum === null && styles.summaryEmpty]}>
                        {mSum ? mSum.a : '—'}
                      </Text>
                    </View>
                    <Ionicons name="arrow-forward" size={16} color="#94A3B8" />
                    <View style={[styles.summaryBox, mEnd !== null && styles.summaryBoxOn]}>
                      <Text style={styles.summaryLbl}>TO MONTH</Text>
                      <Text style={[styles.summaryVal, mEnd === null && styles.summaryEmpty]}>
                        {mEnd !== null && mSum ? mSum.b : '—'}
                      </Text>
                    </View>
                  </View>

                  {/* Year navigation */}
                  <View style={styles.calHead}>
                    <Pressable onPress={() => setMYear(mYear - 1)} style={styles.navBtn} hitSlop={8}>
                      <Ionicons name="chevron-back" size={18} color="#0F172A" />
                    </Pressable>
                    <Text style={styles.calTitle}>{mYear}</Text>
                    <Pressable onPress={() => setMYear(mYear + 1)} style={styles.navBtn} hitSlop={8}>
                      <Ionicons name="chevron-forward" size={18} color="#0F172A" />
                    </Pressable>
                  </View>

                  <View style={styles.monthGrid}>
                    {MONTHS_SHORT.map((label, mi) => {
                      const idx = mYear * 12 + mi;
                      const lo = monthStartIdx;
                      const hi = monthEndIdx;
                      const isStart = lo !== null && idx === lo;
                      const isEnd = mEnd !== null && idx === mEnd;
                      const edge = isStart || isEnd;
                      const between = lo !== null && hi !== null && mEnd !== null && idx > lo && idx < hi;
                      const isThisMonth = mYear === now.getFullYear() && mi === now.getMonth();

                      return (
                        <Pressable key={label} onPress={() => pickMonth(idx)} style={styles.monthCellWrap}>
                          {edge ? (
                            <LinearGradient colors={['#3B82F6', '#1D4ED8']} style={[styles.monthCell, SHADOWS.soft]}>
                              <Text style={styles.monthTxtEdge}>{label}</Text>
                            </LinearGradient>
                          ) : (
                            <View
                              style={[
                                styles.monthCell,
                                between && styles.monthBetween,
                                isThisMonth && !between && styles.monthToday,
                              ]}
                            >
                              <Text
                                style={[
                                  styles.monthTxt,
                                  between && styles.monthTxtBetween,
                                  isThisMonth && !between && styles.monthTxtToday,
                                ]}
                              >
                                {label}
                              </Text>
                            </View>
                          )}
                        </Pressable>
                      );
                    })}
                  </View>

                  <Text style={styles.helper}>
                    {mSum === null
                      ? 'Tap a start month, then an end month'
                      : mEnd === null
                        ? 'Tap another month for a range, or apply a single month'
                        : `${mSum.count} month${mSum.count > 1 ? 's' : ''} selected`}
                  </Text>
                </View>
              )}
            </Animated.View>
          </ScrollView>

          {/* Footer actions (calendar + months) */}
          {tab === 1 && (
            <View style={styles.footer}>
              <Pressable
                onPress={() => {
                  setRStart(null);
                  setREnd(null);
                }}
                style={styles.clearBtn}
              >
                <Text style={styles.clearTxt}>Clear</Text>
              </Pressable>
              <Pressable
                disabled={!canApplyDays}
                onPress={() => {
                  if (rStart && effectiveEnd) apply(rStart, effectiveEnd);
                }}
                style={{ flex: 1, opacity: canApplyDays ? 1 : 0.45 }}
              >
                <LinearGradient
                  colors={['#2563EB', '#1E3A8A']}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 1 }}
                  style={[styles.applyBtn, canApplyDays && SHADOWS.blueGlow]}
                >
                  <Ionicons name="checkmark-circle-outline" size={18} color="#FFFFFF" />
                  <Text style={styles.applyTxt}>Apply Range</Text>
                </LinearGradient>
              </Pressable>
            </View>
          )}

          {tab === 2 && (
            <View style={styles.footer}>
              <Pressable
                onPress={() => {
                  setMStart(null);
                  setMEnd(null);
                }}
                style={styles.clearBtn}
              >
                <Text style={styles.clearTxt}>Clear</Text>
              </Pressable>
              <Pressable
                disabled={!canApplyMonths}
                onPress={applyMonths}
                style={{ flex: 1, opacity: canApplyMonths ? 1 : 0.45 }}
              >
                <LinearGradient
                  colors={['#2563EB', '#1E3A8A']}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 1 }}
                  style={[styles.applyBtn, canApplyMonths && SHADOWS.blueGlow]}
                >
                  <Ionicons name="checkmark-circle-outline" size={18} color="#FFFFFF" />
                  <Text style={styles.applyTxt}>Apply Months</Text>
                </LinearGradient>
              </Pressable>
            </View>
          )}
        </Pressable>
      </Pressable>
    </Modal>
  );
};

/* ------------------------------------------------------------------ */
/*  Styles                                                             */
/* ------------------------------------------------------------------ */

const CELL = 42;

const styles = StyleSheet.create({
  backdrop: { flex: 1, backgroundColor: 'rgba(5,15,46,0.5)', justifyContent: 'flex-end' },
  sheet: {
    backgroundColor: '#FFFFFF',
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    paddingHorizontal: 18,
    paddingTop: 10,
    paddingBottom: 24,
  },
  handle: {
    width: 42,
    height: 4,
    borderRadius: 2,
    backgroundColor: '#CBD5E1',
    alignSelf: 'center',
    marginBottom: 14,
  },

  headRow: { flexDirection: 'row', alignItems: 'center', gap: 12, marginBottom: 14 },
  headIcon: { width: 38, height: 38, borderRadius: 13, alignItems: 'center', justifyContent: 'center' },
  title: { fontSize: 18, fontWeight: '800', color: '#0F172A', letterSpacing: -0.3 },
  subtitle: { fontSize: 11.5, color: COLORS.textMuted, fontWeight: '600', marginTop: 2 },
  closeBtn: {
    width: 32,
    height: 32,
    borderRadius: 11,
    backgroundColor: '#F1F5F9',
    alignItems: 'center',
    justifyContent: 'center',
  },

  // tabs
  tabBar: {
    flexDirection: 'row',
    backgroundColor: '#EEF2F8',
    borderRadius: 15,
    padding: 4,
    gap: 4,
    marginBottom: 14,
  },
  tabPill: { position: 'absolute', top: 4, bottom: 4, left: 4, borderRadius: 11, overflow: 'hidden' },
  tabBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 5,
    paddingVertical: 10,
    borderRadius: 11,
  },
  tabTxt: { fontSize: 11.5, fontWeight: '700', color: '#64748B' },
  tabTxtActive: { color: '#FFFFFF' },

  // quick rows
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    padding: 12,
    borderRadius: 16,
    marginBottom: 8,
    backgroundColor: '#F8FAFC',
    borderWidth: 1,
    borderColor: '#E6ECF5',
  },
  rowActive: { backgroundColor: '#EFF6FF', borderColor: BLUE },
  iconBox: { width: 38, height: 38, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
  iconBoxIdle: { backgroundColor: '#DBEAFE' },
  optTitle: { fontSize: 13.5, fontWeight: '700', color: '#0F172A' },
  optTitleActive: { color: COLORS.navy },
  optSub: { fontSize: 11, color: COLORS.textMuted, marginTop: 2 },

  // summary
  summaryRow: { flexDirection: 'row', alignItems: 'center', gap: 10, marginBottom: 14 },
  summaryBox: {
    flex: 1,
    paddingVertical: 9,
    paddingHorizontal: 12,
    borderRadius: 14,
    backgroundColor: '#F8FAFC',
    borderWidth: 1.5,
    borderColor: '#E2E8F0',
  },
  summaryBoxOn: { backgroundColor: '#EFF6FF', borderColor: '#BFDBFE' },
  summaryLbl: { fontSize: 9.5, fontWeight: '800', color: '#94A3B8', letterSpacing: 0.6 },
  summaryVal: { fontSize: 13.5, fontWeight: '800', color: '#0F172A', marginTop: 3 },
  summaryEmpty: { color: '#CBD5E1' },

  // calendar
  calHead: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 8 },
  navBtn: {
    width: 34,
    height: 34,
    borderRadius: 11,
    backgroundColor: '#F1F5F9',
    alignItems: 'center',
    justifyContent: 'center',
  },
  calTitleWrap: { flex: 1, alignItems: 'center' },
  calTitle: { fontSize: 15, fontWeight: '800', color: '#0F172A', letterSpacing: -0.2, textAlign: 'center' },
  weekRow: { flexDirection: 'row' },
  weekTxt: {
    flex: 1,
    textAlign: 'center',
    fontSize: 11,
    fontWeight: '800',
    color: '#94A3B8',
    paddingVertical: 6,
  },
  dayCell: { flex: 1, height: CELL, alignItems: 'center', justifyContent: 'center' },
  band: { position: 'absolute', top: 4, bottom: 4, backgroundColor: '#DBEAFE' },
  dayCircle: { width: 36, height: 36, borderRadius: 18, alignItems: 'center', justifyContent: 'center' },
  dayToday: { borderWidth: 1.5, borderColor: BLUE },
  dayTxt: { fontSize: 13, fontWeight: '600', color: '#0F172A' },
  dayTxtRange: { color: '#1D4ED8', fontWeight: '700' },
  dayTxtToday: { color: BLUE, fontWeight: '800' },
  dayTxtEdge: { fontSize: 13, fontWeight: '800', color: '#FFFFFF' },

  // months
  monthGrid: { flexDirection: 'row', flexWrap: 'wrap' },
  monthCellWrap: { width: '33.333%', padding: 5 },
  monthCell: {
    height: 52,
    borderRadius: 15,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#F8FAFC',
    borderWidth: 1,
    borderColor: '#E6ECF5',
  },
  monthBetween: { backgroundColor: '#DBEAFE', borderColor: '#BFDBFE' },
  monthToday: { borderColor: BLUE, borderWidth: 1.5, backgroundColor: '#FFFFFF' },
  monthTxt: { fontSize: 13.5, fontWeight: '700', color: '#334155' },
  monthTxtBetween: { color: '#1D4ED8' },
  monthTxtToday: { color: BLUE, fontWeight: '800' },
  monthTxtEdge: { fontSize: 13.5, fontWeight: '800', color: '#FFFFFF' },

  helper: {
    fontSize: 11.5,
    color: COLORS.textMuted,
    fontWeight: '600',
    textAlign: 'center',
    marginTop: 12,
    marginBottom: 4,
  },

  // footer
  footer: { flexDirection: 'row', alignItems: 'center', gap: 10, marginTop: 14 },
  clearBtn: {
    paddingHorizontal: 20,
    height: 50,
    borderRadius: 16,
    backgroundColor: '#F1F5F9',
    alignItems: 'center',
    justifyContent: 'center',
  },
  clearTxt: { fontSize: 13.5, fontWeight: '800', color: '#475569' },
  applyBtn: {
    height: 50,
    borderRadius: 16,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  applyTxt: { fontSize: 14.5, fontWeight: '800', color: '#FFFFFF' },
});