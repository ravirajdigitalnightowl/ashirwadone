import React, { useContext } from 'react';
import { View, Text, SafeAreaView, TouchableOpacity, Switch, StyleSheet, Platform, ScrollView, Alert, Image, ActivityIndicator } from 'react-native';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import { ThemeContext } from '../../context/ThemeContext';
import { ThemeColors } from '../../theme/colors';
import { AuthContext } from '../../context/AuthContext';

import { useToggleDuty, useTodayDutyStatus } from '../../hooks/useWorker';

const WorkerProfileScreen = ({ navigation }: any) => {
  const { theme, isDarkMode, toggleTheme } = useContext(ThemeContext);
  const styles = getStyles(theme);

  const { logout, userData } = useContext(AuthContext);

  const { data: dutyData, isLoading: isLoadingDuty } = useTodayDutyStatus();
  const { mutate: toggleDuty, isPending: isTogglingDuty } = useToggleDuty();

  const hasCheckedIn = dutyData?.hasCheckedIn;
  const checkOutTime = dutyData?.data?.checkOutTime;

  const isOnDuty = hasCheckedIn && !checkOutTime; 
  const isShiftCompleted = hasCheckedIn && !!checkOutTime; 

  const [isLoggingOut, setIsLoggingOut] = React.useState(false);

  const handleEndDuty = () => {
    Alert.alert(
      'End Duty',
      'Are you sure you want to end your duty for today?\nCheck your shift timings to avoid a half-day mark.',
      [
        { text: 'Cancel', style: 'cancel' },
        { 
          text: 'End Duty', 
          style: 'destructive', 
          onPress: () => {
            toggleDuty('CHECK_OUT'); 
          } 
        }
      ]
    );
  };

  const handleLogout = async () => {
    setIsLoggingOut(true);
    try {
      await logout();
    } catch (error) {
      setIsLoggingOut(false);
    }
  };

  const handleHelpPress = () => {
    Alert.alert(
      'Help & Support',
      'For any updates regarding your profile, contact details, or department changes, please contact the society administration office.',
      [{ text: 'OK', style: 'default' }]
    );
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Staff Profile</Text>
      </View>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 40 }}>
        <View style={styles.profileSection}>
          <View style={styles.avatarContainer}>
            {userData?.photoUrl ? (
              <Image source={{ uri: userData.photoUrl }} style={styles.avatarImage} />
            ) : (
              <MaterialCommunityIcons name="account-hard-hat" size={50} color={theme.surface} />
            )}
          </View>

          <Text style={styles.userName}>{userData?.name || 'Staff Worker'}</Text>

          {userData?.societyId?.name && (
            <Text style={styles.societyNameText}>{userData.societyId.name}</Text>
          )}

          <View style={styles.deptBadge}>
            <Text style={styles.deptText}>
              {userData?.designation ? `${userData.designation} • ` : ''}{userData?.department || 'Operations'} Department
            </Text>
          </View>

          {(userData?.shiftStart || userData?.shiftEnd) && (
            <View style={styles.shiftBadge}>
              <MaterialCommunityIcons name="clock-outline" size={14} color={theme.primary} />
              <Text style={styles.shiftText}>Shift: {userData.shiftStart || 'N/A'} - {userData.shiftEnd || 'N/A'}</Text>
            </View>
          )}

          <View style={styles.contactInfo}>
            <View style={styles.contactRow}>
              <MaterialCommunityIcons name="phone-outline" size={16} color={theme.textMuted} />
              <Text style={styles.contactText}>{userData?.phone || 'N/A'}</Text>
            </View>
            {userData?.email ? (
              <View style={styles.contactRow}>
                <MaterialCommunityIcons name="email-outline" size={16} color={theme.textMuted} />
                <Text style={styles.contactText}>{userData.email}</Text>
              </View>
            ) : null}
          </View>
        </View>

        <View style={styles.menuContainer}>

          {/* DUTY CARD */}
          <View style={[styles.dutyCard, isOnDuty ? { borderColor: theme.status.resolved + '40', borderWidth: 1 } : { borderColor: theme.border, borderWidth: 1 }]}>
            <View style={styles.dutyInfo}>
              <View style={[styles.menuIcon, { backgroundColor: isOnDuty ? theme.status.resolved + '20' : theme.background }]}>
                <MaterialCommunityIcons 
                  name={isOnDuty ? "clock-check-outline" : "account-off-outline"} 
                  size={24} 
                  color={isOnDuty ? theme.status.resolved : theme.textMuted} 
                />
              </View>
              <View>
                <Text style={styles.menuText}>Duty Status</Text>
                <Text style={styles.statusSubText}>
                  {isLoadingDuty ? 'Loading...' : isOnDuty ? 'Active • Receiving Tasks' : isShiftCompleted ? 'Duty Ended For Today' : 'Not Started Yet'}
                </Text>
              </View>
            </View>

            {isLoadingDuty ? (
              <ActivityIndicator color={theme.primary} style={{ padding: 14 }} />
            ) : isOnDuty ? (
              <TouchableOpacity 
                style={[styles.endDutyBtn, isTogglingDuty && { opacity: 0.7 }]} 
                activeOpacity={0.8} 
                onPress={handleEndDuty}
                disabled={isTogglingDuty}
              >
                {isTogglingDuty ? (
                  <ActivityIndicator color="#FFF" />
                ) : (
                  <>
                    <MaterialCommunityIcons name="logout-variant" size={20} color="#FFF" style={{ marginRight: 8 }} />
                    <Text style={styles.endDutyBtnText}>END DUTY (CHECK-OUT)</Text>
                  </>
                )}
              </TouchableOpacity>
            ) : isShiftCompleted ? (
              <View style={styles.completedBadge}>
                <MaterialCommunityIcons name="check-all" size={20} color={theme.status.resolved} style={{ marginRight: 6 }} />
                <Text style={styles.completedBadgeText}>Shift Completed</Text>
              </View>
            ) : null}
          </View>

          <View style={styles.menuItem}>
            <View style={styles.menuItemLeft}>
              <View style={styles.menuIcon}>
                <MaterialCommunityIcons name={isDarkMode ? 'weather-night' : 'weather-sunny'} size={22} color={theme.primary} />
              </View>
              <Text style={styles.menuText}>Dark Mode</Text>
            </View>
            <Switch value={isDarkMode} onValueChange={toggleTheme} trackColor={{ false: theme.border, true: theme.primary }} thumbColor={theme.surface} />
          </View>

          <TouchableOpacity style={styles.menuItem} activeOpacity={0.7} onPress={handleHelpPress}>
            <View style={styles.menuItemLeft}>
              <View style={styles.menuIcon}>
                <MaterialCommunityIcons name="help-circle-outline" size={22} color={theme.primary} />
              </View>
              <Text style={styles.menuText}>Help & Support</Text>
            </View>
            <MaterialCommunityIcons name="chevron-right" size={24} color={theme.iconMuted} />
          </TouchableOpacity>

          <TouchableOpacity 
            style={[styles.menuItem, isLoggingOut && { opacity: 0.7 }]} 
            activeOpacity={0.7} 
            onPress={handleLogout}
            disabled={isLoggingOut}
          >
            <View style={styles.menuItemLeft}>
              <View style={[styles.menuIcon, { backgroundColor: '#FEE2E2' }]}>
                {isLoggingOut ? (
                  <ActivityIndicator size="small" color="#EF4444" />
                ) : (
                  <MaterialCommunityIcons name="logout" size={22} color="#EF4444" />
                )}
              </View>
              <Text style={[styles.menuText, { color: '#EF4444' }]}>
                {isLoggingOut ? 'Logging out...' : 'Logout'}
              </Text>
            </View>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};

