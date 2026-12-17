// // src/screens/admin/AddWorkerScreen.tsx
import React, { useState, useContext } from 'react';
import {
  View,
  Text,
  SafeAreaView,
  ScrollView,
  TouchableOpacity,
  TextInput,
  StyleSheet,
  Platform,
  Alert,
  KeyboardAvoidingView,
  ActivityIndicator,
  Image,
} from 'react-native';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import { launchCamera, CameraOptions } from 'react-native-image-picker';
import { ThemeContext } from '../../context/ThemeContext';
import { ThemeColors, getCardElevation } from '../../theme/colors';
import CustomTimePickerModal from '../../components/CustomTimePickerModal';
import { useAddWorker, useDepartments } from '../../hooks/useAdmin';

const SHIFT_TIME_REGEX = /^(0?[1-9]|1[0-2]):[0-5][0-9]\s*(AM|PM)$/i;

const AddWorkerScreen = ({ navigation }: any) => {
  const { theme } = useContext(ThemeContext);
  const styles = getStyles(theme);

  const [formData, setFormData] = useState({
    name: '',
    phone: '',
    email: '',
    password: '',
    aadharNo: '',
    designation: '',
    shiftStart: '09:00 AM',
    shiftEnd: '06:00 PM',
  });
  const [selectedDept, setSelectedDept] = useState<string | null>(null);
  const [isPasswordVisible, setIsPasswordVisible] = useState(false);
  const [photo, setPhoto] = useState<any>(null);

  // Custom Time Picker State ('start' | 'end' | null)
  const [activeTimePicker, setActiveTimePicker] = useState<'start' | 'end' | null>(null);

  const { mutate: addWorker, isPending } = useAddWorker(() => navigation.goBack());

  const { data: deptData, isLoading: loadingDepts } = useDepartments();
  const activeDepartments = deptData?.data?.departments?.filter((d: any) => d.isActive) || [];

  const handleTakePhoto = () => {
    const options: CameraOptions = { mediaType: 'photo', quality: 0.6, cameraType: 'back' };
    launchCamera(options, (response) => {
      if (response.didCancel) return;
      if (response.errorCode) {
        Alert.alert('Camera Error', response.errorMessage || 'Failed to open camera');
        return;
      }
      if (response.assets && response.assets.length > 0) {
        setPhoto(response.assets[0]);
      }
    });
  };

  const handleRegister = () => {
    const trimmedName = formData.name.trim();
    const trimmedPhone = formData.phone.trim();
    const trimmedEmail = formData.email.trim().toLowerCase();
    const trimmedDesignation = formData.designation.trim();
    const trimmedAadhar = formData.aadharNo.trim();
    const trimmedDept = selectedDept?.trim() || '';
    const trimmedShiftStart = formData.shiftStart.trim().toUpperCase();
    const trimmedShiftEnd = formData.shiftEnd.trim().toUpperCase();
    const rawPassword = formData.password;

    // 1. All 6 Mandatory Fields Check (User.js WORKER schema)
    if (
      !trimmedName ||
      !trimmedPhone ||
      !trimmedEmail ||
      !trimmedDesignation ||
      !rawPassword ||
      !trimmedDept
    ) {
      Alert.alert(
        'Incomplete Fields',
        'Full Name, Mobile Number, Email, Designation, Initial Password, and Department are all required.'
      );
      return;
    }

    // 2. Phone Validation
    if (!/^\d{10,15}$/.test(trimmedPhone)) {
      Alert.alert('Invalid Mobile Number', 'Please enter a valid 10 to 15 digit mobile number.');
      return;
    }

    // 3. Email Validation
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(trimmedEmail)) {
      Alert.alert('Invalid Email', 'Please enter a valid email address.');
      return;
    }

    // 4. Password Validation (Backend minlength: 8)
    if (!rawPassword.trim()) {
      Alert.alert('Invalid Password', 'Password cannot contain only spaces.');
      return;
    }
    if (rawPassword.length < 8) {
      Alert.alert('Weak Password', 'Initial password must be at least 8 characters long.');
      return;
    }

    // 5. Optional Aadhar Validation (12 digits if provided)
    if (trimmedAadhar.length > 0 && !/^\d{12}$/.test(trimmedAadhar)) {
      Alert.alert('Invalid Aadhar Number', 'Aadhar number must be exactly 12 digits.');
      return;
    }

    // 6. Optional Shift Timings Format Validation (attendanceHelper.js expects HH:MM AM/PM)
    if (trimmedShiftStart && !SHIFT_TIME_REGEX.test(trimmedShiftStart)) {
      Alert.alert(
        'Invalid Shift Start Time',
        'Please enter shift start time in HH:MM AM/PM format (e.g. 09:00 AM).'
      );
      return;
    }
    if (trimmedShiftEnd && !SHIFT_TIME_REGEX.test(trimmedShiftEnd)) {
      Alert.alert(
        'Invalid Shift End Time',
        'Please enter shift end time in HH:MM AM/PM format (e.g. 06:00 PM).'
      );
      return;
    }

    const payload: any = {
      name: trimmedName,
      phone: trimmedPhone,
      email: trimmedEmail,
      designation: trimmedDesignation,
      password: rawPassword,
      department: trimmedDept,
      role: 'WORKER',
    };

    if (trimmedAadhar) payload.aadharNo = trimmedAadhar;
    if (trimmedShiftStart) payload.shiftStart = trimmedShiftStart;
    if (trimmedShiftEnd) payload.shiftEnd = trimmedShiftEnd;
    if (photo?.uri) payload.photoUrl = photo.uri;

    addWorker(payload);
  };

  return (
    <SafeAreaView style={styles.container}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        style={{ flex: 1 }}
      >
        <View style={styles.header}>
          <TouchableOpacity
            style={styles.backBtn}
            onPress={() => navigation.goBack()}
            disabled={isPending}
          >
            <MaterialCommunityIcons name="arrow-left" size={28} color={theme.textMain} />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Add New Staff</Text>
        </View>

        <ScrollView
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
        >
          {/* Staff Photo (Optional) */}
          <Text style={styles.sectionTitle}>Staff Photo (Optional)</Text>
          <TouchableOpacity
            style={styles.photoBtn}
            onPress={handleTakePhoto}
            disabled={isPending}
          >
            {photo ? (
              <Image source={{ uri: photo.uri }} style={styles.previewImage} />
            ) : (
              <>
                <MaterialCommunityIcons name="camera-plus" size={40} color={theme.primary} />
                <Text style={styles.photoText}>Capture Staff Photo</Text>
              </>
            )}
          </TouchableOpacity>

          <View style={styles.infoCard}>
            <MaterialCommunityIcons
              name="shield-key-outline"
              size={20}
              color={theme.primary}
              style={{ marginRight: 8 }}
            />
            <Text style={styles.infoText}>
              Set an initial password (minimum 8 characters) for the staff. Please share it with
              them manually so they can log in.
            </Text>
          </View>

          <View style={styles.formSection}>
            <Text style={styles.sectionTitle}>Personal Details</Text>

            {/* Full Name (Mandatory) */}
            <View style={styles.inputContainer}>
              <MaterialCommunityIcons
                name="account-outline"
                size={20}
                color={theme.iconMuted}
                style={styles.inputIcon}
              />
              <TextInput
                style={styles.input}
                placeholder="Full Name *"
                placeholderTextColor={theme.textMuted}
                autoCapitalize="words"
                value={formData.name}
                onChangeText={(text) => setFormData({ ...formData, name: text })}
                editable={!isPending}
              />
            </View>

            {/* Mobile Number (Mandatory) */}
            <View style={styles.inputContainer}>
              <MaterialCommunityIcons
                name="phone-outline"
                size={20}
                color={theme.iconMuted}
                style={styles.inputIcon}
              />
              <TextInput
                style={styles.input}
                placeholder="Mobile Number *"
                placeholderTextColor={theme.textMuted}
                keyboardType="phone-pad"
                maxLength={15}
                value={formData.phone}
                onChangeText={(text) => setFormData({ ...formData, phone: text })}
                editable={!isPending}
              />
            </View>

            {/* Email Address (Mandatory) */}
            <View style={styles.inputContainer}>
              <MaterialCommunityIcons
                name="email-outline"
                size={20}
                color={theme.iconMuted}
                style={styles.inputIcon}
              />
              <TextInput
                style={styles.input}
                placeholder="Email Address *"
                placeholderTextColor={theme.textMuted}
                keyboardType="email-address"
                autoCapitalize="none"
                value={formData.email}
                onChangeText={(text) => setFormData({ ...formData, email: text })}
                editable={!isPending}
              />
            </View>

            {/* Designation (Mandatory) */}
            <View style={styles.inputContainer}>
              <MaterialCommunityIcons
                name="badge-account-horizontal-outline"
                size={20}
                color={theme.iconMuted}
                style={styles.inputIcon}
              />
              <TextInput
                style={styles.input}
                placeholder="Designation (e.g. Plumber, Guard) *"
                placeholderTextColor={theme.textMuted}
                autoCapitalize="words"
                value={formData.designation}
                onChangeText={(text) => setFormData({ ...formData, designation: text })}
                editable={!isPending}
              />
            </View>

            {/* Initial Password (Mandatory, min 8 chars) */}
            <View style={styles.inputContainer}>
              <MaterialCommunityIcons
                name="lock-outline"
                size={20}
                color={theme.iconMuted}
                style={styles.inputIcon}
              />
              <TextInput
                style={styles.input}
                placeholder="Set Initial Password (Min 8 chars) *"
                placeholderTextColor={theme.textMuted}
                autoCapitalize="none"
                secureTextEntry={!isPasswordVisible}
                value={formData.password}
                onChangeText={(text) => setFormData({ ...formData, password: text })}
                editable={!isPending}
              />
              <TouchableOpacity
                onPress={() => setIsPasswordVisible(!isPasswordVisible)}
                style={{ padding: 8 }}
              >
                <MaterialCommunityIcons
                  name={isPasswordVisible ? 'eye-off-outline' : 'eye-outline'}
                  size={20}
                  color={theme.iconMuted}
                />
              </TouchableOpacity>
            </View>

            {/* Aadhar Number (Optional) */}
            <View style={styles.inputContainer}>
              <MaterialCommunityIcons
                name="card-account-details-outline"
                size={20}
                color={theme.iconMuted}
                style={styles.inputIcon}
              />
              <TextInput
                style={styles.input}
                placeholder="Aadhar Number (Optional)"
                placeholderTextColor={theme.textMuted}
                keyboardType="number-pad"
                maxLength={12}
                value={formData.aadharNo}
                onChangeText={(text) => setFormData({ ...formData, aadharNo: text })}
                editable={!isPending}
              />
            </View>
          </View>

          {/* Duty Shift Timings (Optional - Custom Time Picker Modal) */}
          <View style={styles.formSection}>
            <Text style={styles.sectionTitle}>Shift Timings (Optional)</Text>
            <View style={styles.timeRow}>
              <TouchableOpacity
                style={styles.timePickerBtn}
                onPress={() => setActiveTimePicker('start')}
                disabled={isPending}
                activeOpacity={0.75}
              >
                <View style={styles.timeIconBox}>
                  <MaterialCommunityIcons name="clock-in" size={18} color={theme.primary} />
                </View>
                <View>
                  <Text style={styles.timePickerLabel}>Start Time</Text>
                  <Text style={styles.timePickerValue}>{formData.shiftStart}</Text>
                </View>
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.timePickerBtn}
                onPress={() => setActiveTimePicker('end')}
                disabled={isPending}
                activeOpacity={0.75}
              >
                <View style={styles.timeIconBox}>
                  <MaterialCommunityIcons name="clock-out" size={18} color={theme.primary} />
                </View>
                <View>
                  <Text style={styles.timePickerLabel}>End Time</Text>
                  <Text style={styles.timePickerValue}>{formData.shiftEnd}</Text>
                </View>
              </TouchableOpacity>
            </View>
          </View>

          {/* Select Department (Mandatory) */}
          <View style={styles.deptSection}>
            <Text style={styles.sectionTitle}>Select Department *</Text>
            {loadingDepts ? (
              <ActivityIndicator
                color={theme.primary}
                style={{ alignSelf: 'flex-start', marginTop: 10 }}
              />
            ) : (
              <View style={styles.chipContainer}>
                {activeDepartments.map((dept: any) => {
                  const isSelected = selectedDept === dept.name;
                  return (
                    <TouchableOpacity
                      key={dept._id}
                      style={[
                        styles.chip,
                        isSelected && {
                          backgroundColor: theme.primary,
                          borderColor: theme.primary,
                        },
                      ]}
                      onPress={() => setSelectedDept(dept.name)}
                      activeOpacity={0.8}
                      disabled={isPending}
                    >
                      <Text style={[styles.chipText, isSelected && { color: '#FFFFFF' }]}>
                        {dept.name}
                      </Text>
                    </TouchableOpacity>
                  );
                })}
                {activeDepartments.length === 0 && (
                  <Text style={{ color: theme.textMuted, fontStyle: 'italic' }}>
                    No active departments found.
                  </Text>
                )}
              </View>
            )}
          </View>
        </ScrollView>

        <View style={styles.footer}>
          <TouchableOpacity
            style={[styles.submitBtn, isPending && { opacity: 0.7 }]}
            activeOpacity={0.8}
            onPress={handleRegister}
            disabled={isPending}
          >
            {isPending ? (
              <ActivityIndicator color="#FFF" />
            ) : (
              <>
                <MaterialCommunityIcons
                  name="account-plus-outline"
                  size={22}
                  color="#FFF"
                  style={{ marginRight: 8 }}
                />
                <Text style={styles.submitBtnText}>REGISTER STAFF</Text>
              </>
            )}
          </TouchableOpacity>
        </View>

        {/* Custom Theme-Matched Time Picker Modal */}
        <CustomTimePickerModal
          visible={activeTimePicker !== null}
          title={activeTimePicker === 'start' ? 'Select Shift Start Time' : 'Select Shift End Time'}
          initialTime={activeTimePicker === 'start' ? formData.shiftStart : formData.shiftEnd}
          onClose={() => setActiveTimePicker(null)}
          onConfirm={(selectedTime) => {
            setFormData((prev) => ({
              ...prev,
              [activeTimePicker === 'start' ? 'shiftStart' : 'shiftEnd']: selectedTime,
            }));
          }}
        />
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
};

