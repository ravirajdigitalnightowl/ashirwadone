// // src/screens/superadmin/CreateSocietyScreen.tsx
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
  KeyboardAvoidingView,
  ActivityIndicator,
  Alert,
} from 'react-native';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import { ThemeContext } from '../../context/ThemeContext';
import { ThemeColors } from '../../theme/colors';
import { useCreateSociety } from '../../hooks/useSuperAdmin';

type SocietyFieldKey = 'societyName' | 'fullAddress' | 'city' | 'state' | 'pincode';
type AdminFieldKey = 'adminName' | 'adminEmail' | 'adminPhone' | 'adminPassword';

const SOCIETY_FIELDS: Array<{
  key: SocietyFieldKey;
  placeholder: string;
  keyboardType?: 'default' | 'number-pad';
  autoCapitalize?: 'none' | 'sentences' | 'words' | 'characters';
  maxLength?: number;
}> = [
  {
    key: 'societyName',
    placeholder: 'Society Name *',
    autoCapitalize: 'words',
  },
  {
    key: 'fullAddress',
    placeholder: 'Full Address *',
    autoCapitalize: 'sentences',
  },
  {
    key: 'city',
    placeholder: 'City *',
    autoCapitalize: 'words',
  },
  {
    key: 'state',
    placeholder: 'State *',
    autoCapitalize: 'words',
  },
  {
    key: 'pincode',
    placeholder: 'Pincode (6 digits) *',
    keyboardType: 'number-pad',
    autoCapitalize: 'none',
    maxLength: 6,
  },
];

const ADMIN_FIELDS: Array<{
  key: AdminFieldKey;
  placeholder: string;
  keyboardType?: 'default' | 'email-address' | 'phone-pad';
  autoCapitalize?: 'none' | 'sentences' | 'words' | 'characters';
  maxLength?: number;
}> = [
  {
    key: 'adminName',
    placeholder: 'Admin Full Name *',
    autoCapitalize: 'words',
  },
  {
    key: 'adminEmail',
    placeholder: 'Admin Email Address *',
    keyboardType: 'email-address',
    autoCapitalize: 'none',
  },
  {
    key: 'adminPhone',
    placeholder: 'Admin Phone Number *',
    keyboardType: 'phone-pad',
    autoCapitalize: 'none',
    maxLength: 15,
  },
  {
    key: 'adminPassword',
    placeholder: 'Admin Password (Min 8 chars) *',
    autoCapitalize: 'none',
  },
];

