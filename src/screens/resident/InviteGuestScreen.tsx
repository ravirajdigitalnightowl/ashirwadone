// src/screens/resident/InviteGuestScreen.tsx
import React, { useState, useContext } from 'react';
import {
  View,
  Text,
  SafeAreaView,
  TouchableOpacity,
  TextInput,
  StyleSheet,
  ScrollView,
  Modal,
  Platform,
  ActivityIndicator,
  Alert,
  KeyboardAvoidingView,
} from 'react-native';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import { ThemeContext } from '../../context/ThemeContext';
import { ThemeColors } from '../../theme/colors';
import { useInviteVisitor } from '../../hooks/useVisitor';

const NAME_MIN = 2;
const NAME_MAX = 255;
const PURPOSE_MAX = 150;
const VEHICLE_MAX = 20;

const VISITOR_TYPES = ['Guest', 'Delivery', 'Cab', 'Service', 'Other'];

const InviteGuestScreen = ({ navigation }: any) => {
  const { theme } = useContext(ThemeContext);
  const styles = getStyles(theme);

  // State for form data
  const [formData, setFormData] = useState({
    visitorType: 'Guest',
    purpose: '',
    phone: '',
    vehicleNo: '',
  });

  // States for Multiple Names (Chips)
  const [namesList, setNamesList] = useState<string[]>([]);
  const [currentName, setCurrentName] = useState('');

  const [generatedPasscode, setGeneratedPasscode] = useState<string | null>(null);
  const [invitedGuestsLabel, setInvitedGuestsLabel] = useState('');

  const { mutate: inviteVisitor, isPending } = useInviteVisitor((data) => {
    setGeneratedPasscode(data.data.passcode);
  });

  // Name Add
  const handleAddName = () => {
    const trimmed = currentName.trim();
    if (!trimmed) return;

    const candidateNames = [...namesList, trimmed].join(', ');
    if (candidateNames.length > NAME_MAX) {
      Alert.alert(
        'Character Limit Reached',
        `Combined guest names cannot exceed ${NAME_MAX} characters.`
      );
      return;
    }

    setNamesList([...namesList, trimmed]);
    setCurrentName('');
  };

  // Name Remove
  const handleRemoveName = (index: number) => {
    setNamesList(namesList.filter((_, i) => i !== index));
  };

  // Name Edit
  const handleEditName = (index: number) => {
    setCurrentName(namesList[index]);
    setNamesList(namesList.filter((_, i) => i !== index));
  };

  const handleInvite = () => {
    const finalNames = [...namesList];
    if (currentName.trim() !== '') {
      finalNames.push(currentName.trim());
    }

    const nameString = finalNames.join(', ').trim();

    if (!nameString) {
      Alert.alert('Missing Info', 'Please enter at least one guest name.');
      return;
    }

    if (nameString.length < NAME_MIN) {
      Alert.alert(
        'Invalid Name',
        `Visitor name must be at least ${NAME_MIN} characters long.`
      );
      return;
    }

    if (nameString.length > NAME_MAX) {
      Alert.alert(
        'Names Too Long',
        `Visitor names cannot exceed ${NAME_MAX} characters.`
      );
      return;
    }

    const trimmedPurpose = formData.purpose.trim();
    const trimmedPhone = formData.phone.trim();
    const trimmedVehicleNo = formData.vehicleNo.trim().toUpperCase();

    if (trimmedPurpose.length > PURPOSE_MAX) {
      Alert.alert('Purpose Too Long', `Purpose cannot exceed ${PURPOSE_MAX} characters.`);
      return;
    }

    // Phone optional hai, par agar enter kiya hai toh backend minlength: 10 & maxlength: 15 check hoga
    if (trimmedPhone.length > 0 && !/^\d{10,15}$/.test(trimmedPhone)) {
      Alert.alert('Invalid Phone', 'Please enter a valid 10 to 15 digit phone number.');
      return;
    }

    if (trimmedVehicleNo.length > VEHICLE_MAX) {
      Alert.alert(
        'Invalid Vehicle Number',
        `Vehicle number cannot exceed ${VEHICLE_MAX} characters.`
      );
      return;
    }

    // Khali optional fields ko payload se omit karo taaki Mongoose minlength validation fail na ho
    const payload: {
      name: string;
      visitorType: string;
      purpose?: string;
      phone?: string;
      vehicleNo?: string;
    } = {
      name: nameString,
      visitorType: formData.visitorType,
    };

    if (trimmedPurpose) payload.purpose = trimmedPurpose;
    if (trimmedPhone) payload.phone = trimmedPhone;
    if (trimmedVehicleNo) payload.vehicleNo = trimmedVehicleNo;

    setInvitedGuestsLabel(finalNames.length > 1 ? 'your guests' : finalNames[0]);
    inviteVisitor(payload);
  };

  const hasAtLeastOneName = namesList.length > 0 || currentName.trim().length > 0;

  return (
    <SafeAreaView style={styles.container}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        style={{ flex: 1 }}
      >
        <View style={styles.header}>
          <TouchableOpacity
            onPress={() => navigation.goBack()}
            style={styles.backBtn}
            disabled={isPending}
          >
            <MaterialCommunityIcons name="arrow-left" size={28} color={theme.textMain} />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Pre-Approve Entry</Text>
        </View>

        <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
          <Text style={styles.infoText}>
            Generate a 6-digit passcode for your guest. They can show this at the main gate for
            instant entry without any calls.
          </Text>

          <Text style={styles.sectionLabel}>Visitor Type *</Text>
          <View style={styles.chipContainer}>
            {VISITOR_TYPES.map((type) => (
              <TouchableOpacity
                key={type}
                style={[
                  styles.typeChip,
                  formData.visitorType === type && {
                    backgroundColor: theme.primary,
                    borderColor: theme.primary,
                  },
                ]}
                onPress={() => setFormData({ ...formData, visitorType: type })}
                disabled={isPending}
              >
                <Text
                  style={[
                    styles.typeChipText,
                    formData.visitorType === type && { color: '#FFF' },
                  ]}
                >
                  {type}
                </Text>
              </TouchableOpacity>
            ))}
          </View>

          {/* Multiple Names Tags / Chips (Mandatory: 2–255 chars total) */}
          <Text style={styles.sectionLabel}>Guest Names *</Text>

          {namesList.length > 0 && (
            <View style={styles.namesWrapper}>
              {namesList.map((name, index) => (
                <View key={index} style={styles.nameChip}>
                  <TouchableOpacity
                    onPress={() => handleEditName(index)}
                    activeOpacity={0.6}
                    disabled={isPending}
                  >
                    <Text style={styles.nameChipText}>{name}</Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    onPress={() => handleRemoveName(index)}
                    style={styles.removeIcon}
                    disabled={isPending}
                  >
                    <MaterialCommunityIcons name="close" size={16} color={theme.primary} />
                  </TouchableOpacity>
                </View>
              ))}
            </View>
          )}

          <View style={[styles.inputContainer, styles.nameInputRow]}>
            <TextInput
              style={[styles.input, { flex: 1 }]}
              placeholder="Enter guest name (tap + for multiple)"
              placeholderTextColor={theme.textMuted}
              value={currentName}
              onChangeText={setCurrentName}
              onSubmitEditing={handleAddName}
              returnKeyType="done"
              maxLength={NAME_MAX}
              editable={!isPending}
            />
            <TouchableOpacity
              style={styles.addNameBtn}
              onPress={handleAddName}
              disabled={isPending}
            >
              <MaterialCommunityIcons name="plus" size={24} color={theme.primary} />
            </TouchableOpacity>
          </View>

          {/* Additional Details (All Optional) */}
          <Text style={styles.sectionLabel}>Additional Details (Optional)</Text>

          <View style={styles.inputContainer}>
            <TextInput
              style={styles.input}
              placeholder="Purpose of visit (Optional)"
              placeholderTextColor={theme.textMuted}
              value={formData.purpose}
              onChangeText={(t) => setFormData({ ...formData, purpose: t })}
              maxLength={PURPOSE_MAX}
              editable={!isPending}
            />
          </View>

          <View style={styles.inputContainer}>
            <TextInput
              style={styles.input}
              placeholder="Phone Number (Optional)"
              placeholderTextColor={theme.textMuted}
              keyboardType="phone-pad"
              value={formData.phone}
              onChangeText={(t) => setFormData({ ...formData, phone: t })}
              maxLength={15}
              editable={!isPending}
            />
          </View>

          <View style={styles.inputContainer}>
            <TextInput
              style={styles.input}
              placeholder="Vehicle No (Optional)"
              placeholderTextColor={theme.textMuted}
              autoCapitalize="characters"
              value={formData.vehicleNo}
              onChangeText={(t) => setFormData({ ...formData, vehicleNo: t })}
              maxLength={VEHICLE_MAX}
              editable={!isPending}
            />
          </View>
        </ScrollView>

        <View style={styles.footer}>
          <TouchableOpacity
            style={[styles.submitBtn, (!hasAtLeastOneName || isPending) && { opacity: 0.6 }]}
            onPress={handleInvite}
            disabled={isPending || !hasAtLeastOneName}
          >
            {isPending ? (
              <ActivityIndicator color="#FFF" />
            ) : (
              <Text style={styles.submitBtnText}>GENERATE PASSCODE</Text>
            )}
          </TouchableOpacity>
        </View>

        {/* SUCCESS MODAL SHOWING PASSCODE */}
        <Modal visible={!!generatedPasscode} transparent animationType="slide">
          <View style={styles.modalOverlay}>
            <View style={styles.modalContent}>
              <View style={styles.successIconBox}>
                <MaterialCommunityIcons
                  name="check-decagram"
                  size={60}
                  color={theme.status.resolved}
                />
              </View>
              <Text style={styles.modalTitle}>Invite Created!</Text>

              <Text style={styles.modalSub}>Share this code with {invitedGuestsLabel}</Text>

              <View style={styles.passcodeBox}>
                <Text style={styles.passcodeText}>{generatedPasscode}</Text>
              </View>

              <TouchableOpacity
                style={styles.doneBtn}
                onPress={() => {
                  setGeneratedPasscode(null);
                  navigation.goBack();
                }}
              >
                <Text style={styles.doneBtnText}>DONE</Text>
              </TouchableOpacity>
            </View>
          </View>
        </Modal>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
};

const getStyles = (theme: ThemeColors) =>
  StyleSheet.create({
    container: { flex: 1, backgroundColor: theme.background },
    header: {
      padding: 24,
      paddingTop: Platform.OS === 'ios' ? 20 : 40,
      flexDirection: 'row',
      alignItems: 'center',
      backgroundColor: theme.surface,
      borderBottomWidth: 1,
      borderBottomColor: theme.border,
    },
    backBtn: { marginRight: 16 },
    headerTitle: { fontSize: 22, fontWeight: '800', color: theme.textMain },
    content: { padding: 20 },
    infoText: {
      fontSize: 14,
      color: theme.textMuted,
      lineHeight: 22,
      marginBottom: 24,
      backgroundColor: theme.primaryLight + '20',
      padding: 16,
      borderRadius: 12,
      borderWidth: 1,
      borderColor: theme.primaryLight,
    },
    sectionLabel: {
      fontSize: 13,
      fontWeight: '700',
      color: theme.textMuted,
      textTransform: 'uppercase',
      marginBottom: 10,
      marginTop: 10,
    },

    inputContainer: {
      backgroundColor: theme.surface,
      borderRadius: 12,
      borderWidth: 1,
      borderColor: theme.border,
      marginBottom: 16,
      paddingHorizontal: 16,
    },
    input: { paddingVertical: 14, fontSize: 16, color: theme.textMain },

    chipContainer: { flexDirection: 'row', flexWrap: 'wrap', marginBottom: 20 },
    typeChip: {
      backgroundColor: theme.surface,
      borderWidth: 1,
      borderColor: theme.border,
      paddingVertical: 10,
      paddingHorizontal: 16,
      borderRadius: 20,
      marginRight: 10,
      marginBottom: 10,
    },
    typeChipText: { fontSize: 14, fontWeight: '600', color: theme.textMuted },

    // NAMES CHIP STYLES
    namesWrapper: { flexDirection: 'row', flexWrap: 'wrap', marginBottom: 10 },
    nameChip: {
      flexDirection: 'row',
      alignItems: 'center',
      backgroundColor: theme.primaryLight || '#EEF2FF',
      borderWidth: 1,
      borderColor: theme.primary,
      borderRadius: 20,
      paddingVertical: 8,
      paddingHorizontal: 14,
      marginRight: 8,
      marginBottom: 8,
    },
    nameChipText: { color: theme.primary, fontSize: 14, fontWeight: 'bold', marginRight: 6 },
    removeIcon: { padding: 2, backgroundColor: '#FFF', borderRadius: 10 },

    nameInputRow: { flexDirection: 'row', alignItems: 'center', paddingRight: 6 },
    addNameBtn: { padding: 8, borderRadius: 50, backgroundColor: theme.primaryLight || '#EEF2FF' },

    footer: {
      padding: 20,
      backgroundColor: theme.surface,
      borderTopWidth: 1,
      borderTopColor: theme.border,
    },
    submitBtn: {
      backgroundColor: theme.primary,
      padding: 18,
      borderRadius: 12,
      alignItems: 'center',
    },
    submitBtnText: { color: '#FFF', fontWeight: 'bold', fontSize: 16, letterSpacing: 0.5 },

    // Modal Styles
    modalOverlay: {
      flex: 1,
      backgroundColor: 'rgba(0,0,0,0.6)',
      justifyContent: 'center',
      alignItems: 'center',
      padding: 20,
    },
    modalContent: {
      backgroundColor: theme.surface,
      width: '100%',
      borderRadius: 24,
      padding: 24,
      alignItems: 'center',
      elevation: 10,
    },
    successIconBox: { marginBottom: 16 },
    modalTitle: { fontSize: 24, fontWeight: '800', color: theme.textMain, marginBottom: 8 },
    modalSub: { fontSize: 15, color: theme.textMuted, marginBottom: 24 },
    passcodeBox: {
      backgroundColor: theme.background,
      paddingVertical: 20,
      paddingHorizontal: 40,
      borderRadius: 16,
      borderWidth: 2,
      borderColor: theme.primary,
      borderStyle: 'dashed',
      marginBottom: 24,
    },
    passcodeText: { fontSize: 40, fontWeight: '900', color: theme.primary, letterSpacing: 8 },
    doneBtn: {
      backgroundColor: theme.textMain,
      width: '100%',
      padding: 16,
      borderRadius: 12,
      alignItems: 'center',
    },
    doneBtnText: { color: theme.background, fontWeight: 'bold', fontSize: 16 },
  });

export default InviteGuestScreen;