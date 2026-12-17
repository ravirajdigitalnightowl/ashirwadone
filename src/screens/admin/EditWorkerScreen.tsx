import React, { useState, useContext } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  TextInput,
  Platform,
  KeyboardAvoidingView,
  ActivityIndicator,
  StyleSheet,
  Image,
  Alert,
} from 'react-native';
import Animated from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import { launchCamera, CameraOptions } from 'react-native-image-picker';
import { ThemeContext } from '../../context/ThemeContext';
import { ThemeColors, getCardElevation } from '../../theme/colors';
import CustomTimePickerModal from '../../components/CustomTimePickerModal';
import { CollapsibleHeader, useCollapsibleHeader } from '../../components/CollapsibleHeader';

// Hooks Imports
import { useUpdateUser, useDepartments } from '../../hooks/useAdmin';

type FieldKey = 'name' | 'phone' | 'email' | 'designation' | 'aadharNo' | 'password';

const WORKER_FIELDS: Array<{
  key: FieldKey;
  label: string;
  placeholder: string;
  keyboardType?: 'default' | 'phone-pad' | 'email-address' | 'number-pad';
  autoCapitalize?: 'none' | 'sentences' | 'words' | 'characters';
  maxLength?: number;
}> = [
  {
    key: 'name',
    label: 'Full Name *',
    placeholder: 'Enter staff full name',
    autoCapitalize: 'words',
  },
  {
    key: 'phone',
    label: 'Phone Number *',
    placeholder: 'Enter 10-digit phone number',
    keyboardType: 'phone-pad',
    autoCapitalize: 'none',
    maxLength: 15,
  },
  {
    key: 'email',
    label: 'Email Address *',
    placeholder: 'Enter email address',
    keyboardType: 'email-address',
    autoCapitalize: 'none',
  },
  {
    key: 'designation',
    label: 'Designation (e.g. Plumber, Guard) *',
    placeholder: 'Enter designation',
    autoCapitalize: 'words',
  },
  {
    key: 'aadharNo',
    label: 'Aadhar Number (Optional)',
    placeholder: 'Enter 12-digit Aadhar number',
    keyboardType: 'number-pad',
    autoCapitalize: 'none',
    maxLength: 12,
  },
  {
    key: 'password',
    label: 'Set New Password (Optional)',
    placeholder: 'Min 8 characters to reset password',
    autoCapitalize: 'none',
  },
];

