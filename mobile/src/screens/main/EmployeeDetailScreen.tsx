import React, { useEffect, useRef, useState } from 'react';
import {
  Alert,
  Animated,
  Easing,
  KeyboardAvoidingView,
  LayoutChangeEvent,
  Linking,
  Modal,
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
import { apiRequest } from '../../api/client';
import { useAuth } from '../../context/AuthContext';
import { COLORS, SHADOWS } from '../../theme/theme';
import { GradientButton3D, StatusPill } from '../../components/UI3D';

const USE_NATIVE = Platform.OS !== 'web';
const BLUE = '#2563EB';

type DetailTab = 'Overview' | 'Personal & Bank' | 'Attendance' | 'Leaves & Pay';
const TABS: DetailTab[] = ['Overview', 'Personal & Bank', 'Attendance', 'Leaves & Pay'];

const valOrNoData = (v: any) => {
  if (v === null || v === undefined) return 'No data';
  const s = String(v).trim();
  return s.length > 0 ? s : 'No data';
};

/* ------------------------------------------------------------------ */
/*  Small building blocks                                              */
/* ------------------------------------------------------------------ */

const SectionHead: React.FC<{ icon: keyof typeof Ionicons.glyphMap; title: string; colors?: [string, string] }> = ({
  icon,
  title,
  colors = ['#3B82F6', '#1D4ED8'],
}) => (
  <View style={styles.secHead}>
    <LinearGradient colors={colors} style={styles.secIcon}>
      <Ionicons name={icon} size={13} color="#FFFFFF" />
    </LinearGradient>
    <Text style={styles.secHeading}>{title}</Text>
  </View>
);

const InfoRow: React.FC<{ k: string; v: string; last?: boolean }> = ({ k, v, last }) => (
  <View style={[styles.infoRow, last && { borderBottomWidth: 0 }]}>
    <Text style={styles.infoKey}>{k}</Text>
    <Text style={[styles.infoVal, v === 'No data' && styles.noDataTxt]}>{v}</Text>
  </View>
);

/** Text input whose border and glow animate on focus. */
const EditField: React.FC<{
  label: string;
  value: string;
  onChangeText: (t: string) => void;
  placeholder?: string;
  keyboardType?: any;
  icon?: keyof typeof Ionicons.glyphMap;
}> = ({ label, value, onChangeText, placeholder, keyboardType, icon }) => {
  const [focused, setFocused] = useState(false);
  const a = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.timing(a, { toValue: focused ? 1 : 0, duration: 200, useNativeDriver: false }).start();
  }, [focused, a]);

  return (
    <View>
      <Text style={styles.label}>{label}</Text>
      <Animated.View
        style={[
          styles.inputRow,
          {
            borderColor: a.interpolate({ inputRange: [0, 1], outputRange: ['#E2E8F0', BLUE] }),
            backgroundColor: a.interpolate({ inputRange: [0, 1], outputRange: ['#F8FAFC', '#FFFFFF'] }),
            shadowColor: BLUE,
            shadowOffset: { width: 0, height: 5 },
            shadowRadius: 10,
            shadowOpacity: a.interpolate({ inputRange: [0, 1], outputRange: [0, 0.18] }),
          },
        ]}
      >
        {icon ? <Ionicons name={icon} size={16} color={focused ? BLUE : COLORS.textMuted} /> : null}
        <TextInput
          style={styles.input}
          value={value}
          onChangeText={onChangeText}
          placeholder={placeholder}
          placeholderTextColor="#94A3B8"
          keyboardType={keyboardType}
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
        />
      </Animated.View>
    </View>
  );
};

const OptionChips: React.FC<{ options: string[]; value: string; onChange: (v: string) => void }> = ({
  options,
  value,
  onChange,
}) => (
  <View style={styles.chipWrap}>
    {options.map((o) => {
      const active = value === o;
      return (
        <Pressable key={o} onPress={() => onChange(o)}>
          {active ? (
            <LinearGradient colors={['#3B82F6', '#1D4ED8']} style={[styles.chip, styles.chipActive, SHADOWS.soft]}>
              <Text style={[styles.chipTxt, styles.chipTxtActive]}>{o}</Text>
            </LinearGradient>
          ) : (
            <View style={styles.chip}>
              <Text style={styles.chipTxt}>{o}</Text>
            </View>
          )}
        </Pressable>
      );
    })}
  </View>
);

/* ------------------------------------------------------------------ */
/*  Screen                                                             */
/* ------------------------------------------------------------------ */