const getStyles = (theme: ThemeColors) => {
  const cardElevation = getCardElevation(theme);

  return StyleSheet.create({
    container: { flex: 1, backgroundColor: theme.background },
    header: {
      padding: 24,
      paddingBottom: 16,
      flexDirection: 'row',
      alignItems: 'center',
      backgroundColor: theme.surface,
      borderBottomWidth: 1,
      borderBottomColor: theme.border,
      paddingTop: Platform.OS === 'ios' ? 20 : 40,
    },
    backBtn: { marginRight: 16 },
    headerTitle: { fontSize: 22, fontWeight: '800', color: theme.textMain },
    scrollContent: { padding: 20, paddingBottom: 40 },

    photoBtn: {
      backgroundColor: theme.surface,
      height: 160,
      borderRadius: 12,
      borderWidth: 1.5,
      borderColor: theme.border,
      alignItems: 'center',
      justifyContent: 'center',
      marginBottom: 24,
      overflow: 'hidden',
      borderStyle: 'dashed',
    },
    previewImage: { width: '100%', height: '100%' },
    photoText: { color: theme.primary, marginTop: 8, fontWeight: 'bold' },

    infoCard: {
      flexDirection: 'row',
      backgroundColor: theme.primaryLight,
      padding: 16,
      borderRadius: 12,
      marginBottom: 24,
      borderWidth: 1,
      borderColor: theme.primary + '30',
    },
    infoText: { flex: 1, fontSize: 13, color: theme.primary, lineHeight: 18, fontWeight: '500' },

    formSection: { marginBottom: 24 },
    sectionTitle: {
      fontSize: 14,
      fontWeight: '700',
      color: theme.textMain,
      textTransform: 'uppercase',
      letterSpacing: 0.5,
      marginBottom: 16,
      marginLeft: 4,
    },

    inputContainer: {
      flexDirection: 'row',
      alignItems: 'center',
      backgroundColor: theme.surface,
      borderRadius: 12,
      borderWidth: 1,
      borderColor: theme.border,
      marginBottom: 16,
      paddingHorizontal: 16,
    },
    inputIcon: { marginRight: 12 },
    input: {
      flex: 1,
      paddingVertical: Platform.OS === 'ios' ? 16 : 12,
      fontSize: 16,
      color: theme.textMain,
    },

    timeRow: { flexDirection: 'row', justifyContent: 'space-between' },
    timePickerBtn: {
      ...cardElevation,
      flex: 0.48,
      flexDirection: 'row',
      alignItems: 'center',
      borderRadius: 14,
      paddingHorizontal: 12,
      paddingVertical: 12,
    },
    timeIconBox: {
      width: 34,
      height: 34,
      borderRadius: 10,
      backgroundColor: theme.primaryLight,
      alignItems: 'center',
      justifyContent: 'center',
      marginRight: 10,
    },
    timePickerLabel: {
      fontSize: 10.5,
      color: theme.textMuted,
      fontWeight: '700',
      textTransform: 'uppercase',
    },
    timePickerValue: { fontSize: 14.5, color: theme.textMain, fontWeight: '800', marginTop: 2 },

    deptSection: { marginBottom: 10 },
    chipContainer: { flexDirection: 'row', flexWrap: 'wrap', marginTop: 8 },
    chip: {
      backgroundColor: theme.surface,
      borderWidth: 1.5,
      borderColor: theme.border,
      paddingVertical: 10,
      paddingHorizontal: 16,
      borderRadius: 20,
      marginRight: 12,
      marginBottom: 12,
    },
    chipText: { fontSize: 14, fontWeight: '600', color: theme.textMuted },

    footer: {
      padding: 20,
      backgroundColor: theme.surface,
      borderTopWidth: 1,
      borderTopColor: theme.border,
    },
    submitBtn: {
      flexDirection: 'row',
      backgroundColor: theme.primary,
      padding: 18,
      borderRadius: 12,
      alignItems: 'center',
      justifyContent: 'center',
      shadowColor: theme.primary,
      shadowOffset: { width: 0, height: 4 },
      shadowOpacity: 0.3,
      shadowRadius: 8,
      elevation: 5,
    },
    submitBtnText: { color: '#FFFFFF', fontSize: 16, fontWeight: 'bold', letterSpacing: 1 },
  });
};

export default AddWorkerScreen;