const CreateSocietyScreen = ({ navigation }: any) => {
  const { theme } = useContext(ThemeContext);
  const styles = getStyles(theme);

  const [societyData, setSocietyData] = useState({
    societyName: '',
    fullAddress: '',
    city: '',
    state: '',
    pincode: '',
  });
  const [adminData, setAdminData] = useState({
    adminName: '',
    adminEmail: '',
    adminPhone: '',
    adminPassword: '',
  });

  const [isPasswordVisible, setIsPasswordVisible] = useState(false);

  const { mutate: createSociety, isPending } = useCreateSociety(() => navigation.goBack());

  const handleCreate = () => {
    const trimmedSociety = {
      societyName: societyData.societyName.trim(),
      fullAddress: societyData.fullAddress.trim(),
      city: societyData.city.trim(),
      state: societyData.state.trim(),
      pincode: societyData.pincode.trim(),
    };

    const trimmedAdmin = {
      adminName: adminData.adminName.trim(),
      adminEmail: adminData.adminEmail.trim().toLowerCase(),
      adminPhone: adminData.adminPhone.trim(),
      adminPassword: adminData.adminPassword,
    };

    // 1. All 9 Mandatory Fields Check (Society.js + User.js ADMIN schema)
    if (
      !trimmedSociety.societyName ||
      !trimmedSociety.fullAddress ||
      !trimmedSociety.city ||
      !trimmedSociety.state ||
      !trimmedSociety.pincode ||
      !trimmedAdmin.adminName ||
      !trimmedAdmin.adminEmail ||
      !trimmedAdmin.adminPhone ||
      !trimmedAdmin.adminPassword
    ) {
      Alert.alert(
        'Incomplete Details',
        'All society details and admin credentials marked with * are required.'
      );
      return;
    }

    // 2. Pincode Validation
    if (!/^\d{6}$/.test(trimmedSociety.pincode)) {
      Alert.alert('Invalid Pincode', 'Please enter a valid 6-digit numeric pincode.');
      return;
    }

    // 3. Admin Email Validation
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(trimmedAdmin.adminEmail)) {
      Alert.alert('Invalid Email', 'Please enter a valid email address for the admin.');
      return;
    }

    // 4. Admin Phone Validation
    if (!/^\d{10,15}$/.test(trimmedAdmin.adminPhone)) {
      Alert.alert('Invalid Phone Number', 'Please enter a valid 10 to 15 digit phone number.');
      return;
    }

    // 5. Admin Password Validation (Backend minlength: 8)
    if (!trimmedAdmin.adminPassword.trim()) {
      Alert.alert('Invalid Password', 'Password cannot contain only spaces.');
      return;
    }
    if (trimmedAdmin.adminPassword.length < 8) {
      Alert.alert('Weak Password', 'Admin password must be at least 8 characters long.');
      return;
    }

    createSociety({ ...trimmedSociety, ...trimmedAdmin });
  };

  return (
    <SafeAreaView style={styles.container}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        style={{ flex: 1 }}
      >
        <View style={styles.header}>
          <TouchableOpacity onPress={() => navigation.goBack()} disabled={isPending}>
            <MaterialCommunityIcons name="arrow-left" size={28} color={theme.textMain} />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Onboard Society</Text>
        </View>

        <ScrollView
          contentContainerStyle={{ padding: 20, paddingBottom: 40 }}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
        >
          <Text style={styles.sectionTitle}>🏢 Society Details (All Mandatory)</Text>
          {SOCIETY_FIELDS.map(
            ({ key, placeholder, keyboardType, autoCapitalize, maxLength }) => (
              <View key={key} style={styles.inputContainer}>
                <TextInput
                  style={styles.input}
                  placeholder={placeholder}
                  placeholderTextColor={theme.textMuted}
                  value={societyData[key]}
                  onChangeText={(t) => setSocietyData({ ...societyData, [key]: t })}
                  keyboardType={keyboardType || 'default'}
                  autoCapitalize={autoCapitalize || 'sentences'}
                  maxLength={maxLength}
                  editable={!isPending}
                />
              </View>
            )
          )}

          <Text style={[styles.sectionTitle, { marginTop: 20 }]}>
            👑 Admin Details (All Mandatory)
          </Text>
          {ADMIN_FIELDS.map(
            ({ key, placeholder, keyboardType, autoCapitalize, maxLength }) => (
              <View
                key={key}
                style={[
                  styles.inputContainer,
                  key === 'adminPassword' && styles.passwordContainer,
                ]}
              >
                <TextInput
                  style={styles.input}
                  placeholder={placeholder}
                  placeholderTextColor={theme.textMuted}
                  value={adminData[key]}
                  onChangeText={(t) => setAdminData({ ...adminData, [key]: t })}
                  secureTextEntry={key === 'adminPassword' && !isPasswordVisible}
                  keyboardType={keyboardType || 'default'}
                  autoCapitalize={autoCapitalize || 'sentences'}
                  maxLength={maxLength}
                  editable={!isPending}
                />
                {key === 'adminPassword' && (
                  <TouchableOpacity
                    onPress={() => setIsPasswordVisible(!isPasswordVisible)}
                    style={{ padding: 8 }}
                    disabled={isPending}
                  >
                    <MaterialCommunityIcons
                      name={isPasswordVisible ? 'eye-off-outline' : 'eye-outline'}
                      size={24}
                      color={theme.textMuted}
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
            onPress={handleCreate}
            disabled={isPending}
            activeOpacity={0.85}
          >
            {isPending ? (
              <ActivityIndicator color="#FFF" />
            ) : (
              <Text style={styles.submitBtnText}>CREATE SOCIETY</Text>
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
    headerTitle: { fontSize: 22, fontWeight: '800', color: theme.textMain, marginLeft: 16 },
    sectionTitle: { fontSize: 16, fontWeight: '700', color: theme.primary, marginBottom: 12 },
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
    input: { flex: 1, paddingVertical: 14, fontSize: 16, color: theme.textMain },
    passwordContainer: { paddingRight: 8 },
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
    submitBtnText: { color: '#FFF', fontWeight: 'bold', fontSize: 16 },
  });

export default CreateSocietyScreen;