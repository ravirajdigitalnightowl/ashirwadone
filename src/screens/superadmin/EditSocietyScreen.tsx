import React, { useState, useContext, useEffect } from 'react';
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
import { useUpdateSociety, useSocietyAdmin, useUpdateSocietyAdmin } from '../../hooks/useSuperAdmin';

const SOCIETY_FIELDS: Array<{
  key: 'name' | 'fullAddress' | 'city' | 'state' | 'pincode';
  label: string;
  placeholder: string;
  keyboardType?: 'default' | 'number-pad';
  maxLength?: number;
}> = [
  { key: 'name', label: 'SOCIETY NAME *', placeholder: 'Enter society name' },
  { key: 'fullAddress', label: 'FULL ADDRESS *', placeholder: 'Enter full address' },
  { key: 'city', label: 'CITY *', placeholder: 'Enter city' },
  { key: 'state', label: 'STATE *', placeholder: 'Enter state' },
  {
    key: 'pincode',
    label: 'PINCODE *',
    placeholder: 'Enter 6-digit pincode',
    keyboardType: 'number-pad',
    maxLength: 6,
  },
];

const ADMIN_FIELDS: Array<{
  key: 'name' | 'email' | 'phone' | 'password';
  label: string;
  placeholder: string;
}> = [
  { key: 'name', label: 'NAME *', placeholder: 'Enter admin name' },
  { key: 'email', label: 'EMAIL *', placeholder: 'Enter admin email' },
  { key: 'phone', label: 'PHONE *', placeholder: 'Enter 10-digit phone number' },
  {
    key: 'password',
    label: 'NEW PASSWORD (OPTIONAL)',
    placeholder: 'Min 8 characters to reset password',
  },
];