const getStyles = (theme: ThemeColors) => StyleSheet.create({
  container: { flex: 1, backgroundColor: theme.background },
  header: { padding: 24, paddingTop: Platform.OS === 'ios' ? 20 : 40, backgroundColor: theme.surface, borderBottomWidth: 1, borderBottomColor: theme.border },
  headerTitle: { fontSize: 28, fontWeight: '800', color: theme.textMain },

  profileSection: { alignItems: 'center', paddingVertical: 30, backgroundColor: theme.surface, borderBottomWidth: 1, borderBottomColor: theme.border, marginBottom: 20 },
  avatarContainer: { width: 90, height: 90, borderRadius: 45, backgroundColor: theme.primary, alignItems: 'center', justifyContent: 'center', marginBottom: 16, elevation: 4, overflow: 'hidden' },
  avatarImage: { width: '100%', height: '100%', borderRadius: 45 },
  userName: { fontSize: 24, fontWeight: '700', color: theme.textMain, marginBottom: 6 },

  societyNameText: { fontSize: 14, color: theme.textMuted, marginBottom: 10, fontWeight: '500' },
  shiftBadge: { flexDirection: 'row', alignItems: 'center', backgroundColor: theme.primaryLight, paddingHorizontal: 12, paddingVertical: 4, borderRadius: 12, marginBottom: 10 },
  shiftText: { color: theme.primary, fontSize: 12, fontWeight: 'bold', marginLeft: 4 },

  deptBadge: { backgroundColor: theme.primaryLight, paddingHorizontal: 12, paddingVertical: 4, borderRadius: 12, marginBottom: 10 },
  deptText: { color: theme.primary, fontSize: 12, fontWeight: 'bold', textTransform: 'uppercase' },

  contactInfo: { marginTop: 16, alignItems: 'center' },
  contactRow: { flexDirection: 'row', alignItems: 'center', marginBottom: 6 },
  contactText: { fontSize: 14, color: theme.textMuted, marginLeft: 8, fontWeight: '500' },

  menuContainer: { paddingHorizontal: 20 },

  dutyCard: { backgroundColor: theme.surface, padding: 18, borderRadius: 16, marginBottom: 12, elevation: 1 },
  dutyInfo: { flexDirection: 'row', alignItems: 'center', marginBottom: 16 },
  endDutyBtn: { flexDirection: 'row', backgroundColor: '#EF4444', paddingVertical: 14, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
  endDutyBtnText: { color: '#FFF', fontSize: 15, fontWeight: 'bold', letterSpacing: 0.5 },

  completedBadge: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', paddingVertical: 14, backgroundColor: theme.status.resolved + '15', borderRadius: 12, borderWidth: 1, borderColor: theme.status.resolved + '40' },
  completedBadgeText: { color: theme.status.resolved, fontSize: 15, fontWeight: 'bold' },

  menuItem: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', backgroundColor: theme.surface, padding: 16, borderRadius: 16, marginBottom: 12, elevation: 1 },
  menuItemLeft: { flexDirection: 'row', alignItems: 'center' },
  menuIcon: { width: 42, height: 42, borderRadius: 12, backgroundColor: theme.primaryLight, alignItems: 'center', justifyContent: 'center', marginRight: 16 },
  menuText: { fontSize: 16, fontWeight: '600', color: theme.textMain },
  statusSubText: { fontSize: 12, color: theme.textMuted, marginTop: 2 },
});

export default WorkerProfileScreen;