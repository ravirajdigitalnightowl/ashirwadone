import React, { useState, useContext, useEffect } from 'react';
import { View, Text, SafeAreaView, ScrollView, TouchableOpacity, TextInput, StyleSheet, Platform, KeyboardAvoidingView, ActivityIndicator } from 'react-native';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import { ThemeContext } from '../../context/ThemeContext';
import { useUpdateSociety, useSocietyAdmin, useUpdateSocietyAdmin } from '../../hooks/useSuperAdmin';

const EditSocietyScreen = ({ route, navigation }: any) => {
  const { society } = route.params;
  const { theme } = useContext(ThemeContext);
  const styles = getStyles(theme);
  
  // States for Society
  const [societyData, setSocietyData] = useState({ 
    name: society.name, 
    fullAddress: society.fullAddress, 
    city: society.city, 
    state: society.state, 
    pincode: society.pincode 
  });

  // States for Admin
  const [adminData, setAdminData] = useState({ name: '', email: '', phone: '', password: '' });
  const [isPasswordVisible, setIsPasswordVisible] = useState(false);

  // Hooks
  const { mutate: updateSociety, isPending: isUpdatingSociety } = useUpdateSociety(() => navigation.goBack());
  const { data: adminRes, isLoading: loadingAdmin } = useSocietyAdmin(society._id);
  const { mutate: updateAdmin, isPending: isUpdatingAdmin } = useUpdateSocietyAdmin();

  // Load Admin Data into state when fetched
  useEffect(() => {
    if (adminRes?.data?.admin) {
      const ad = adminRes.data.admin;
      setAdminData({ name: ad.name, email: ad.email, phone: ad.phone, password: '' });
    }
  }, [adminRes]);

  const handleUpdateSociety = () => {
    if (!societyData.name || !societyData.fullAddress) return;
    updateSociety({ societyId: society._id, data: societyData });
  };

  const handleUpdateAdmin = () => {
    if (!adminData.name || !adminData.email) return;
    
    // Agar password khali hai toh use payload se hata do (taaki overwrite na ho)
    const payload = { ...adminData };
    if (!payload.password) delete payload.password;

    updateAdmin({ societyId: society._id, data: payload });
  };

  return (
    <SafeAreaView style={styles.container}>
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={{ flex: 1 }}>
        <View style={styles.header}>
          <TouchableOpacity onPress={() => navigation.goBack()}>
            <MaterialCommunityIcons name="arrow-left" size={28} color={theme.textMain} />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Edit Details</Text>
        </View>

        <ScrollView contentContainerStyle={{ padding: 20, paddingBottom: 60 }} showsVerticalScrollIndicator={false}>
          
          {/* ================= SOCIETY SECTION ================= */}
          <View style={styles.sectionCard}>
            <Text style={styles.sectionTitle}>🏢 Society Information</Text>
            
            {Object.keys(societyData).map((field) => (
              <View key={field} style={styles.inputContainer}>
                <Text style={styles.label}>{field.replace(/([A-Z])/g, ' $1').toUpperCase()}</Text>
                <TextInput
                  style={styles.input}
                  placeholder={`Enter ${field}`}
                  placeholderTextColor={theme.textMuted}
                  value={(societyData as any)[field]}
                  onChangeText={(t) => setSocietyData({ ...societyData, [field]: t })}
                />
              </View>
            ))}

            <TouchableOpacity style={styles.submitBtn} onPress={handleUpdateSociety} disabled={isUpdatingSociety}>
              {isUpdatingSociety ? <ActivityIndicator color="#FFF" /> : <Text style={styles.submitBtnText}>UPDATE SOCIETY</Text>}
            </TouchableOpacity>
          </View>

          {/* ================= ADMIN SECTION ================= */}
          <View style={[styles.sectionCard, { marginTop: 20 }]}>
            <Text style={styles.sectionTitle}>👑 Admin Credentials</Text>
            
            {loadingAdmin ? (
              <ActivityIndicator color={theme.primary} style={{ marginVertical: 20 }} />
            ) : (
              <>
                {['name', 'email', 'phone', 'password'].map((field) => (
                  <View key={field} style={styles.inputContainer}>
                    <Text style={styles.label}>{field === 'password' ? 'NEW PASSWORD (OPTIONAL)' : field.toUpperCase()}</Text>
                    <View style={styles.passwordContainer}>
                      <TextInput
                        style={[styles.input, { flex: 1, borderWidth: 0, paddingHorizontal: 0 }]}
                        placeholder={field === 'password' ? 'Set new password to reset' : `Enter admin ${field}`}
                        placeholderTextColor={theme.textMuted}
                        value={(adminData as any)[field]}
                        onChangeText={(t) => setAdminData({ ...adminData, [field]: t })}
                        secureTextEntry={field === 'password' && !isPasswordVisible}
                        keyboardType={field === 'phone' ? 'phone-pad' : field === 'email' ? 'email-address' : 'default'}
                        autoCapitalize={field === 'email' ? 'none' : 'words'}
                      />
                      {field === 'password' && (
                        <TouchableOpacity onPress={() => setIsPasswordVisible(!isPasswordVisible)} style={{ padding: 8 }}>
                          <MaterialCommunityIcons 
                            name={isPasswordVisible ? 'eye-off-outline' : 'eye-outline'} 
                            size={22} color={theme.textMuted} 
                          />
                        </TouchableOpacity>
                      )}
                    </View>
                  </View>
                ))}

                <TouchableOpacity style={[styles.submitBtn, { backgroundColor: '#8B5CF6' }]} onPress={handleUpdateAdmin} disabled={isUpdatingAdmin}>
                  {isUpdatingAdmin ? <ActivityIndicator color="#FFF" /> : <Text style={styles.submitBtnText}>UPDATE ADMIN</Text>}
                </TouchableOpacity>
              </>
            )}
          </View>

        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
};

const getStyles = (theme: any) => StyleSheet.create({
  container: { flex: 1, backgroundColor: theme.background },
  header: { padding: 24, paddingTop: Platform.OS === 'ios' ? 20 : 40, flexDirection: 'row', alignItems: 'center', backgroundColor: theme.surface, borderBottomWidth: 1, borderBottomColor: theme.border },
  headerTitle: { fontSize: 22, fontWeight: '800', color: theme.textMain, marginLeft: 16 },
  
  sectionCard: { backgroundColor: theme.surface, padding: 20, borderRadius: 16, borderWidth: 1, borderColor: theme.border, elevation: 1 },
  sectionTitle: { fontSize: 18, fontWeight: '800', color: theme.primary, marginBottom: 16 },
  
  inputContainer: { marginBottom: 16 },
  label: { fontSize: 12, fontWeight: 'bold', color: theme.textMuted, marginBottom: 6, marginLeft: 4 },
  input: { backgroundColor: theme.background, borderRadius: 12, borderWidth: 1, borderColor: theme.border, paddingHorizontal: 16, paddingVertical: 14, fontSize: 15, color: theme.textMain },
  
  passwordContainer: { flexDirection: 'row', alignItems: 'center', backgroundColor: theme.background, borderRadius: 12, borderWidth: 1, borderColor: theme.border, paddingHorizontal: 16 },
  
  submitBtn: { backgroundColor: theme.primary, padding: 16, borderRadius: 12, alignItems: 'center', marginTop: 10 },
  submitBtnText: { color: '#FFF', fontWeight: 'bold', fontSize: 15, letterSpacing: 0.5 }
});

export default EditSocietyScreen;