const EditSocietyScreen = ({ route, navigation }: any) => {
  const { society } = route.params;
  const { theme } = useContext(ThemeContext);
  const styles = getStyles(theme);

  // States for Society (All 5 fields required in Society.js)
  const [societyData, setSocietyData] = useState({
    name: society.name || '',
    fullAddress: society.fullAddress || '',
    city: society.city || '',
    state: society.state || '',
    pincode: society.pincode || '',
  });

  // States for Admin
  const [adminData, setAdminData] = useState({
    name: '',
    email: '',
    phone: '',
    password: '',
  });
  const [isPasswordVisible, setIsPasswordVisible] = useState(false);

  // Hooks
  const { mutate: updateSociety, isPending: isUpdatingSociety } = useUpdateSociety(() =>
    navigation.goBack()
  );
  const { data: adminRes, isLoading: loadingAdmin } = useSocietyAdmin(society._id);
  const { mutate: updateAdmin, isPending: isUpdatingAdmin } = useUpdateSocietyAdmin();

  // Load Admin Data into state when fetched
  useEffect(() => {
    if (adminRes?.data?.admin) {
      const ad = adminRes.data.admin;
      setAdminData({
        name: ad.name || '',
        email: ad.email || '',
        phone: ad.phone || '',
        password: '',
      });
    }
  }, [adminRes]);

  const handleUpdateSociety = () => {
    const trimmedSociety = {
      name: societyData.name.trim(),
      fullAddress: societyData.fullAddress.trim(),
      city: societyData.city.trim(),
      state: societyData.state.trim(),
      pincode: societyData.pincode.trim(),
    };

    if (
      !trimmedSociety.name ||
      !trimmedSociety.fullAddress ||
      !trimmedSociety.city ||
      !trimmedSociety.state ||
      !trimmedSociety.pincode
    ) {
      Alert.alert(
        'Missing Fields',
        'Society Name, Full Address, City, State, and Pincode are all required.'
      );
      return;
    }

    if (!/^\d{6}$/.test(trimmedSociety.pincode)) {
      Alert.alert('Invalid Pincode', 'Please enter a valid 6-digit numeric pincode.');
      return;
    }

    updateSociety({ societyId: society._id, data: trimmedSociety });
  };

  const handleUpdateAdmin = () => {
    const trimmedName = adminData.name.trim();
    const trimmedEmail = adminData.email.trim().toLowerCase();
    const trimmedPhone = adminData.phone.trim();
    const rawPassword = adminData.password;

    if (!trimmedName || !trimmedEmail || !trimmedPhone) {
      Alert.alert('Missing Fields', 'Admin Name, Email, and Phone number are required.');
      return;
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(trimmedEmail)) {
      Alert.alert('Invalid Email', 'Please enter a valid email address.');
      return;
    }

    if (!/^\d{10,15}$/.test(trimmedPhone)) {
      Alert.alert('Invalid Phone', 'Please enter a valid 10 to 15 digit phone number.');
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

    const payload: { name: string; email: string; phone: string; password?: string } = {
      name: trimmedName,
      email: trimmedEmail,
      phone: trimmedPhone,
    };

    if (rawPassword.length > 0) {
      payload.password = rawPassword;
    }

    updateAdmin({ societyId: society._id, data: payload });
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
            disabled={isUpdatingSociety || isUpdatingAdmin}
          >
            <MaterialCommunityIcons name="arrow-left" size={28} color={theme.textMain} />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Edit Details</Text>
        </View>

        <ScrollView
          contentContainerStyle={{ padding: 20, paddingBottom: 60 }}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
        >
          {/* ================= SOCIETY SECTION ================= */}
          <View style={styles.sectionCard}>
            <Text style={styles.sectionTitle}>🏢 Society Information</Text>

            {SOCIETY_FIELDS.map(({ key, label, placeholder, keyboardType, maxLength }) => (
              <View key={key} style={styles.inputContainer}>
                <Text style={styles.label}>{label}</Text>
                <TextInput
                  style={styles.input}
                  placeholder={placeholder}
                  placeholderTextColor={theme.textMuted}
                  value={societyData[key]}
                  onChangeText={(t) => setSocietyData({ ...societyData, [key]: t })}
                  keyboardType={keyboardType || 'default'}
                  maxLength={maxLength}
                  editable={!isUpdatingSociety}
                />
              </View>
            ))}

            <TouchableOpacity
              style={[styles.submitBtn, isUpdatingSociety && { opacity: 0.7 }]}
              onPress={handleUpdateSociety}
              disabled={isUpdatingSociety}
            >
              {isUpdatingSociety ? (
                <ActivityIndicator color="#FFF" />
              ) : (
                <Text style={styles.submitBtnText}>UPDATE SOCIETY</Text>
              )}
            </TouchableOpacity>
          </View>

          {/* ================= ADMIN SECTION ================= */}
          <View style={[styles.sectionCard, { marginTop: 20 }]}>
            <Text style={styles.sectionTitle}>👑 Admin Credentials</Text>

            {loadingAdmin ? (
              <ActivityIndicator color={theme.primary} style={{ marginVertical: 20 }} />
            ) : (
              <>
                {ADMIN_FIELDS.map(({ key, label, placeholder }) => (
                  <View key={key} style={styles.inputContainer}>
                    <Text style={styles.label}>{label}</Text>
                    <View style={styles.passwordContainer}>
                      <TextInput
                        style={[styles.input, { flex: 1, borderWidth: 0, paddingHorizontal: 0 }]}
                        placeholder={placeholder}
                        placeholderTextColor={theme.textMuted}
                        value={adminData[key]}
                        onChangeText={(t) => setAdminData({ ...adminData, [key]: t })}
                        secureTextEntry={key === 'password' && !isPasswordVisible}
                        keyboardType={
                          key === 'phone'
                            ? 'phone-pad'
                            : key === 'email'
                            ? 'email-address'
                            : 'default'
                        }
                        autoCapitalize={key === 'name' ? 'words' : 'none'}
                        maxLength={key === 'phone' ? 15 : undefined}
                        editable={!isUpdatingAdmin}
                      />
                      {key === 'password' && (
                        <TouchableOpacity
                          onPress={() => setIsPasswordVisible(!isPasswordVisible)}
                          style={{ padding: 8 }}
                        >
                          <MaterialCommunityIcons
                            name={isPasswordVisible ? 'eye-off-outline' : 'eye-outline'}
                            size={22}
                            color={theme.textMuted}
                          />
                        </TouchableOpacity>
                      )}
                    </View>
                  </View>
                ))}

                <TouchableOpacity
                  style={[
                    styles.submitBtn,
                    { backgroundColor: '#8B5CF6' },
                    isUpdatingAdmin && { opacity: 0.7 },
                  ]}
                  onPress={handleUpdateAdmin}
                  disabled={isUpdatingAdmin}
                >
                  {isUpdatingAdmin ? (
                    <ActivityIndicator color="#FFF" />
                  ) : (
                    <Text style={styles.submitBtnText}>UPDATE ADMIN</Text>
                  )}
                </TouchableOpacity>
              </>
            )}
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
};

const getStyles = (theme: any) =>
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

    sectionCard: {
      backgroundColor: theme.surface,
      padding: 20,
      borderRadius: 16,
      borderWidth: 1,
      borderColor: theme.border,
      elevation: 1,
    },
    sectionTitle: { fontSize: 18, fontWeight: '800', color: theme.primary, marginBottom: 16 },

    inputContainer: { marginBottom: 16 },
    label: {
      fontSize: 12,
      fontWeight: 'bold',
      color: theme.textMuted,
      marginBottom: 6,
      marginLeft: 4,
    },
    input: {
      backgroundColor: theme.background,
      borderRadius: 12,
      borderWidth: 1,
      borderColor: theme.border,
      paddingHorizontal: 16,
      paddingVertical: 14,
      fontSize: 15,
      color: theme.textMain,
    },

    passwordContainer: {
      flexDirection: 'row',
      alignItems: 'center',
      backgroundColor: theme.background,
      borderRadius: 12,
      borderWidth: 1,
      borderColor: theme.border,
      paddingHorizontal: 16,
    },

    submitBtn: {
      backgroundColor: theme.primary,
      padding: 16,
      borderRadius: 12,
      alignItems: 'center',
      marginTop: 10,
    },
    submitBtnText: { color: '#FFF', fontWeight: 'bold', fontSize: 15, letterSpacing: 0.5 },
  });

export default EditSocietyScreen;