const EditWorkerScreen = ({ route, navigation }: any) => {
  const { worker } = route.params;
  const { theme } = useContext(ThemeContext);
  const styles = getStyles(theme);
  const insets = useSafeAreaInsets();
  const { translateY, scrollHandler, contentTopPadding } = useCollapsibleHeader();

  const [formData, setFormData] = useState({
    name: worker.name || '',
    phone: worker.phone || '',
    email: worker.email || '',
    aadharNo: worker.aadharNo || '',
    designation: worker.designation || '',
    shiftStart: worker.shiftStart || '09:00 AM',
    shiftEnd: worker.shiftEnd || '06:00 PM',
    password: '',
  });
  const [selectedDept, setSelectedDept] = useState<string>(worker.department || '');
  const [focusedField, setFocusedField] = useState<string | null>(null);

  // Photo State
  const [photo, setPhoto] = useState<any>(null);
  const [existingPhotoUrl] = useState<string>(worker.photoUrl || '');

  // Password visibility
  const [isPasswordVisible, setIsPasswordVisible] = useState(false);

  // Custom Time Picker State ('start' | 'end' | null)
  const [activeTimePicker, setActiveTimePicker] = useState<'start' | 'end' | null>(null);

  const { mutate: updateWorker, isPending } = useUpdateUser(() => navigation.goBack());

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

  const handleUpdate = () => {
    const trimmedName = formData.name.trim();
    const trimmedPhone = formData.phone.trim();
    const trimmedEmail = formData.email.trim().toLowerCase();
    const trimmedDesignation = formData.designation.trim();
    const trimmedAadhar = formData.aadharNo.trim();
    const trimmedDept = selectedDept.trim();
    const rawPassword = formData.password;

    if (!trimmedName || !trimmedPhone || !trimmedEmail || !trimmedDesignation || !trimmedDept) {
      Alert.alert(
        'Missing Fields',
        'Name, Phone, Email, Designation, and Department are all required.'
      );
      return;
    }

    if (!/^\d{10,15}$/.test(trimmedPhone)) {
      Alert.alert('Invalid Phone', 'Please enter a valid 10 to 15 digit phone number.');
      return;
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(trimmedEmail)) {
      Alert.alert('Invalid Email', 'Please enter a valid email address.');
      return;
    }

    if (trimmedAadhar.length > 0 && !/^\d{12}$/.test(trimmedAadhar)) {
      Alert.alert('Invalid Aadhar Number', 'Aadhar number must be exactly 12 digits.');
      return;
    }

    // Password optional hai, par agar entered hai toh backend minlength: 8 check hoga
    if (rawPassword.length > 0) {
      if (!rawPassword.trim()) {
        Alert.alert('Invalid Password', 'Password cannot contain only spaces.');
        return;
      }
      if (rawPassword.length < 8) {
        Alert.alert('Weak Password', 'New password must be at least 8 characters long.');
        return;
      }
    }

    const updates: any = {
      name: trimmedName,
      phone: trimmedPhone,
      email: trimmedEmail,
      designation: trimmedDesignation,
      department: trimmedDept,
      shiftStart: formData.shiftStart,
      shiftEnd: formData.shiftEnd,
    };

    if (trimmedAadhar.length > 0) {
      updates.aadharNo = trimmedAadhar;
    }

    if (photo?.uri) {
      updates.photoUrl = photo.uri;
    } else if (existingPhotoUrl) {
      updates.photoUrl = existingPhotoUrl;
    }

    if (rawPassword.length > 0) {
      updates.password = rawPassword;
    }

    updateWorker({ userId: worker._id, updates });
  };

  const activePhotoUri = photo?.uri || existingPhotoUrl;

  return (
    <View style={styles.container}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        style={{ flex: 1 }}
      >
        <CollapsibleHeader
          title="Edit Staff Profile"
          subtitle={selectedDept || 'Staff Details'}
          onBack={() => !isPending && navigation.goBack()}
          translateY={translateY}
        />

        <Animated.ScrollView
          onScroll={scrollHandler}
          scrollEventThrottle={16}
          contentContainerStyle={[styles.scrollContent, { paddingTop: contentTopPadding }]}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
        >
          {/* Staff Photo (Optional) */}
          <Text style={styles.sectionTitle}>Staff Photo (Optional)</Text>
          <TouchableOpacity
            style={[styles.photoBtn, activePhotoUri && styles.photoBtnFilled]}
            onPress={handleTakePhoto}
            disabled={isPending}
            activeOpacity={0.85}
          >
            {activePhotoUri ? (
              <>
                <Image source={{ uri: activePhotoUri }} style={styles.previewImage} />
                <View style={styles.changePhotoBadge}>
                  <MaterialCommunityIcons name="camera-retake-outline" size={16} color="#FFFFFF" />
                  <Text style={styles.changePhotoText}>Retake</Text>
                </View>
              </>
            ) : (
              <>
                <View style={styles.cameraIconCircle}>
                  <MaterialCommunityIcons
                    name="camera-plus-outline"
                    size={28}
                    color={theme.primary}
                  />
                </View>
                <Text style={styles.photoText}>Capture Staff Photo</Text>
              </>
            )}
          </TouchableOpacity>

          {/* Personal Details */}
          <Text style={styles.sectionTitle}>Personal Details</Text>
          {WORKER_FIELDS.map(
            ({ key, label, placeholder, keyboardType, autoCapitalize, maxLength }) => {
              const isFocused = focusedField === key;
              return (
                <View key={key} style={styles.inputWrapper}>
                  <Text style={styles.fieldLabel}>{label}</Text>
                  <View
                    style={[
                      styles.inputContainer,
                      isFocused && { borderColor: theme.primary, borderWidth: 1.5 },
                    ]}
                  >
                    <TextInput
                      style={styles.input}
                      placeholder={placeholder}
                      placeholderTextColor={theme.textMuted}
                      value={formData[key]}
                      onChangeText={(text) => setFormData({ ...formData, [key]: text })}
                      onFocus={() => setFocusedField(key)}
                      onBlur={() => setFocusedField(null)}
                      secureTextEntry={key === 'password' && !isPasswordVisible}
                      keyboardType={keyboardType || 'default'}
                      autoCapitalize={autoCapitalize || 'sentences'}
                      maxLength={maxLength}
                      editable={!isPending}
                    />

                    {key === 'password' && (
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
                    )}
                  </View>
                </View>
              );
            }
          )}

          {/* Duty Shift Timings (Optional) */}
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

          {/* Department Picker (Mandatory) */}
          <Text style={styles.sectionTitle}>Department *</Text>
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
                      isSelected && { backgroundColor: theme.primary, borderColor: theme.primary },
                    ]}
                    onPress={() => setSelectedDept(dept.name)}
                    disabled={isPending}
                    activeOpacity={0.8}
                  >
                    <Text style={[styles.chipText, isSelected && { color: '#FFFFFF' }]}>
                      {dept.name}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </View>
          )}
        </Animated.ScrollView>

        <View style={[styles.footer, { paddingBottom: Math.max(insets.bottom, 16) }]}>
          <TouchableOpacity
            style={[styles.submitBtn, isPending && { opacity: 0.7 }]}
            onPress={handleUpdate}
            disabled={isPending}
            activeOpacity={0.85}
          >
            {isPending ? (
              <ActivityIndicator color="#FFF" />
            ) : (
              <Text style={styles.submitBtnText}>SAVE CHANGES</Text>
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
    </View>
  );
};

