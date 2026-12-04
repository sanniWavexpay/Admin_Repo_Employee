import React, { useEffect, useState } from 'react';
import {
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { useAuth } from '../context/AuthContext';
import { apiRequest } from '../api/client';
import { COLORS, SHADOWS } from '../theme/theme';

export const SideDrawerModal: React.FC<{
  visible: boolean;
  onClose: () => void;
  navigation: any;
  activeRoute?: string;
}> = ({ visible, onClose, navigation, activeRoute = 'HomeTab' }) => {
  const { user, selectedBranchId, setSelectedBranchId, logout } = useAuth();
  const [branches, setBranches] = useState<any[]>([]);
  const isSuperAdmin = user?.role === 'super_admin';
  const isAdmin = isSuperAdmin || user?.role === 'branch_admin';

  useEffect(() => {
    if (isSuperAdmin) {
      apiRequest('/branches')
        .then((res) => setBranches(Array.isArray(res?.data) ? res.data : []))
        .catch(() => {});
    }
  }, [isSuperAdmin]);

  const items: {
    label: string;
    icon: keyof typeof Ionicons.glyphMap;
    target: string;
    show: boolean;
  }[] = [
    { label: 'Home Dashboard', icon: 'home-outline', target: 'HomeTab', show: true },
    { label: 'Employees Directory', icon: 'people-outline', target: 'Employees', show: isAdmin },
    { label: 'Branches & Depts', icon: 'business-outline', target: 'Branches', show: isSuperAdmin },
    { label: 'GPS Attendance', icon: 'location-outline', target: 'AttendanceTab', show: true },
    { label: 'Regularization', icon: 'checkmark-circle-outline', target: 'Regularization', show: true },
    { label: 'Leaves & Quotas', icon: 'calendar-outline', target: 'LeavesTab', show: true },
    { label: 'Loans & 0% EMI', icon: 'wallet-outline', target: 'Loans', show: true },
    { label: isAdmin ? 'Payroll & LOP' : 'My Payslips', icon: 'cash-outline', target: 'Payroll', show: true },
    { label: 'Tasks & Teams', icon: 'checkbox-outline', target: 'Tasks', show: true },
    { label: 'Holiday Calendar', icon: 'sunny-outline', target: 'Holidays', show: true },
    { label: 'My Profile', icon: 'person-circle-outline', target: 'Profile', show: true },
    { label: isSuperAdmin ? 'Policies & Settings' : 'App Settings', icon: 'settings-outline', target: 'SettingsTab', show: true },
  ];

  const handleNav = (target: string) => {
    onClose();
    navigation.navigate(target);
  };

  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
      <View style={styles.backdrop}>
        <View style={[styles.drawer, SHADOWS.card3D]}>
          <View style={styles.profileRow}>
            <LinearGradient colors={['#2563EB', '#1E3A8A']} style={styles.avatar}>
              <Text style={styles.avatarText}>
                {String(user?.name || 'U').charAt(0).toUpperCase()}
              </Text>
            </LinearGradient>
            <View style={{ flex: 1 }}>
              <Text style={styles.userName} numberOfLines={1}>
                {user?.name || 'WorkSync User'}
              </Text>
              <Text style={styles.userRole}>
                {String(user?.role || 'employee').replace('_', ' ')} • {user?.branchName || 'HQ'}
              </Text>
            </View>
            <Pressable onPress={onClose} style={styles.closeBtn}>
              <Ionicons name="close" size={20} color={COLORS.textMuted} />
            </Pressable>
          </View>

          {isSuperAdmin && (
            <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.branchScroll}>
              <Pressable
                onPress={() => setSelectedBranchId('all')}
                style={[styles.branchChip, selectedBranchId === 'all' && styles.branchChipActive]}
              >
                <Ionicons
                  name="globe-outline"
                  size={13}
                  color={selectedBranchId === 'all' ? '#FFFFFF' : COLORS.royalBlue}
                />
                <Text
                  style={[
                    styles.branchChipText,
                    selectedBranchId === 'all' && styles.branchChipTextActive,
                  ]}
                >
                  All Branches
                </Text>
              </Pressable>
              {branches.map((b) => (
                <Pressable
                  key={b._id}
                  onPress={() => setSelectedBranchId(b._id)}
                  style={[styles.branchChip, selectedBranchId === b._id && styles.branchChipActive]}
                >
                  <Text
                    style={[
                      styles.branchChipText,
                      selectedBranchId === b._id && styles.branchChipTextActive,
                    ]}
                  >
                    {b.name}
                  </Text>
                </Pressable>
              ))}
            </ScrollView>
          )}

          <ScrollView style={{ flex: 1 }} showsVerticalScrollIndicator={false}>
            {items
              .filter((i) => i.show)
              .map((item) => {
                const active = activeRoute === item.target;
                return (
                  <Pressable
                    key={item.target}
                    onPress={() => handleNav(item.target)}
                    style={[styles.menuRow, active && styles.menuRowActive]}
                  >
                    <Ionicons
                      name={item.icon}
                      size={20}
                      color={active ? COLORS.royalBlue : '#475569'}
                    />
                    <Text style={[styles.menuText, active && styles.menuTextActive]}>
                      {item.label}
                    </Text>
                  </Pressable>
                );
              })}
          </ScrollView>

          <Pressable
            onPress={() => {
              onClose();
              logout();
            }}
            style={styles.logoutRow}
          >
            <Ionicons name="log-out-outline" size={20} color={COLORS.rose} />
            <Text style={styles.logoutText}>Logout</Text>
          </Pressable>
        </View>
        <Pressable style={{ flex: 1 }} onPress={onClose} />
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    flexDirection: 'row',
    backgroundColor: 'rgba(15, 23, 42, 0.45)',
  },
  drawer: {
    width: '80%',
    maxWidth: 312,
    backgroundColor: '#FFFFFF',
    paddingTop: 48,
    paddingHorizontal: 18,
    paddingBottom: 24,
    borderTopRightRadius: 28,
    borderBottomRightRadius: 28,
  },
  profileRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginBottom: 14,
  },
  avatar: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarText: { color: '#FFFFFF', fontSize: 18, fontWeight: '800' },
  userName: { fontSize: 15.5, fontWeight: '800', color: '#0F172A' },
  userRole: { fontSize: 11, color: COLORS.textMuted, textTransform: 'capitalize', marginTop: 2 },
  closeBtn: {
    width: 32,
    height: 32,
    borderRadius: 10,
    backgroundColor: '#F1F5F9',
    alignItems: 'center',
    justifyContent: 'center',
  },
  branchScroll: { maxHeight: 38, marginBottom: 12 },
  branchChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 11,
    paddingVertical: 6,
    borderRadius: 999,
    backgroundColor: '#EFF6FF',
    marginRight: 8,
  },
  branchChipActive: { backgroundColor: COLORS.royalBlue },
  branchChipText: { fontSize: 11, fontWeight: '700', color: COLORS.royalBlue },
  branchChipTextActive: { color: '#FFFFFF' },
  menuRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingVertical: 10,
    paddingHorizontal: 12,
    borderRadius: 12,
    marginBottom: 3,
  },
  menuRowActive: { backgroundColor: '#EFF6FF' },
  menuText: { fontSize: 13.5, fontWeight: '600', color: '#334155' },
  menuTextActive: { color: COLORS.royalBlue, fontWeight: '700' },
  logoutRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingVertical: 12,
    paddingHorizontal: 12,
    borderTopWidth: 1,
    borderTopColor: '#E2E8F0',
    marginTop: 8,
  },
  logoutText: { fontSize: 14, fontWeight: '700', color: COLORS.rose },
});
