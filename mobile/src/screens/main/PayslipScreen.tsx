import React from 'react';
import { Alert, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '../../context/AuthContext';
import { COLORS, SHADOWS } from '../../theme/theme';
import { GradientButton3D, StatusPill } from '../../components/UI3D';

export const PayslipScreen: React.FC<{ navigation: any; route?: any }> = ({ navigation, route }) => {
  const { user } = useAuth();
  const r = route?.params?.record || {};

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
  const net = Number(r.netPayable ?? r.netPay ?? Math.max(0, gross - pf - tds - emi - lop - manualDed));

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <View style={styles.header}>
        <Pressable onPress={() => navigation.goBack()} style={styles.backBtn}>
          <Ionicons name="arrow-back" size={22} color="#0F172A" />
        </Pressable>
        <Text style={styles.title}>Official Payslip</Text>
        <View style={{ width: 38 }} />
      </View>

      <ScrollView contentContainerStyle={styles.scroll}>
        <View style={[styles.sheet, SHADOWS.card3D]}>
          <View style={styles.compRow}>
            <View style={styles.logoBox}>
              <Ionicons name="business" size={20} color="#FFFFFF" />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.compName}>WorkSync Enterprise Pvt. Ltd.</Text>
              <Text style={styles.compSub}>Official Salary Statement • {r.monthYear || 'Cycle'}</Text>
            </View>
            <StatusPill
              label={r.paymentStatus || 'Processing'}
              bg={r.paymentStatus === 'Paid' ? COLORS.emeraldSoft : COLORS.amberSoft}
              color={r.paymentStatus === 'Paid' ? COLORS.emerald : COLORS.amber}
            />
          </View>

          <Text style={styles.empLabel}>Employee</Text>
          <Text style={styles.empName}>
            {r.name || r.employeeName || user?.name || 'Employee'} ({r.employeeCode || user?.employeeCode || 'EMP'})
          </Text>
          <Text style={styles.empMeta}>
            Paid Days: {r.paidDays ?? 0} / {r.totalWorkingDays ?? 30} • LOP Days: {r.lopDays ?? 0}
          </Text>

          <View style={styles.divider} />
          <Text style={styles.secHead}>EARNINGS</Text>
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
              <Text style={styles.lineVal}>₹{bonus.toLocaleString('en-IN')}</Text>
            </View>
          )}

          <View style={styles.divider} />
          <Text style={styles.secHead}>DEDUCTIONS</Text>
          <View style={styles.line}>
            <Text style={styles.lineLbl}>PF + TDS</Text>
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

          <View style={styles.divider} />

          <View style={styles.line}>
            <Text style={styles.totalLbl}>Total Net Pay</Text>
            <Text style={styles.totalVal}>₹{net.toLocaleString('en-IN')}</Text>
          </View>
        </View>

        <GradientButton3D
          title="Download A4 PDF"
          icon="download-outline"
          onPress={() =>
            Alert.alert('Official Payslip', 'A4 Payslip PDF is synced with WorkSync Payroll Ledger.')
          }
          style={{ marginTop: 18 }}
        />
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
  scroll: { padding: 18 },
  sheet: {
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    padding: 20,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  compRow: { flexDirection: 'row', alignItems: 'center', gap: 10, marginBottom: 16 },
  logoBox: {
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: COLORS.royalBlue,
    alignItems: 'center',
    justifyContent: 'center',
  },
  compName: { fontSize: 14.5, fontWeight: '800', color: '#0F172A' },
  compSub: { fontSize: 11, color: COLORS.textMuted },
  empLabel: { fontSize: 11, color: COLORS.textMuted, fontWeight: '600' },
  empName: { fontSize: 15, fontWeight: '800', color: '#0F172A', marginTop: 2 },
  empMeta: { fontSize: 11.5, color: COLORS.textMuted, marginTop: 3 },
  divider: { height: 1, backgroundColor: '#E2E8F0', marginVertical: 13 },
  secHead: { fontSize: 10.5, fontWeight: '800', color: COLORS.textMuted, letterSpacing: 0.7, marginBottom: 8 },
  line: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 9 },
  lineLbl: { fontSize: 13, color: '#475569', fontWeight: '600' },
  lineVal: { fontSize: 13, color: '#0F172A', fontWeight: '700' },
  totalLbl: { fontSize: 15, fontWeight: '800', color: '#0F172A' },
  totalVal: { fontSize: 17, fontWeight: '800', color: COLORS.royalBlue },
});
