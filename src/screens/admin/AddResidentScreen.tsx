// // src/screens/admin/AddResidentScreen.tsx
import React, { useState, useContext } from 'react';
import {
  View,
  Text,
  SafeAreaView,
  ScrollView,
  TouchableOpacity,
  TextInput,
  Platform,
  KeyboardAvoidingView,
  ActivityIndicator,
  Alert,
  StyleSheet,
} from 'react-native';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import { ThemeContext } from '../../context/ThemeContext';
import { ThemeColors } from '../../theme/colors';
import { useAddResident } from '../../hooks/useAdmin';

type FieldKey = 'name' | 'phone' | 'email' | 'tower' | 'floor' | 'flatNo' | 'password';

const RESIDENT_FIELDS: Array<{
  key: FieldKey;
  placeholder: string;
  icon: string;
  keyboardType?: 'default' | 'phone-pad' | 'email-address';
  autoCapitalize?: 'none' | 'sentences' | 'words' | 'characters';
  maxLength?: number;
}> = [
  {
    key: 'name',
    placeholder: 'Full Name *',
    icon: 'account-outline',
    autoCapitalize: 'words',
  },
  {
    key: 'phone',
    placeholder: 'Mobile Number *',
    icon: 'phone-outline',
    keyboardType: 'phone-pad',
    autoCapitalize: 'none',
    maxLength: 15,
  },
  {
    key: 'email',
    placeholder: 'Email Address *',
    icon: 'email-outline',
    keyboardType: 'email-address',
    autoCapitalize: 'none',
  },
  {
    key: 'tower',
    placeholder: 'Tower (e.g. A, B) *',
    icon: 'office-building-outline',
    autoCapitalize: 'characters',
  },
  {
    key: 'floor',
    placeholder: 'Floor (e.g. Ground, 1st) *',
    icon: 'stairs',
    autoCapitalize: 'words',
  },
  {
    key: 'flatNo',
    placeholder: 'Flat Number (e.g. 101) *',
    icon: 'home-outline',
    autoCapitalize: 'characters',
  },
  {
    key: 'password',
    placeholder: 'Set Initial Password (Min 8 chars) *',
    icon: 'lock-outline',
    autoCapitalize: 'none',
  },
];

const AddResidentScreen = ({ navigation }: any) => {
  const { theme } = useContext(ThemeContext);
  const styles = getStyles(theme);

  const [formData, setFormData] = useState({
    name: '',
    phone: '',
    email: '',
    tower: '',
    floor: '',
    flatNo: '',
    password: '',
  });

  const [isPasswordVisible, setIsPasswordVisible] = useState(false);

  const { mutate: addResident, isPending } = useAddResident(() => navigation.goBack());

  const handleRegister = () => {
    const trimmedName = formData.name.trim();
    const trimmedPhone = formData.phone.trim();
    const trimmedEmail = formData.email.trim().toLowerCase();
    const trimmedTower = formData.tower.trim().toUpperCase();
    const trimmedFloor = formData.floor.trim();
    const trimmedFlatNo = formData.flatNo.trim().toUpperCase();
    const rawPassword = formData.password;

    // 1. All 7 Mandatory Fields Check (User.js RESIDENT schema)
    if (
      !trimmedName ||
      !trimmedPhone ||
      !trimmedEmail ||
      !trimmedTower ||
      !trimmedFloor ||
      !trimmedFlatNo ||
      !rawPassword
    ) {
      Alert.alert(
        'Incomplete Details',
        'Name, Mobile Number, Email, Tower, Floor, Flat Number, and Password are all required.'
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

    const formattedData = {
      name: trimmedName,
      phone: trimmedPhone,
      email: trimmedEmail,
      tower: trimmedTower,
      floor: trimmedFloor,
      flatNo: trimmedFlatNo,
      password: rawPassword,
      role: 'RESIDENT',
      department: '',
    };

    addResident(formattedData);
  };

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
          <Text style={styles.headerTitle}>Add Resident</Text>
        </View>

        <ScrollView
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
        >
          <View style={styles.infoCard}>
            <MaterialCommunityIcons
              name="information-outline"
              size={20}
              color={theme.primary}
              style={{ marginRight: 8 }}
            />
            <Text style={styles.infoText}>
              All fields marked with * are mandatory. Set a password of at least 8 characters and
              share it with the resident.
            </Text>
          </View>

          {RESIDENT_FIELDS.map(
            ({ key, placeholder, icon, keyboardType, autoCapitalize, maxLength }) => (
              <View key={key} style={styles.inputContainer}>
                <MaterialCommunityIcons
                  name={icon}
                  size={20}
                  color={theme.iconMuted}
                  style={styles.inputIcon}
                />
                <TextInput
                  style={styles.input}
                  placeholder={placeholder}
                  placeholderTextColor={theme.textMuted}
                  value={formData[key]}
                  onChangeText={(text) => setFormData({ ...formData, [key]: text })}
                  keyboardType={keyboardType || 'default'}
                  secureTextEntry={key === 'password' && !isPasswordVisible}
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
            )
          )}
        </ScrollView>

        <View style={styles.footer}>
          <TouchableOpacity
            style={[styles.submitBtn, isPending && { opacity: 0.7 }]}
            onPress={handleRegister}
            disabled={isPending}
            activeOpacity={0.85}
          >
            {isPending ? (
              <ActivityIndicator color="#FFF" />
            ) : (
              <Text style={styles.submitBtnText}>REGISTER RESIDENT</Text>
            )}
          </TouchableOpacity>
        </View>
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

    scrollContent: { padding: 20, paddingBottom: 40 },
    infoCard: {
      flexDirection: 'row',
      backgroundColor: theme.primaryLight,
      padding: 14,
      borderRadius: 12,
      marginBottom: 20,
      borderWidth: 1,
      borderColor: theme.primary + '30',
    },
    infoText: { flex: 1, fontSize: 13, color: theme.primary, lineHeight: 18, fontWeight: '500' },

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
      paddingVertical: Platform.OS === 'ios' ? 16 : 14,
      fontSize: 16,
      color: theme.textMain,
    },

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
      shadowColor: theme.primary,
      shadowOffset: { width: 0, height: 4 },
      shadowOpacity: 0.3,
      shadowRadius: 8,
      elevation: 5,
    },
    submitBtnText: { color: '#FFF', fontWeight: 'bold', fontSize: 16, letterSpacing: 0.5 },
  });

export default AddResidentScreen;