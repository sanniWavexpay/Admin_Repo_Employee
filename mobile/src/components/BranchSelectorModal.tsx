import React from 'react';
import { Modal, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { COLORS, SHADOWS } from '../theme/theme';

export const BranchSelectorModal: React.FC<{
  visible: boolean;
  onClose: () => void;
  branches: any[];
  selectedBranchId: string;
  onSelect: (id: string) => void;
}> = ({ visible, onClose, branches, selectedBranchId, onSelect }) => {
  const options = [{ _id: 'all', name: 'All Branches', city: 'Global View' }, ...branches];

  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
      <Pressable style={styles.backdrop} onPress={onClose}>
        <Pressable style={[styles.sheet, SHADOWS.card3D]} onPress={() => {}}>
          <View style={styles.handle} />
          <View style={styles.headRow}>
            <Text style={styles.title}>Select Branch</Text>
            <Pressable onPress={onClose} style={styles.closeBtn}>
              <Ionicons name="close" size={18} color={COLORS.textMuted} />
            </Pressable>
          </View>

          <ScrollView style={{ maxHeight: 320 }} showsVerticalScrollIndicator={false}>
            {options.map((b) => {
              const active = selectedBranchId === b._id;
              return (
                <Pressable
                  key={b._id}
                  onPress={() => {
                    onSelect(b._id);
                    onClose();
                  }}
                  style={[styles.row, active && styles.rowActive]}
                >
                  <View style={[styles.iconBox, active && styles.iconBoxActive]}>
                    <Ionicons
                      name={b._id === 'all' ? 'globe-outline' : 'business'}
                      size={18}
                      color={active ? '#FFFFFF' : COLORS.royalBlue}
                    />
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text style={[styles.name, active && styles.nameActive]}>{b.name}</Text>
                    <Text style={styles.sub}>
                      {b._id === 'all'
                        ? 'Combined data across all branches'
                        : `${b.city || b.code || 'Branch'} • ${b.coordinates?.radiusMeters ?? b.geofenceRadius ?? 150}m geofence`}
                    </Text>
                  </View>
                  {active && <Ionicons name="checkmark-circle" size={20} color={COLORS.royalBlue} />}
                </Pressable>
              );
            })}
          </ScrollView>
        </Pressable>
      </Pressable>
    </Modal>
  );
};

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(15, 23, 42, 0.45)',
    justifyContent: 'flex-end',
  },
  sheet: {
    backgroundColor: '#FFFFFF',
    borderTopLeftRadius: 26,
    borderTopRightRadius: 26,
    paddingHorizontal: 18,
    paddingTop: 10,
    paddingBottom: 26,
  },
  handle: {
    width: 40,
    height: 4,
    borderRadius: 2,
    backgroundColor: '#CBD5E1',
    alignSelf: 'center',
    marginBottom: 14,
  },
  headRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  title: { fontSize: 17, fontWeight: '800', color: '#0F172A' },
  closeBtn: {
    width: 30,
    height: 30,
    borderRadius: 10,
    backgroundColor: '#F1F5F9',
    alignItems: 'center',
    justifyContent: 'center',
  },
  row: {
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
  rowActive: {
    backgroundColor: '#EFF6FF',
    borderColor: COLORS.royalBlue,
  },
  iconBox: {
    width: 38,
    height: 38,
    borderRadius: 12,
    backgroundColor: '#DBEAFE',
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconBoxActive: { backgroundColor: COLORS.royalBlue },
  name: { fontSize: 14, fontWeight: '700', color: '#0F172A' },
  nameActive: { color: COLORS.navy },
  sub: { fontSize: 11, color: COLORS.textMuted, marginTop: 2 },
});

