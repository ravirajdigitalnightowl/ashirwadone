import React, { useState, useEffect, useContext, useRef } from 'react';
import {
  View, Text, Modal, TouchableOpacity, ScrollView, StyleSheet
} from 'react-native';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import { ThemeContext } from '../context/ThemeContext';
import { ThemeColors } from '../theme/colors';

interface CustomTimePickerModalProps {
  visible: boolean;
  title?: string;
  initialTime?: string; // e.g. "09:00 AM"
  onClose: () => void;
  onConfirm: (formattedTime: string) => void;
}

const HOURS = Array.from({ length: 12 }, (_, i) => String(i + 1).padStart(2, '0'));
const MINUTES = Array.from({ length: 60 }, (_, i) => String(i).padStart(2, '0'));
const QUICK_PRESETS = ['06:00 AM', '09:00 AM', '02:00 PM', '06:00 PM', '10:00 PM'];

const ITEM_HEIGHT = 44;

const CustomTimePickerModal: React.FC<CustomTimePickerModalProps> = ({
  visible,
  title = 'Select Shift Time',
  initialTime = '09:00 AM',
  onClose,
  onConfirm,
}) => {
  const { theme } = useContext(ThemeContext);
  const styles = getStyles(theme);

  const [selectedHour, setSelectedHour] = useState('09');
  const [selectedMinute, setSelectedMinute] = useState('00');
  const [selectedPeriod, setSelectedPeriod] = useState<'AM' | 'PM'>('AM');

  const hourScrollRef = useRef<ScrollView>(null);
  const minuteScrollRef = useRef<ScrollView>(null);

  // Modal khulte hi initialTime ko parse karke list ko us position par scroll karein
  useEffect(() => {
    if (!visible) return;

    const match = initialTime?.trim().match(/^(\d{1,2})\s*:\s*(\d{2})\s*(AM|PM)$/i);
    const hr = match ? match[1].padStart(2, '0') : '09';
    const min = match ? match[2].padStart(2, '0') : '00';
    const per = (match ? match[3].toUpperCase() : 'AM') as 'AM' | 'PM';

    setSelectedHour(hr);
    setSelectedMinute(min);
    setSelectedPeriod(per);

    setTimeout(() => {
      const hrIndex = HOURS.indexOf(hr);
      const minIndex = MINUTES.indexOf(min);
      if (hrIndex >= 0) {
        hourScrollRef.current?.scrollTo({ y: Math.max(0, hrIndex - 1) * ITEM_HEIGHT, animated: false });
      }
      if (minIndex >= 0) {
        minuteScrollRef.current?.scrollTo({ y: Math.max(0, minIndex - 1) * ITEM_HEIGHT, animated: false });
      }
    }, 50);
  }, [visible, initialTime]);

  const applyPreset = (preset: string) => {
    const [time, period] = preset.split(' ');
    const [hr, min] = time.split(':');
    setSelectedHour(hr);
    setSelectedMinute(min);
    setSelectedPeriod(period as 'AM' | 'PM');

    const hrIndex = HOURS.indexOf(hr);
    const minIndex = MINUTES.indexOf(min);
    hourScrollRef.current?.scrollTo({ y: Math.max(0, hrIndex - 1) * ITEM_HEIGHT, animated: true });
    minuteScrollRef.current?.scrollTo({ y: Math.max(0, minIndex - 1) * ITEM_HEIGHT, animated: true });
  };

  const handleConfirm = () => {
    onConfirm(`${selectedHour}:${selectedMinute} ${selectedPeriod}`);
    onClose();
  };

  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
      <View style={styles.overlay}>
        <View style={styles.modalCard}>
          
          {/* Header */}
          <View style={styles.header}>
            <View style={styles.headerLeft}>
              <View style={styles.iconCircle}>
                <MaterialCommunityIcons name="clock-outline" size={22} color={theme.primary} />
              </View>
              <Text style={styles.title}>{title}</Text>
            </View>
            <TouchableOpacity onPress={onClose} style={styles.closeBtn}>
              <MaterialCommunityIcons name="close" size={22} color={theme.textMuted} />
            </TouchableOpacity>
          </View>

          {/* Live Selected Time Preview */}
          <View style={styles.previewBox}>
            <Text style={styles.previewTime}>
              {selectedHour}:{selectedMinute}
            </Text>
            <View style={styles.previewPeriodBadge}>
              <Text style={styles.previewPeriodText}>{selectedPeriod}</Text>
            </View>
          </View>

          {/* Quick Presets */}
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.presetRow}
          >
            {QUICK_PRESETS.map((preset) => {
              const isCurrent = `${selectedHour}:${selectedMinute} ${selectedPeriod}` === preset;
              return (
                <TouchableOpacity
                  key={preset}
                  style={[styles.presetChip, isCurrent && styles.presetChipActive]}
                  onPress={() => applyPreset(preset)}
                >
                  <Text style={[styles.presetText, isCurrent && styles.presetTextActive]}>
                    {preset}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </ScrollView>

          {/* 3-Column Selector (Hour : Minute | AM/PM) */}
          <View style={styles.pickerContainer}>
            {/* Hour Column */}
            <View style={styles.columnWrapper}>
              <Text style={styles.columnLabel}>HOUR</Text>
              <ScrollView
                ref={hourScrollRef}
                style={styles.scrollColumn}
                showsVerticalScrollIndicator={false}
                nestedScrollEnabled
              >
                {HOURS.map((hr) => {
                  const isSelected = hr === selectedHour;
                  return (
                    <TouchableOpacity
                      key={hr}
                      style={[styles.timeItem, isSelected && styles.timeItemSelected]}
                      onPress={() => setSelectedHour(hr)}
                    >
                      <Text style={[styles.timeItemText, isSelected && styles.timeItemTextSelected]}>
                        {hr}
                      </Text>
                    </TouchableOpacity>
                  );
                })}
              </ScrollView>
            </View>

            <Text style={styles.colonSeparator}>:</Text>

            {/* Minute Column */}
            <View style={styles.columnWrapper}>
              <Text style={styles.columnLabel}>MIN</Text>
              <ScrollView
                ref={minuteScrollRef}
                style={styles.scrollColumn}
                showsVerticalScrollIndicator={false}
                nestedScrollEnabled
              >
                {MINUTES.map((min) => {
                  const isSelected = min === selectedMinute;
                  return (
                    <TouchableOpacity
                      key={min}
                      style={[styles.timeItem, isSelected && styles.timeItemSelected]}
                      onPress={() => setSelectedMinute(min)}
                    >
                      <Text style={[styles.timeItemText, isSelected && styles.timeItemTextSelected]}>
                        {min}
                      </Text>
                    </TouchableOpacity>
                  );
                })}
              </ScrollView>
            </View>

            {/* AM / PM Column */}
            <View style={styles.periodColumn}>
              <Text style={styles.columnLabel}>PERIOD</Text>
              {(['AM', 'PM'] as const).map((period) => {
                const isSelected = selectedPeriod === period;
                return (
                  <TouchableOpacity
                    key={period}
                    style={[styles.periodBtn, isSelected && styles.periodBtnSelected]}
                    onPress={() => setSelectedPeriod(period)}
                  >
                    <Text style={[styles.periodBtnText, isSelected && styles.periodBtnTextSelected]}>
                      {period}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </View>
          </View>

          {/* Footer Action Buttons */}
          <View style={styles.footerRow}>
            <TouchableOpacity style={styles.cancelBtn} onPress={onClose} activeOpacity={0.8}>
              <Text style={styles.cancelBtnText}>Cancel</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.confirmBtn} onPress={handleConfirm} activeOpacity={0.8}>
              <MaterialCommunityIcons name="check" size={20} color="#FFFFFF" style={{ marginRight: 6 }} />
              <Text style={styles.confirmBtnText}>Set Time</Text>
            </TouchableOpacity>
          </View>

        </View>
      </View>
    </Modal>
  );
};

const getStyles = (theme: ThemeColors) =>
  StyleSheet.create({
    overlay: {
      flex: 1,
      backgroundColor: 'rgba(0,0,0,0.75)',
      justifyContent: 'center',
      alignItems: 'center',
      padding: 20,
    },
    modalCard: {
      width: '100%',
      backgroundColor: theme.surface,
      borderRadius: 24,
      padding: 20,
      borderWidth: 1,
      borderColor: theme.border,
      elevation: 10,
      shadowColor: theme.shadow,
      shadowOffset: { width: 0, height: 10 },
      shadowOpacity: 0.25,
      shadowRadius: 20,
    },
    header: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      marginBottom: 16,
    },
    headerLeft: {
      flexDirection: 'row',
      alignItems: 'center',
    },
    iconCircle: {
      width: 38,
      height: 38,
      borderRadius: 12,
      backgroundColor: theme.primaryLight,
      alignItems: 'center',
      justifyContent: 'center',
      marginRight: 10,
    },
    title: {
      fontSize: 18,
      fontWeight: '800',
      color: theme.textMain,
    },
    closeBtn: {
      padding: 4,
    },
    previewBox: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      backgroundColor: theme.background,
      paddingVertical: 14,
      borderRadius: 16,
      borderWidth: 1,
      borderColor: theme.border,
      marginBottom: 14,
    },
    previewTime: {
      fontSize: 32,
      fontWeight: '900',
      color: theme.textMain,
      letterSpacing: 1,
    },
    previewPeriodBadge: {
      backgroundColor: theme.primary,
      paddingHorizontal: 10,
      paddingVertical: 4,
      borderRadius: 8,
      marginLeft: 10,
    },
    previewPeriodText: {
      color: '#FFFFFF',
      fontSize: 14,
      fontWeight: '800',
    },
    presetRow: {
      paddingBottom: 14,
    },
    presetChip: {
      paddingHorizontal: 12,
      paddingVertical: 6,
      borderRadius: 20,
      backgroundColor: theme.background,
      borderWidth: 1,
      borderColor: theme.border,
      marginRight: 8,
    },
    presetChipActive: {
      backgroundColor: theme.primaryLight,
      borderColor: theme.primary,
    },
    presetText: {
      fontSize: 12,
      fontWeight: '700',
      color: theme.textMuted,
    },
    presetTextActive: {
      color: theme.primary,
    },
    pickerContainer: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      backgroundColor: theme.background,
      borderRadius: 16,
      padding: 12,
      borderWidth: 1,
      borderColor: theme.border,
      marginBottom: 20,
    },
    columnWrapper: {
      flex: 1,
      alignItems: 'center',
    },
    columnLabel: {
      fontSize: 11,
      fontWeight: '700',
      color: theme.textMuted,
      marginBottom: 8,
      letterSpacing: 0.5,
    },
    scrollColumn: {
      height: ITEM_HEIGHT * 3.5,
      width: '100%',
    },
    timeItem: {
      height: ITEM_HEIGHT,
      justifyContent: 'center',
      alignItems: 'center',
      borderRadius: 10,
      marginVertical: 2,
    },
    timeItemSelected: {
      backgroundColor: theme.primaryLight,
      borderWidth: 1,
      borderColor: theme.primary + '50',
    },
    timeItemText: {
      fontSize: 18,
      fontWeight: '600',
      color: theme.textMuted,
    },
    timeItemTextSelected: {
      fontSize: 20,
      fontWeight: '800',
      color: theme.primary,
    },
    colonSeparator: {
      fontSize: 24,
      fontWeight: '900',
      color: theme.textMain,
      marginHorizontal: 6,
      marginTop: 18,
    },
    periodColumn: {
      width: 72,
      alignItems: 'center',
      marginLeft: 10,
    },
    periodBtn: {
      width: '100%',
      paddingVertical: 14,
      borderRadius: 12,
      backgroundColor: theme.surface,
      borderWidth: 1,
      borderColor: theme.border,
      alignItems: 'center',
      marginBottom: 10,
    },
    periodBtnSelected: {
      backgroundColor: theme.primary,
      borderColor: theme.primary,
    },
    periodBtnText: {
      fontSize: 15,
      fontWeight: '800',
      color: theme.textMuted,
    },
    periodBtnTextSelected: {
      color: '#FFFFFF',
    },
    footerRow: {
      flexDirection: 'row',
      justifyContent: 'space-between',
    },
    cancelBtn: {
      flex: 0.45,
      paddingVertical: 14,
      borderRadius: 12,
      backgroundColor: theme.background,
      borderWidth: 1,
      borderColor: theme.border,
      alignItems: 'center',
    },
    cancelBtnText: {
      fontSize: 15,
      fontWeight: '700',
      color: theme.textMuted,
    },
    confirmBtn: {
      flex: 0.52,
      flexDirection: 'row',
      paddingVertical: 14,
      borderRadius: 12,
      backgroundColor: theme.primary,
      alignItems: 'center',
      justifyContent: 'center',
      elevation: 3,
      shadowColor: theme.primary,
      shadowOffset: { width: 0, height: 3 },
      shadowOpacity: 0.3,
      shadowRadius: 6,
    },
    confirmBtnText: {
      fontSize: 15,
      fontWeight: '800',
      color: '#FFFFFF',
    },
  });

export default CustomTimePickerModal;