const getStyles = (theme: ThemeColors) => {
  const cardElevation = getCardElevation(theme);

  return StyleSheet.create({
    container: { flex: 1, backgroundColor: theme.background },
    scrollContent: { paddingHorizontal: 18, paddingBottom: 32 },
    sectionTitle: {
      fontSize: 12,
      fontWeight: '700',
      color: theme.textMuted,
      textTransform: 'uppercase',
      letterSpacing: 0.8,
      marginBottom: 10,
      marginLeft: 4,
    },

    photoBtn: {
      backgroundColor: theme.surface,
      height: 155,
      borderRadius: 16,
      borderWidth: 1.5,
      borderColor: theme.border,
      alignItems: 'center',
      justifyContent: 'center',
      marginBottom: 22,
      overflow: 'hidden',
      borderStyle: 'dashed',
    },
    photoBtnFilled: {
      borderStyle: 'solid',
      borderWidth: 1,
      borderColor: theme.cardBorder,
    },
    cameraIconCircle: {
      width: 52,
      height: 52,
      borderRadius: 26,
      backgroundColor: theme.primaryLight,
      alignItems: 'center',
      justifyContent: 'center',
    },
    previewImage: { width: '100%', height: '100%' },
    changePhotoBadge: {
      position: 'absolute',
      bottom: 10,
      right: 10,
      flexDirection: 'row',
      alignItems: 'center',
      backgroundColor: 'rgba(15, 23, 42, 0.78)',
      paddingHorizontal: 12,
      paddingVertical: 6,
      borderRadius: 20,
      gap: 5,
    },
    changePhotoText: { color: '#FFFFFF', fontSize: 12, fontWeight: '700' },
    photoText: { color: theme.primary, marginTop: 8, fontSize: 13, fontWeight: '700' },

    inputWrapper: { marginBottom: 14 },
    fieldLabel: {
      fontSize: 11.5,
      color: theme.textMuted,
      marginBottom: 6,
      textTransform: 'uppercase',
      fontWeight: '700',
      marginLeft: 4,
    },
    inputContainer: {
      flexDirection: 'row',
      alignItems: 'center',
      backgroundColor: theme.surface,
      borderRadius: 12,
      borderWidth: 1,
      borderColor: theme.border,
      paddingHorizontal: 14,
    },
    input: {
      flex: 1,
      paddingVertical: Platform.OS === 'ios' ? 14 : 12,
      fontSize: 15,
      color: theme.textMain,
    },

    timeRow: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 20 },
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

    chipContainer: { flexDirection: 'row', flexWrap: 'wrap', marginTop: 2 },
    chip: {
      backgroundColor: theme.surface,
      borderWidth: 1,
      borderColor: theme.border,
      paddingVertical: 9,
      paddingHorizontal: 15,
      borderRadius: 20,
      marginRight: 10,
      marginBottom: 10,
    },
    chipText: { fontSize: 13.5, fontWeight: '600', color: theme.textMuted },

    footer: {
      paddingHorizontal: 18,
      paddingTop: 14,
      backgroundColor: theme.surface,
      borderTopWidth: 1,
      borderTopColor: theme.cardBorder,
    },
    submitBtn: {
      backgroundColor: theme.semantic.success,
      paddingVertical: 16,
      borderRadius: 14,
      alignItems: 'center',
      shadowColor: theme.semantic.success,
      shadowOffset: { width: 0, height: 4 },
      shadowOpacity: 0.25,
      shadowRadius: 8,
      elevation: 4,
    },
    submitBtnText: { color: '#FFF', fontWeight: '800', fontSize: 15, letterSpacing: 0.6 },
  });
};

export default EditWorkerScreen;