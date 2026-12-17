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
  StyleSheet,
  Alert,
} from 'react-native';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import { ThemeContext } from '../../context/ThemeContext';
import { ThemeColors } from '../../theme/colors';
import { useUpdateUser } from '../../hooks/useAdmin';

type FieldKey = 'name' | 'phone' | 'email' | 'tower' | 'floor' | 'flatNo' | 'password';

const RESIDENT_FIELDS: Array<{
  key: FieldKey;
  label: string;
  placeholder: string;
  keyboardType?: 'default' | 'phone-pad' | 'email-address';
  autoCapitalize?: 'none' | 'sentences' | 'words' | 'characters';
  maxLength?: number;
}> = [
  {
    key: 'name',
    label: 'Full Name *',
    placeholder: 'Enter resident name',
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
    key: 'tower',
    label: 'Tower *',
    placeholder: 'e.g. A',
    autoCapitalize: 'characters',
  },
  {
    key: 'floor',
    label: 'Floor *',
    placeholder: 'e.g. Ground, 1st',
    autoCapitalize: 'words',
  },
  {
    key: 'flatNo',
    label: 'Flat Number *',
    placeholder: 'e.g. 101',
    autoCapitalize: 'characters',
  },
  {
    key: 'password',
    label: 'Set New Password (Optional)',
    placeholder: 'Min 8 characters to reset password',
    autoCapitalize: 'none',
  },
];

const EditResidentScreen = ({ route, navigation }: any) => {
  const { resident } = route.params;
  const { theme } = useContext(ThemeContext);
  const styles = getStyles(theme);

  const [formData, setFormData] = useState({
    name: resident.name || '',
    phone: resident.phone || '',
    email: resident.email || '',
    tower: resident.tower || '',
    floor: resident.floor || '',
    flatNo: resident.flatNo || '',
    password: '',
  });

  const [isPasswordVisible, setIsPasswordVisible] = useState(false);

  const { mutate: updateUser, isPending } = useUpdateUser(() => navigation.goBack());

  const handleUpdate = () => {
    const trimmedName = formData.name.trim();
    const trimmedPhone = formData.phone.trim();
    const trimmedEmail = formData.email.trim().toLowerCase();
    const trimmedTower = formData.tower.trim();
    const trimmedFloor = formData.floor.trim();
    const trimmedFlatNo = formData.flatNo.trim();
    const rawPassword = formData.password;

    if (
      !trimmedName ||
      !trimmedPhone ||
      !trimmedEmail ||
      !trimmedTower ||
      !trimmedFloor ||
      !trimmedFlatNo
    ) {
      Alert.alert(
        'Missing Fields',
        'Name, Phone, Email, Tower, Floor, and Flat Number are all required.'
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
      tower: trimmedTower,
      floor: trimmedFloor,
      flatNo: trimmedFlatNo,
    };

    if (rawPassword.length > 0) {
      updates.password = rawPassword;
    }

    updateUser({ userId: resident._id, updates });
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
          <Text style={styles.headerTitle}>Edit Profile</Text>
        </View>

        <ScrollView
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
        >
          {RESIDENT_FIELDS.map(
            ({ key, label, placeholder, keyboardType, autoCapitalize, maxLength }) => (
              <View key={key} style={styles.inputWrapper}>
                <Text style={styles.fieldLabel}>{label}</Text>

                <View style={styles.inputContainer}>
                  <TextInput
                    style={styles.input}
                    placeholder={placeholder}
                    placeholderTextColor={theme.textMuted}
                    value={formData[key]}
                    onChangeText={(text) => setFormData({ ...formData, [key]: text })}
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
            )
          )}
        </ScrollView>

        <View style={styles.footer}>
          <TouchableOpacity
            style={[styles.submitBtn, isPending && { opacity: 0.7 }]}
            onPress={handleUpdate}
            disabled={isPending}
            activeOpacity={0.8}
          >
            {isPending ? (
              <ActivityIndicator color="#FFF" />
            ) : (
              <Text style={styles.submitBtnText}>SAVE CHANGES</Text>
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

    scrollContent: { padding: 20 },
    inputWrapper: { marginBottom: 16 },
    fieldLabel: {
      fontSize: 13,
      color: theme.textMuted,
      marginBottom: 6,
      textTransform: 'uppercase',
      fontWeight: 'bold',
      marginLeft: 4,
    },

    inputContainer: {
      flexDirection: 'row',
      alignItems: 'center',
      backgroundColor: theme.surface,
      borderRadius: 12,
      borderWidth: 1,
      borderColor: theme.border,
      paddingHorizontal: 16,
    },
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
      backgroundColor: theme.status.resolved,
      padding: 18,
      borderRadius: 12,
      alignItems: 'center',
      shadowColor: theme.status.resolved,
      shadowOffset: { width: 0, height: 4 },
      shadowOpacity: 0.3,
      shadowRadius: 8,
      elevation: 5,
    },
    submitBtnText: { color: '#FFF', fontWeight: 'bold', fontSize: 16, letterSpacing: 0.5 },
  });

export default EditResidentScreen;