export const EmployeeDetailScreen: React.FC<{ navigation: any; route: any }> = ({ navigation, route }) => {
  const { user } = useAuth();
  const isAdmin = user?.role === 'super_admin' || user?.role === 'branch_admin';
  const emp = route?.params?.employee || {};

  const [activeTab, setActiveTab] = useState<DetailTab>('Overview');
  const [sectionModalOpen, setSectionModalOpen] = useState(false);
  const [editing, setEditing] = useState(false);

  const [name, setName] = useState(emp.name || '');
  const [designation, setDesignation] = useState(emp.designation || '');
  const [department, setDepartment] = useState(emp.department || '');
  const [salary, setSalary] = useState(String(emp.salary || 0));
  const [status, setStatus] = useState(emp.status || 'Active');
  const [workMode, setWorkMode] = useState(emp.workMode || 'On-Site');
  const [phone, setPhone] = useState(emp.phone || '');
  const [emergencyContact, setEmergencyContact] = useState(emp.emergencyContact || '');
  const [currentAddress, setCurrentAddress] = useState(emp.currentAddress || '');
  const [bloodGroup, setBloodGroup] = useState(emp.bloodGroup || '');
  const [dateOfBirth, setDateOfBirth] = useState(emp.dateOfBirth || '');
  const [saving, setSaving] = useState(false);

  const [attLogs, setAttLogs] = useState<any[]>([]);
  const [leaveLogs, setLeaveLogs] = useState<any[]>([]);
  const [payLogs, setPayLogs] = useState<any[]>([]);
  const [barWidth, setBarWidth] = useState(0);

  /* ---------- data (unchanged) ---------- */

  useEffect(() => {
    const code = emp.employeeCode;
    const id = emp._id;
    Promise.all([
      apiRequest('/attendance').catch(() => ({ data: [] })),
      apiRequest('/leaves').catch(() => ({ data: [] })),
      apiRequest('/payroll').catch(() => ({ data: [] })),
    ]).then(([aRes, lRes, pRes]) => {
      const aAll = Array.isArray(aRes?.data) ? aRes.data : [];
      setAttLogs(
        aAll
          .filter(
            (r: any) =>
              (code && r.employeeCode === code) ||
              (id && String(r.employeeId?._id || r.employeeId || '') === String(id))
          )
          .slice(0, 12)
      );

      const lAll = Array.isArray(lRes?.data) ? lRes.data : [];
      setLeaveLogs(
        lAll
          .filter(
            (r: any) =>
              (code && r.employeeCode === code) ||
              (id && String(r.employeeId?._id || r.employeeId || '') === String(id))
          )
          .slice(0, 12)
      );

      const pAll = Array.isArray(pRes?.data) ? pRes.data : [];
      setPayLogs(
        pAll
          .filter(
            (r: any) =>
              (code && r.employeeCode === code) ||
              (id && String(r.employeeId?._id || r.employeeId || '') === String(id))
          )
          .slice(0, 6)
      );
    });
  }, [emp._id, emp.employeeCode]);

  const handleSave = async () => {
    setSaving(true);
    try {
      await apiRequest(`/employees/${emp._id}`, {
        method: 'PUT',
        body: {
          name: name.trim(),
          designation: designation.trim(),
          department: department.trim(),
          salary: Number(salary) || 0,
          status,
          workMode,
          phone: phone.trim(),
          emergencyContact: emergencyContact.trim(),
          currentAddress: currentAddress.trim(),
          bloodGroup: bloodGroup.trim(),
          dateOfBirth: dateOfBirth.trim(),
        },
      });
      Alert.alert('Updated', 'Employee record updated!', [{ text: 'OK', onPress: () => navigation.goBack() }]);
    } catch (err: any) {
      Alert.alert('Error', err?.message || 'Unable to update employee.');
    } finally {
      setSaving(false);
    }
  };

  const handleResetFaceId = async () => {
    try {
      await apiRequest(`/employees/${emp._id || emp.id}/enroll-face`, {
        method: 'POST',
        body: { reset: true },
      });
      Alert.alert('Face ID Reset', `Face ID reset for ${emp.name}. They can enroll their new face on next punch.`);
    } catch (err: any) {
      Alert.alert('Reset Failed', err?.message || 'Unable to reset Face ID.');
    }
  };

  const handleToggleActive = () => {
    const nextStatus = status === 'Inactive' ? 'Active' : 'Inactive';
    Alert.alert(
      nextStatus === 'Inactive' ? 'Deactivate Employee' : 'Activate Employee',
      `Mark ${emp.name} as ${nextStatus}? All historical attendance & payroll records will be preserved.`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: nextStatus,
          onPress: async () => {
            try {
              await apiRequest(`/employees/${emp._id}`, {
                method: 'PUT',
                body: { status: nextStatus },
              });
              setStatus(nextStatus);
              Alert.alert('Updated', `${emp.name} is now ${nextStatus}.`);
            } catch (err: any) {
              Alert.alert('Error', err?.message || 'Unable to update employee status.');
            }
          },
        },
      ]
    );
  };

  const bank = emp.bankDetails || {};

  /* ---------- animation ---------- */

  const enter = useRef(new Animated.Value(0)).current;
  const float = useRef(new Animated.Value(0)).current;
  const tilt = useRef(new Animated.Value(-1)).current;
  const pill = useRef(new Animated.Value(0)).current;
  const contentAnim = useRef(new Animated.Value(1)).current;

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
        Animated.timing(tilt, { toValue: 1, duration: 3400, easing: Easing.inOut(Easing.sin), useNativeDriver: USE_NATIVE }),
        Animated.timing(tilt, { toValue: -1, duration: 3400, easing: Easing.inOut(Easing.sin), useNativeDriver: USE_NATIVE }),
      ])
    );
    floatLoop.start();
    tiltLoop.start();
    return () => {
      floatLoop.stop();
      tiltLoop.stop();
    };
  }, [enter, float, tilt]);

  // fade/slide whenever the visible content changes
  useEffect(() => {
    contentAnim.setValue(0);
    Animated.timing(contentAnim, {
      toValue: 1,
      duration: 380,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: USE_NATIVE,
    }).start();
  }, [activeTab, editing, contentAnim]);

  const selectTab = (t: DetailTab, idx: number) => {
    setActiveTab(t);
    Animated.spring(pill, { toValue: idx, friction: 8, tension: 90, useNativeDriver: USE_NATIVE }).start();
  };

  const reveal = (start: number) => {
    const end = Math.min(start + 0.4, 1);
    return {
      opacity: enter.interpolate({ inputRange: [start, end], outputRange: [0, 1], extrapolate: 'clamp' as const }),
      transform: [
        { translateY: enter.interpolate({ inputRange: [start, end], outputRange: [18, 0], extrapolate: 'clamp' as const }) },
      ],
    };
  };

  const onBarLayout = (e: LayoutChangeEvent) => setBarWidth(e.nativeEvent.layout.width);
  const tabW = barWidth > 0 ? (barWidth - 8 - 12) / 4 : 0;

  const contentStyle = {
    opacity: contentAnim,
    transform: [{ translateY: contentAnim.interpolate({ inputRange: [0, 1], outputRange: [14, 0] }) }],
  };

  /* ---------- derived ---------- */

  const isActive = status === 'Active';
  const grossLabel = emp.salary ? `₹${Number(emp.salary).toLocaleString('en-IN')}` : '—';
  const modeLabel = valOrNoData(workMode) === 'No data' ? '—' : workMode;
  const branchLabel = valOrNoData(emp.branchName) === 'No data' ? '—' : emp.branchName;

  const callPhone = () => {
    const p = String(emp.phone || '').trim();
    if (p) Linking.openURL(`tel:${p}`).catch(() => Alert.alert('Error', 'Unable to open dialer.'));
  };
  const sendMail = () => {
    const m = String(emp.email || '').trim();
    if (m) Linking.openURL(`mailto:${m}`).catch(() => Alert.alert('Error', 'Unable to open mail app.'));
  };
  const hasPhone = String(emp.phone || '').trim().length > 0;
  const hasEmail = String(emp.email || '').trim().length > 0;

  /* ---------- render ---------- */

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView
          style={{ backgroundColor: '#F4F7FC' }}
          contentContainerStyle={styles.scroll}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          {/* ---------------- Profile header ---------------- */}
          <LinearGradient
            colors={['#050F2E', '#0F2557', '#1D4ED8']}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={[styles.header, !editing && { paddingBottom: 58 }]}
          >
            <Animated.View
              pointerEvents="none"
              style={[
                styles.orbTop,
                { transform: [{ translateY: float.interpolate({ inputRange: [0, 1], outputRange: [0, 14] }) }] },
              ]}
            />
            <View pointerEvents="none" style={styles.ringDeco} />

            <Animated.View style={[styles.headerRow, reveal(0)]}>
              <Pressable onPress={() => navigation.goBack()} style={styles.glassBtn} hitSlop={6}>
                <Ionicons name="arrow-back" size={20} color="#FFFFFF" />
              </Pressable>
              <Text style={styles.headerTitle}>{editing ? 'Edit Profile' : 'Employee Details'}</Text>
              {isAdmin ? (
                <Pressable onPress={() => setEditing(!editing)} style={styles.glassBtn} hitSlop={6}>
                  <Ionicons name={editing ? 'close' : 'create-outline'} size={20} color="#FFFFFF" />
                </Pressable>
              ) : (
                <View style={{ width: 42 }} />
              )}
            </Animated.View>

            {/* 3D avatar */}
            <Animated.View style={[styles.avatarStage, reveal(0.1)]}>
              <Animated.View
                style={{
                  transform: [
                    { perspective: 700 },
                    { rotateY: tilt.interpolate({ inputRange: [-1, 1], outputRange: ['-10deg', '10deg'] }) },
                    { translateY: float.interpolate({ inputRange: [0, 1], outputRange: [-3, 3] }) },
                  ],
                }}
              >
                <View style={styles.avatarWrap}>
                  <View style={[styles.avatarExtrude, { top: 7, left: 4, opacity: 0.45 }]} />
                  <LinearGradient colors={['#60A5FA', '#2563EB']} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={styles.avatar}>
                    <Text style={styles.avatarTxt}>{String(name || 'E').charAt(0).toUpperCase()}</Text>
                    <LinearGradient
                      pointerEvents="none"
                      colors={['rgba(255,255,255,0.45)', 'rgba(255,255,255,0)']}
                      start={{ x: 0, y: 0 }}
                      end={{ x: 0.8, y: 0.8 }}
                      style={StyleSheet.absoluteFill}
                    />
                  </LinearGradient>
                  <View style={[styles.avatarDot, { backgroundColor: isActive ? '#10B981' : '#F59E0B' }]} />
                </View>
              </Animated.View>
            </Animated.View>

            <Animated.View style={[{ alignItems: 'center' }, reveal(0.2)]}>
              <Text style={styles.heroName} numberOfLines={1}>
                {valOrNoData(name)}
              </Text>
              <Text style={styles.heroSub} numberOfLines={1}>
                {valOrNoData(emp.employeeCode)} • {valOrNoData(designation)}
              </Text>
              <View style={styles.pillRow}>
                <StatusPill
                  label={status}
                  bg={isActive ? '#D1FAE5' : '#FEF3C7'}
                  color={isActive ? '#047857' : '#B45309'}
                />
                <StatusPill
                  label={String(emp.role || 'employee').replace('_', ' ').toUpperCase()}
                  bg="rgba(255,255,255,0.2)"
                  color="#FFFFFF"
                />
              </View>
            </Animated.View>

            {!editing && (
              <Animated.View style={[styles.glassStats, reveal(0.3)]}>
                <View style={styles.statCell}>
                  <Text style={styles.statVal} numberOfLines={1}>
                    {grossLabel}
                  </Text>
                  <Text style={styles.statLbl}>Monthly Gross</Text>
                </View>
                <View style={styles.statDivider} />
                <View style={styles.statCell}>
                  <Text style={styles.statVal} numberOfLines={1}>
                    {modeLabel}
                  </Text>
                  <Text style={styles.statLbl}>Work Mode</Text>
                </View>
                <View style={styles.statDivider} />
                <View style={styles.statCell}>
                  <Text style={styles.statVal} numberOfLines={1}>
                    {branchLabel}
                  </Text>
                  <Text style={styles.statLbl}>Branch</Text>
                </View>
              </Animated.View>
            )}
          </LinearGradient>

          <View style={styles.body}>
            {/* ---------------- Clean Section Filter Selector + Bottom Sheet ---------------- */}
            <Modal
              visible={sectionModalOpen}
              transparent
              animationType="slide"
              onRequestClose={() => setSectionModalOpen(false)}
            >
              <Pressable style={styles.secBackdrop} onPress={() => setSectionModalOpen(false)}>
                <Pressable style={[styles.secSheet, SHADOWS.card3D]} onPress={() => {}}>
                  <View style={styles.secHandle} />
                  <Text style={styles.secSheetTitle}>Select Dossier Section</Text>
                  {(
                    [
                      { key: 'Overview', icon: 'id-card-outline', sub: 'Work role, department, branch & salary' },
                      { key: 'Personal & Bank', icon: 'card-outline', sub: 'Contact, address, emergency & bank info' },
                      { key: 'Attendance', icon: 'time-outline', sub: 'Recent check-in & check-out logs' },
                      { key: 'Leaves & Pay', icon: 'wallet-outline', sub: 'Leave history & monthly payslips' },
                    ] as { key: DetailTab; icon: keyof typeof Ionicons.glyphMap; sub: string }[]
                  ).map((item, idx) => {
                    const active = activeTab === item.key;
                    return (
                      <Pressable
                        key={item.key}
                        onPress={() => {
                          selectTab(item.key, idx);
                          setSectionModalOpen(false);
                        }}
                        style={[styles.secOptRow, active && styles.secOptRowActive]}
                      >
                        <View style={[styles.secOptIcon, active && styles.secOptIconActive]}>
                          <Ionicons name={item.icon} size={18} color={active ? '#FFFFFF' : COLORS.royalBlue} />
                        </View>
                        <View style={{ flex: 1 }}>
                          <Text style={[styles.secOptTitle, active && { color: COLORS.navy }]}>{item.key}</Text>
                          <Text style={styles.secOptSub}>{item.sub}</Text>
                        </View>
                        {active && <Ionicons name="checkmark-circle" size={20} color={COLORS.royalBlue} />}
                      </Pressable>
                    );
                  })}
                </Pressable>
              </Pressable>
            </Modal>

            {!editing && (
              <Animated.View style={[reveal(0.35), { marginTop: -24, marginBottom: 14 }]}>
                <Pressable
                  onPress={() => setSectionModalOpen(true)}
                  style={[styles.sectionSelector, SHADOWS.soft]}
                >
                  <View style={styles.selectorIcon}>
                    <Ionicons name="layers-outline" size={17} color={COLORS.royalBlue} />
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.selectorLbl}>VIEWING SECTION</Text>
                    <Text style={styles.selectorVal}>{activeTab}</Text>
                  </View>
                  <View style={styles.selectorChevron}>
                    <Text style={styles.switchTxt}>Switch</Text>
                    <Ionicons name="chevron-down" size={14} color={COLORS.royalBlue} />
                  </View>
                </Pressable>
              </Animated.View>
            )}

            {/* quick actions */}
            {!editing && (hasPhone || hasEmail) && (
              <Animated.View style={[styles.actionRow, reveal(0.4)]}>
                {hasPhone && (
                  <Pressable onPress={callPhone} style={[styles.actionBtn, SHADOWS.soft]}>
                    <View style={[styles.actionIcon, { backgroundColor: '#DCFCE7' }]}>
                      <Ionicons name="call" size={14} color="#16A34A" />
                    </View>
                    <Text style={styles.actionTxt}>Call</Text>
                  </Pressable>
                )}
                {hasEmail && (
                  <Pressable onPress={sendMail} style={[styles.actionBtn, SHADOWS.soft]}>
                    <View style={[styles.actionIcon, { backgroundColor: '#DBEAFE' }]}>
                      <Ionicons name="mail" size={14} color={BLUE} />
                    </View>
                    <Text style={styles.actionTxt}>Email</Text>
                  </Pressable>
                )}
              </Animated.View>
            )}

            {/* ---------------- Content ---------------- */}
            <Animated.View style={[{ gap: 12 }, contentStyle]}>
              {editing ? (
                <View style={[styles.card, SHADOWS.soft]}>
                  <SectionHead icon="create" title="Edit Employee Profile" />

                  <EditField label="Full Name" icon="person-outline" value={name} onChangeText={setName} />
                  <EditField label="Designation" icon="briefcase-outline" value={designation} onChangeText={setDesignation} />
                  <EditField label="Department" icon="layers-outline" value={department} onChangeText={setDepartment} />
                  <EditField
                    label="Monthly Salary (₹)"
                    icon="cash-outline"
                    keyboardType="numeric"
                    value={salary}
                    onChangeText={setSalary}
                  />

                  <Text style={styles.label}>Status</Text>
                  <OptionChips options={['Active', 'Inactive', 'On Probation', 'On Notice', 'On Leave']} value={status} onChange={setStatus} />

                  <Text style={styles.label}>Work Mode</Text>
                  <OptionChips options={['On-Site', 'WFH', 'Hybrid']} value={workMode} onChange={setWorkMode} />

                  <EditField label="Phone" icon="call-outline" value={phone} onChangeText={setPhone} placeholder="No data" />
                  <EditField
                    label="Emergency Contact"
                    icon="alert-circle-outline"
                    value={emergencyContact}
                    onChangeText={setEmergencyContact}
                    placeholder="No data"
                  />
                  <EditField
                    label="Current Address"
                    icon="location-outline"
                    value={currentAddress}
                    onChangeText={setCurrentAddress}
                    placeholder="No data"
                  />

                  <View style={{ flexDirection: 'row', gap: 10 }}>
                    <View style={{ flex: 1 }}>
                      <EditField label="Blood Group" value={bloodGroup} onChangeText={setBloodGroup} placeholder="No data" />
                    </View>
                    <View style={{ flex: 1 }}>
                      <EditField label="Date of Birth" value={dateOfBirth} onChangeText={setDateOfBirth} placeholder="No data" />
                    </View>
                  </View>

                  <GradientButton3D
                    title="Save Changes"
                    icon="checkmark-circle-outline"
                    loading={saving}
                    onPress={handleSave}
                    colors={['#2563EB', '#1E3A8A']}
                    style={{ marginTop: 20 }}
                  />
                  {isAdmin && (
                    <Pressable
                      onPress={handleResetFaceId}
                      style={{
                        flexDirection: 'row',
                        alignItems: 'center',
                        justifyContent: 'center',
                        gap: 8,
                        marginTop: 12,
                        paddingVertical: 12,
                        borderRadius: 14,
                        backgroundColor: '#FFF1F2',
                        borderWidth: 1,
                        borderColor: '#FECDD3',
                      }}
                    >
                      <Ionicons name="scan-outline" size={18} color="#E11D48" />
                      <Text style={{ fontSize: 13.5, fontWeight: '700', color: '#E11D48' }}>
                        Reset Employee Face ID
                      </Text>
                    </Pressable>
                  )}
                </View>
              ) : (
                <>
                  {activeTab === 'Overview' && (
                    <View style={[styles.card, SHADOWS.soft]}>
                      <SectionHead icon="id-card" title="Employment Overview" />
                      {(
                        [
                          ['Employee ID', valOrNoData(emp.employeeCode)],
                          ['Role', valOrNoData(String(emp.role || '').replace('_', ' ').toUpperCase())],
                          ['Corporate Email', valOrNoData(emp.email)],
                          ['Department', valOrNoData(emp.department)],
                          ['Designation', valOrNoData(emp.designation)],
                          ['Branch', valOrNoData(emp.branchName)],
                          ['Status', valOrNoData(emp.status)],
                          ['Work Mode', valOrNoData(emp.workMode)],
                          ['Joining Date', valOrNoData(emp.joiningDate)],
                          ['Monthly Gross', emp.salary ? `₹${Number(emp.salary).toLocaleString('en-IN')}` : 'No data'],
                        ] as [string, string][]
                      ).map(([k, v], i, arr) => (
                        <InfoRow key={k} k={k} v={v} last={i === arr.length - 1} />
                      ))}
                    </View>
                  )}

                  {activeTab === 'Personal & Bank' && (
                    <>
                      <View style={[styles.card, SHADOWS.soft]}>
                        <SectionHead icon="person-circle" title="Personal & Emergency Info" colors={['#A78BFA', '#7C3AED']} />
                        {(
                          [
                            ['Phone', valOrNoData(emp.phone)],
                            ['Emergency Contact', valOrNoData(emp.emergencyContact)],
                            ['Blood Group', valOrNoData(emp.bloodGroup)],
                            ['Date of Birth', valOrNoData(emp.dateOfBirth)],
                            ['Current Address', valOrNoData(emp.currentAddress)],
                            ['Bio', valOrNoData(emp.bio)],
                          ] as [string, string][]
                        ).map(([k, v], i, arr) => (
                          <InfoRow key={k} k={k} v={v} last={i === arr.length - 1} />
                        ))}
                      </View>

                      <View style={[styles.card, SHADOWS.soft]}>
                        <SectionHead icon="card" title="Banking & Statutory Details" colors={['#34D399', '#059669']} />
                        {(
                          [
                            ['Bank Name', valOrNoData(bank.bankName)],
                            ['Account Number', valOrNoData(bank.accountNumber)],
                            ['IFSC Code', valOrNoData(bank.ifscCode)],
                            ['PAN Number', valOrNoData(bank.panNumber)],
                            ['UAN Number', valOrNoData(bank.uanNumber)],
                          ] as [string, string][]
                        ).map(([k, v], i, arr) => (
                          <InfoRow key={k} k={k} v={v} last={i === arr.length - 1} />
                        ))}
                      </View>
                    </>
                  )}

                  {activeTab === 'Attendance' && (
                    <View style={[styles.card, SHADOWS.soft]}>
                      <SectionHead icon="location" title="Recent Attendance Logs" colors={['#4ADE80', '#16A34A']} />
                      {attLogs.length === 0 ? (
                        <View style={styles.emptyWrap}>
                          <Ionicons name="calendar-outline" size={26} color="#CBD5E1" />
                          <Text style={styles.emptyNoData}>No data</Text>
                        </View>
                      ) : (
                        attLogs.map((l, i) => (
                          <View key={l._id} style={[styles.logRow, i === attLogs.length - 1 && { borderBottomWidth: 0 }]}>
                            <View style={styles.logDateBox}>
                              <Ionicons name="time-outline" size={15} color={BLUE} />
                            </View>
                            <View style={{ flex: 1 }}>
                              <Text style={styles.infoValLeft}>{String(l.date || '').slice(0, 10)}</Text>
                              <Text style={styles.infoKey}>
                                In: {valOrNoData(l.checkIn)} • Out: {valOrNoData(l.checkOut)}
                              </Text>
                            </View>
                            <StatusPill label={l.status || 'Present'} />
                          </View>
                        ))
                      )}
                    </View>
                  )}

                  {activeTab === 'Leaves & Pay' && (
                    <>
                      <View style={[styles.card, SHADOWS.soft]}>
                        <SectionHead icon="calendar" title="Leave Requests" colors={['#FB7185', '#E11D48']} />
                        {leaveLogs.length === 0 ? (
                          <View style={styles.emptyWrap}>
                            <Ionicons name="calendar-outline" size={26} color="#CBD5E1" />
                            <Text style={styles.emptyNoData}>No data</Text>
                          </View>
                        ) : (
                          leaveLogs.map((lv, i) => (
                            <View key={lv._id} style={[styles.logRow, i === leaveLogs.length - 1 && { borderBottomWidth: 0 }]}>
                              <View style={[styles.logDateBox, { backgroundColor: '#FFE4E6' }]}>
                                <Ionicons name="calendar-outline" size={15} color="#E11D48" />
                              </View>
                              <View style={{ flex: 1 }}>
                                <Text style={styles.infoValLeft}>{lv.leaveType}</Text>
                                <Text style={styles.infoKey}>
                                  {String(lv.startDate || '').slice(0, 10)} ({lv.days || 1}d)
                                </Text>
                              </View>
                              <StatusPill label={lv.status || 'Pending'} />
                            </View>
                          ))
                        )}
                      </View>

                      <View style={[styles.card, SHADOWS.soft]}>
                        <SectionHead icon="cash" title="Payroll History" colors={['#FBBF24', '#D97706']} />
                        {payLogs.length === 0 ? (
                          <View style={styles.emptyWrap}>
                            <Ionicons name="wallet-outline" size={26} color="#CBD5E1" />
                            <Text style={styles.emptyNoData}>No data</Text>
                          </View>
                        ) : (
                          payLogs.map((p, i) => (
                            <Pressable
                              key={p._id}
                              onPress={() => navigation.navigate('Payslip', { record: p })}
                              style={[styles.logRow, i === payLogs.length - 1 && { borderBottomWidth: 0 }]}
                            >
                              <View style={[styles.logDateBox, { backgroundColor: '#FEF3C7' }]}>
                                <Ionicons name="document-text-outline" size={15} color="#D97706" />
                              </View>
                              <View style={{ flex: 1 }}>
                                <Text style={styles.infoValLeft}>{p.monthYear || 'Cycle'}</Text>
                                <Text style={styles.infoKey}>
                                  Paid: {p.paidDays ?? 0}d • LOP: {p.lopDays ?? 0}d
                                </Text>
                              </View>
                              <Text style={styles.netPay}>₹{Number(p.netPay || 0).toLocaleString('en-IN')}</Text>
                              <Ionicons name="chevron-forward" size={15} color="#94A3B8" />
                            </Pressable>
                          ))
                        )}
                      </View>
                    </>
                  )}
                </>
              )}

              {isAdmin && !editing && (
                <Pressable
                  onPress={handleToggleActive}
                  style={[
                    styles.delBtn,
                    { borderColor: status === 'Inactive' ? '#BBF7D0' : '#FDE68A' },
                  ]}
                >
                  <Ionicons
                    name={status === 'Inactive' ? 'checkmark-circle-outline' : 'pause-circle-outline'}
                    size={18}
                    color={status === 'Inactive' ? '#16A34A' : '#D97706'}
                  />
                  <Text style={[styles.delTxt, { color: status === 'Inactive' ? '#16A34A' : '#D97706' }]}>
                    {status === 'Inactive' ? 'Activate Employee' : 'Deactivate Employee (Keep Data)'}
                  </Text>
                </Pressable>
              )}
            </Animated.View>
          </View>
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
  scroll: { paddingBottom: 36 },

  // header
  header: {
    paddingTop: 10,
    paddingBottom: 24,
    paddingHorizontal: 16,
    borderBottomLeftRadius: 34,
    borderBottomRightRadius: 34,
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
  ringDeco: {
    position: 'absolute',
    top: -10,
    right: 20,
    width: 160,
    height: 160,
    borderRadius: 80,
    borderWidth: 1,
    borderColor: 'rgba(191,219,254,0.16)',
  },
  headerRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  glassBtn: {
    width: 42,
    height: 42,
    borderRadius: 14,
    backgroundColor: 'rgba(255,255,255,0.14)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.26)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerTitle: { fontSize: 17, fontWeight: '800', color: '#FFFFFF', letterSpacing: -0.2 },

  avatarStage: { alignItems: 'center', marginTop: 14, marginBottom: 12 },
  avatarWrap: { width: 78, height: 78 },
  avatarExtrude: { position: 'absolute', width: 78, height: 78, borderRadius: 26, backgroundColor: '#0B1E4E' },
  avatar: {
    width: 78,
    height: 78,
    borderRadius: 26,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
    borderWidth: 1.5,
    borderColor: 'rgba(255,255,255,0.55)',
  },
  avatarTxt: { fontSize: 32, fontWeight: '800', color: '#FFFFFF' },
  avatarDot: {
    position: 'absolute',
    right: -3,
    bottom: -3,
    width: 18,
    height: 18,
    borderRadius: 9,
    borderWidth: 3,
    borderColor: '#0F2557',
  },
  heroName: { fontSize: 21, fontWeight: '800', color: '#FFFFFF', letterSpacing: -0.4 },
  heroSub: { fontSize: 12, color: '#BFDBFE', marginTop: 3, fontWeight: '600' },
  pillRow: { flexDirection: 'row', gap: 8, marginTop: 12 },

  glassStats: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 18,
    backgroundColor: 'rgba(255,255,255,0.11)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.2)',
    borderRadius: 18,
    paddingVertical: 12,
  },
  statCell: { flex: 1, alignItems: 'center', paddingHorizontal: 6 },
  statVal: { fontSize: 13.5, fontWeight: '800', color: '#FFFFFF' },
  statLbl: { fontSize: 10, color: '#BFDBFE', fontWeight: '600', marginTop: 2 },
  statDivider: { width: 1, height: 26, backgroundColor: 'rgba(255,255,255,0.2)' },

  body: { paddingHorizontal: 16 },

  // tabs
  tabBar: {
    flexDirection: 'row',
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 4,
    borderWidth: 1,
    borderColor: '#E6ECF5',
    gap: 4,
  },
  tabPill: { position: 'absolute', top: 4, bottom: 4, left: 4, borderRadius: 12, overflow: 'hidden' },
  tabBtn: { flex: 1, paddingVertical: 11, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
  tabTxt: { fontSize: 10.5, fontWeight: '700', color: '#475569' },
  tabTxtActive: { color: '#FFFFFF' },

  // quick actions
  actionRow: { flexDirection: 'row', gap: 10, marginTop: 12 },
  actionBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    paddingVertical: 10,
    borderWidth: 1,
    borderColor: '#E6ECF5',
  },
  actionIcon: { width: 26, height: 26, borderRadius: 9, alignItems: 'center', justifyContent: 'center' },
  actionTxt: { fontSize: 12.5, fontWeight: '800', color: '#0F172A' },

  // cards
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 22,
    padding: 16,
    borderWidth: 1,
    borderColor: '#E6ECF5',
  },
  secHead: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 6 },
  secIcon: { width: 26, height: 26, borderRadius: 9, alignItems: 'center', justifyContent: 'center' },
  secHeading: { fontSize: 14.5, fontWeight: '800', color: '#0F172A', letterSpacing: -0.2 },

  infoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#F1F5F9',
    gap: 12,
  },
  infoKey: { fontSize: 12, fontWeight: '600', color: COLORS.textMuted },
  infoVal: { fontSize: 12.5, fontWeight: '700', color: '#0F172A', flexShrink: 1, textAlign: 'right' },
  infoValLeft: { fontSize: 13, fontWeight: '800', color: '#0F172A', marginBottom: 2 },
  noDataTxt: { color: '#94A3B8', fontStyle: 'italic', fontWeight: '500' },

  logRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#F1F5F9',
  },
  logDateBox: {
    width: 36,
    height: 36,
    borderRadius: 12,
    backgroundColor: '#DBEAFE',
    alignItems: 'center',
    justifyContent: 'center',
  },
  netPay: { fontSize: 13, fontWeight: '800', color: BLUE },

  emptyWrap: { alignItems: 'center', paddingVertical: 22, gap: 6 },
  emptyNoData: { fontSize: 13, color: '#94A3B8', fontStyle: 'italic', textAlign: 'center' },

  // edit form
  label: { fontSize: 12, fontWeight: '700', color: '#334155', marginTop: 14, marginBottom: 6 },
  inputRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    borderWidth: 1.5,
    borderRadius: 14,
    paddingHorizontal: 12,
    height: 48,
  },
  input: { flex: 1, fontSize: 13.5, color: COLORS.text, fontWeight: '500' },
  chipWrap: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 2 },
  chip: {
    paddingHorizontal: 13,
    paddingVertical: 8,
    borderRadius: 12,
    backgroundColor: '#F1F5F9',
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  chipActive: { borderColor: 'transparent' },
  chipTxt: { fontSize: 12, fontWeight: '700', color: '#475569' },
  chipTxtActive: { color: '#FFFFFF' },

  // delete
  delBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: '#FEF2F2',
    borderRadius: 16,
    paddingVertical: 14,
    borderWidth: 1,
    borderColor: '#FECACA',
    marginTop: 4,
  },
  delTxt: { fontSize: 14, fontWeight: '800', color: COLORS.rose },
  sectionSelector: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    paddingHorizontal: 14,
    paddingVertical: 11,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  selectorIcon: {
    width: 34,
    height: 34,
    borderRadius: 10,
    backgroundColor: '#EFF6FF',
    alignItems: 'center',
    justifyContent: 'center',
  },
  selectorLbl: { fontSize: 9.5, fontWeight: '800', color: COLORS.textMuted, letterSpacing: 0.6 },
  selectorVal: { fontSize: 14, fontWeight: '800', color: '#0F172A', marginTop: 1 },
  selectorChevron: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: '#EFF6FF',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 999,
  },
  switchTxt: { fontSize: 11.5, fontWeight: '700', color: COLORS.royalBlue },
  secBackdrop: { flex: 1, backgroundColor: 'rgba(15,23,42,0.45)', justifyContent: 'flex-end' },
  secSheet: {
    backgroundColor: '#FFFFFF',
    borderTopLeftRadius: 26,
    borderTopRightRadius: 26,
    paddingHorizontal: 18,
    paddingTop: 10,
    paddingBottom: 26,
  },
  secHandle: {
    width: 40,
    height: 4,
    borderRadius: 2,
    backgroundColor: '#CBD5E1',
    alignSelf: 'center',
    marginBottom: 14,
  },
  secSheetTitle: { fontSize: 17, fontWeight: '800', color: '#0F172A', marginBottom: 12 },
  secOptRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    padding: 12,
    borderRadius: 14,
    marginBottom: 8,
    backgroundColor: '#F8FAFC',
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  secOptRowActive: { backgroundColor: '#EFF6FF', borderColor: COLORS.royalBlue },
  secOptIcon: {
    width: 36,
    height: 36,
    borderRadius: 11,
    backgroundColor: '#DBEAFE',
    alignItems: 'center',
    justifyContent: 'center',
  },
  secOptIconActive: { backgroundColor: COLORS.royalBlue },
  secOptTitle: { fontSize: 14, fontWeight: '700', color: '#0F172A' },
  secOptSub: { fontSize: 11, color: COLORS.textMuted, marginTop: 1 },
});