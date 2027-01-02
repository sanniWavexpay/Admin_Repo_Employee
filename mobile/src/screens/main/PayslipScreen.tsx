import React, { useState } from 'react';
import { Pressable, ScrollView, Share, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '../../context/AuthContext';
import { COLORS, SHADOWS } from '../../theme/theme';
import { GradientButton3D, Icon3D, StatusPill } from '../../components/UI3D';
import { PrettyAlertModal, PrettyAlertState } from '../../components/PrettyAlertModal';

export const PayslipScreen: React.FC<{ navigation: any; route?: any }> = ({ navigation, route }) => {
  const { user } = useAuth();
  const r = route?.params?.record || {};
  const [alertModal, setAlertModal] = useState<PrettyAlertState>({ visible: false, title: '', message: '' });

  const basic = Number(r.basicSalary || 0);
  const hra = Number(r.hraAllowance || 0);
  const special = Number(r.specialAllowance || 0);
  const bonus = Number(r.overtimePay || 0) + Number(r.manualBonus || 0);
  const gross = basic + hra + special + bonus || Number(r.grossEarnings || 0);

  const pf = Number(r.pfDeduction || 0);
  const tds = Number(r.tdsDeduction || 0);
  const emi = Number(r.loanEmiDeduction || r.emiDeduction || 0);
  const lop = Number(r.lopDeduction || 0);
  const manualDed = Number(r.manualDeduction || 0);
  const totalDeductions = pf + tds + emi + lop + manualDed;
  const net = Number(r.netPayable ?? r.netPay ?? Math.max(0, gross - totalDeductions));
  const isPaid = r.paymentStatus === 'Paid';

  const empName = r.name || r.employeeName || user?.name || 'Employee';
  const empCode = r.employeeCode || user?.employeeCode || 'EMP';

  const handleShareSummary = async () => {
    try {
      await Share.share({
        title: `WorkSync Payslip - ${r.cycleMonth || r.monthYear || 'Cycle'}`,
        message: [
          `WorkSync Enterprise Pvt. Ltd.`,
          `Official Payslip (${r.cycleMonth || r.monthYear || 'Cycle'})`,
          `Employee: ${empName} (${empCode})`,
          `Gross Earnings: ₹${gross.toLocaleString('en-IN')}`,
          `Total Deductions: -₹${totalDeductions.toLocaleString('en-IN')}`,
          `Net Take-Home Pay: ₹${net.toLocaleString('en-IN')}`,
          `Status: ${r.paymentStatus || 'Processing'}`,
        ].join('\n'),
      });
    } catch {
      setAlertModal({
        visible: true,
        variant: 'info',
        title: 'Official Payslip',
        message: 'A4 Payslip PDF is synced with WorkSync Payroll Ledger.',
        confirmTone: 'primary',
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
          style={styles.headerBanner}
        >
          <View style={styles.headerRow}>
            <Pressable onPress={() => navigation.goBack()} style={styles.glassBtn}>
              <Ionicons name="arrow-back" size={20} color="#FFFFFF" />
            </Pressable>
            <View style={{ flex: 1, alignItems: 'center' }}>
              <Text style={styles.headerTitle}>Official Payslip</Text>
              <Text style={styles.headerSub}>{r.cycleMonth || r.monthYear || 'Salary Statement'}</Text>
            </View>
            <Pressable onPress={handleShareSummary} style={styles.glassBtn}>
              <Ionicons name="share-social-outline" size={19} color="#FFFFFF" />
            </Pressable>
          </View>
        </LinearGradient>
      </View>

      <ScrollView style={{ flex: 1, backgroundColor: '#D6E2F7' }} contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
        {/* Hero Net Pay Gradient Card */}
        <LinearGradient
          colors={['#0F2557', '#1E3A8A', '#2563EB']}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={[styles.heroCard, SHADOWS.card3D]}
        >
          <View style={styles.heroTop}>
            <View style={styles.logoBox}>
              <Icon3D name="receipt" size={28} fallbackColor="#FFFFFF" />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.compName}>WorkSync Enterprise Pvt. Ltd.</Text>
              <Text style={styles.compSub}>
                {empName} • {empCode}
              </Text>
            </View>
            <StatusPill
              label={r.paymentStatus || 'Processing'}
              bg={isPaid ? 'rgba(16, 185, 129, 0.22)' : 'rgba(245, 158, 11, 0.22)'}
              color={isPaid ? '#6EE7B7' : '#FDE68A'}
            />
          </View>

          <Text style={styles.netLabel}>NET TAKE-HOME PAY</Text>
          <Text style={styles.netAmount}>₹{net.toLocaleString('en-IN')}</Text>

          <View style={styles.metricsRow}>
            <View style={styles.metricBox}>
              <Text style={styles.metricVal}>{r.paidDays ?? 0}</Text>
              <Text style={styles.metricLbl}>Paid Days</Text>
            </View>
            <View style={styles.metricDivider} />
            <View style={styles.metricBox}>
              <Text style={styles.metricVal}>{r.basisDays ?? r.totalWorkingDays ?? 30}</Text>
              <Text style={styles.metricLbl}>Cycle Days</Text>
            </View>
            <View style={styles.metricDivider} />
            <View style={styles.metricBox}>
              <Text style={[styles.metricVal, Number(r.lopDays || 0) > 0 && { color: '#FDA4AF' }]}>
                {r.lopDays ?? 0}
              </Text>
              <Text style={styles.metricLbl}>LOP Days</Text>
            </View>
          </View>
        </LinearGradient>

        {/* Earnings Card */}
        <View style={[styles.sectionCard, SHADOWS.soft]}>
          <View style={styles.secHeader}>
            <View style={[styles.secIcon, { backgroundColor: COLORS.emeraldSoft }]}>
              <Ionicons name="trending-up" size={16} color={COLORS.emerald} />
            </View>
            <Text style={styles.secHead}>EARNINGS BREAKDOWN</Text>
            <Text style={[styles.secTotal, { color: COLORS.emerald }]}>
              +₹{gross.toLocaleString('en-IN')}
            </Text>
          </View>

          <View style={styles.line}>
            <Text style={styles.lineLbl}>Basic Salary</Text>
            <Text style={styles.lineVal}>₹{basic.toLocaleString('en-IN')}</Text>
          </View>
          <View style={styles.line}>
            <Text style={styles.lineLbl}>HRA Allowance</Text>
            <Text style={styles.lineVal}>₹{hra.toLocaleString('en-IN')}</Text>
          </View>
          <View style={styles.line}>
            <Text style={styles.lineLbl}>Special Allowance</Text>
            <Text style={styles.lineVal}>₹{special.toLocaleString('en-IN')}</Text>
          </View>
          {bonus > 0 && (
            <View style={styles.line}>
              <Text style={styles.lineLbl}>Overtime &amp; Bonus</Text>
              <Text style={[styles.lineVal, { color: COLORS.emerald }]}>
                +₹{bonus.toLocaleString('en-IN')}
              </Text>
            </View>
          )}
        </View>

        {/* Deductions Card */}
        <View style={[styles.sectionCard, SHADOWS.soft]}>
          <View style={styles.secHeader}>
            <View style={[styles.secIcon, { backgroundColor: COLORS.roseSoft }]}>
              <Ionicons name="trending-down" size={16} color={COLORS.rose} />
            </View>
            <Text style={styles.secHead}>DEDUCTIONS &amp; RECOVERIES</Text>
            <Text style={[styles.secTotal, { color: COLORS.rose }]}>
              -₹{totalDeductions.toLocaleString('en-IN')}
            </Text>
          </View>

          <View style={styles.line}>
            <Text style={styles.lineLbl}>PF + TDS Statutory</Text>
            <Text style={styles.lineVal}>-₹{(pf + tds).toLocaleString('en-IN')}</Text>
          </View>
          <View style={styles.line}>
            <Text style={styles.lineLbl}>Loan EMI Recovery</Text>
            <Text style={styles.lineVal}>-₹{emi.toLocaleString('en-IN')}</Text>
          </View>
          <View style={styles.line}>
            <Text style={styles.lineLbl}>LOP Deduction ({r.lopDays ?? 0}d)</Text>
            <Text style={[styles.lineVal, { color: COLORS.rose }]}>
              -₹{lop.toLocaleString('en-IN')}
            </Text>
          </View>
          {manualDed > 0 && (
            <View style={styles.line}>
              <Text style={styles.lineLbl}>Other Deductions</Text>
              <Text style={styles.lineVal}>-₹{manualDed.toLocaleString('en-IN')}</Text>
            </View>
          )}
        </View>

        <GradientButton3D
          title="Share / Export Payslip"
          icon="download-outline"
          onPress={handleShareSummary}
          style={{ marginTop: 6, marginBottom: 20 }}
        />
      </ScrollView>

      <PrettyAlertModal
        {...alertModal}
        onClose={() => setAlertModal((prev) => ({ ...prev, visible: false }))}
      />
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: '#050F2E' },
  headerBanner: {
    paddingTop: 10,
    paddingBottom: 16,
    paddingHorizontal: 16,
    borderBottomLeftRadius: 26,
    borderBottomRightRadius: 26,
    overflow: 'hidden',
  },
  headerRow: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  glassBtn: {
    width: 40,
    height: 40,
    borderRadius: 13,
    backgroundColor: 'rgba(255,255,255,0.16)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.26)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerTitle: { fontSize: 17, fontWeight: '800', color: '#FFFFFF' },
  headerSub: { fontSize: 11.5, color: '#BFDBFE', fontWeight: '600', marginTop: 1 },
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
  backBtn: {
    width: 38,
    height: 38,
    borderRadius: 12,
    backgroundColor: '#F8FAFC',
    alignItems: 'center',
    justifyContent: 'center',
  },
  title: { fontSize: 17, fontWeight: '800', color: '#0F172A' },
  subTitle: { fontSize: 11.5, color: COLORS.textMuted, fontWeight: '600' },
  scroll: { padding: 16, gap: 14 },
  heroCard: { borderRadius: 24, padding: 20 },
  heroTop: { flexDirection: 'row', alignItems: 'center', gap: 10, marginBottom: 18 },
  logoBox: {
    width: 40,
    height: 40,
    borderRadius: 13,
    backgroundColor: 'rgba(255,255,255,0.16)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  compName: { fontSize: 13.5, fontWeight: '800', color: '#FFFFFF' },
  compSub: { fontSize: 11.5, color: '#BFDBFE', marginTop: 1 },
  netLabel: { fontSize: 11, fontWeight: '700', color: '#93C5FD', letterSpacing: 1 },
  netAmount: { fontSize: 32, fontWeight: '900', color: '#FFFFFF', marginTop: 2, marginBottom: 16 },
  metricsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255,255,255,0.12)',
    borderRadius: 16,
    paddingVertical: 11,
    paddingHorizontal: 12,
  },
  metricBox: { flex: 1, alignItems: 'center' },
  metricVal: { fontSize: 16, fontWeight: '800', color: '#FFFFFF' },
  metricLbl: { fontSize: 10.5, color: '#BFDBFE', marginTop: 2, fontWeight: '600' },
  metricDivider: { width: 1, height: 26, backgroundColor: 'rgba(255,255,255,0.2)' },
  sectionCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    padding: 18,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  secHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 14,
    paddingBottom: 10,
    borderBottomWidth: 1,
    borderBottomColor: '#F1F5F9',
  },
  secIcon: { width: 30, height: 30, borderRadius: 10, alignItems: 'center', justifyContent: 'center' },
  secHead: { flex: 1, fontSize: 11, fontWeight: '800', color: '#64748B', letterSpacing: 0.7 },
  secTotal: { fontSize: 14, fontWeight: '800' },
  line: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 10 },
  lineLbl: { fontSize: 13.5, color: '#475569', fontWeight: '600' },
  lineVal: { fontSize: 13.5, color: '#0F172A', fontWeight: '700' },
});
