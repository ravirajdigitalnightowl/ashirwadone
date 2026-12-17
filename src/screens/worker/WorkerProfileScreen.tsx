import React, { useContext, useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  Switch,
  StyleSheet,
  Alert,
  Image,
  ActivityIndicator,
  StatusBar,
} from 'react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import { ThemeContext } from '../../context/ThemeContext';
import { ThemeColors, getCardElevation } from '../../theme/colors';
import { AuthContext } from '../../context/AuthContext';
import { CollapsibleHeader, useCollapsibleHeader } from '../../components/CollapsibleHeader';

import { useToggleDuty, useTodayDutyStatus } from '../../hooks/useWorker';

const getInitials = (name?: string) => {
  if (!name) return 'W';
  const parts = name.trim().split(/\s+/);
  if (parts.length > 1) return (parts[0][0] + parts[1][0]).toUpperCase();
  return name.substring(0, 2).toUpperCase();
};

const WorkerProfileScreen = ({ navigation }: any) => {
  const { theme, isDarkMode, toggleTheme } = useContext(ThemeContext);
  const styles = getStyles(theme);
  const { translateY, scrollHandler, contentTopPadding } = useCollapsibleHeader();

  const { logout, userData } = useContext(AuthContext);

  const { data: dutyData, isLoading: isLoadingDuty } = useTodayDutyStatus();
  const { mutate: toggleDuty, isPending: isTogglingDuty } = useToggleDuty();

  const hasCheckedIn = dutyData?.hasCheckedIn;
  const checkOutTime = dutyData?.data?.checkOutTime;

  const isOnDuty = hasCheckedIn && !checkOutTime;
  const isShiftCompleted = hasCheckedIn && !!checkOutTime;

  const [isLoggingOut, setIsLoggingOut] = useState(false);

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
          },
        },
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

  const roleSummary = [
    userData?.designation || null,
    `${userData?.department || 'Operations'} Department`,
  ]
    .filter(Boolean)
    .join(' • ');

  const MenuItem = ({
    icon,
    title,
    subtitle,
    isSwitch,
    value,
    onToggle,
    onPress,
    danger,
    isLoading,
  }: any) => (
    <TouchableOpacity
      style={styles.menuItem}
      activeOpacity={isSwitch ? 1 : 0.7}
      onPress={onPress}
      disabled={isLoading || isSwitch}
    >
      <View style={styles.menuItemLeft}>
        <View style={[styles.menuIcon, danger && styles.logoutIconBg]}>
          {isLoading ? (
            <ActivityIndicator size="small" color={danger ? theme.semantic.danger : theme.primary} />
          ) : (
            <MaterialCommunityIcons
              name={icon}
              size={20}
              color={danger ? theme.semantic.danger : theme.primary}
            />
          )}
        </View>
        <View style={{ flex: 1 }}>
          <Text style={[styles.menuText, danger && styles.logoutText]}>
            {isLoading ? 'Logging out...' : title}
          </Text>
          {subtitle ? <Text style={styles.menuSubText}>{subtitle}</Text> : null}
        </View>
      </View>

      {isSwitch ? (
        <Switch
          value={value}
          onValueChange={onToggle}
          trackColor={{ false: theme.border, true: theme.primary }}
          thumbColor="#FFFFFF"
        />
      ) : (
        !isLoading && (
          <MaterialCommunityIcons name="chevron-right" size={22} color={theme.iconMuted} />
        )
      )}
    </TouchableOpacity>
  );

  return (
    <View style={styles.container}>
      <StatusBar
        barStyle={isDarkMode ? 'light-content' : 'dark-content'}
        backgroundColor={theme.surface}
      />

      <CollapsibleHeader
        title="Staff Profile"
        subtitle={userData?.societyId?.name || 'Duty & Account Settings'}
        translateY={translateY}
      />

      <Animated.ScrollView
        onScroll={scrollHandler}
        scrollEventThrottle={16}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={[styles.scrollContent, { paddingTop: contentTopPadding }]}
      >
        {/* Profile Hero Card */}
        <Animated.View entering={FadeInDown.duration(320)} style={styles.profileCard}>
          <View style={styles.avatarWrapper}>
            <View style={styles.avatarContainer}>
              {userData?.photoUrl ? (
                <Image source={{ uri: userData.photoUrl }} style={styles.avatarImage} />
              ) : (
                <Text style={styles.avatarInitials}>{getInitials(userData?.name)}</Text>
              )}
            </View>
            <View
              style={[
                styles.dutyStatusDot,
                {
                  backgroundColor: isOnDuty ? theme.semantic.success : theme.iconMuted,
                  borderColor: theme.surface,
                },
              ]}
            />
          </View>

          <Text style={styles.userName}>{userData?.name || 'Staff Worker'}</Text>

          {userData?.societyId?.name ? (
            <Text style={styles.societyNameText}>{userData.societyId.name}</Text>
          ) : null}

          <View style={styles.badgesWrap}>
            <View style={styles.deptBadge}>
              <MaterialCommunityIcons
                name={userData?.department === 'Security' ? 'shield-account' : 'account-hard-hat'}
                size={14}
                color={theme.primary}
              />
              <Text style={styles.deptText}>{roleSummary}</Text>
            </View>

            {(userData?.shiftStart || userData?.shiftEnd) && (
              <View style={styles.shiftBadge}>
                <MaterialCommunityIcons name="clock-outline" size={14} color={theme.semantic.info} />
                <Text style={styles.shiftText}>
                  Shift: {userData.shiftStart || 'N/A'} - {userData.shiftEnd || 'N/A'}
                </Text>
              </View>
            )}
          </View>

          {/* Contact Info Box */}
          <View style={styles.contactCard}>
            <View style={styles.contactRow}>
              <View style={styles.contactIconBox}>
                <MaterialCommunityIcons name="phone-outline" size={17} color={theme.primary} />
              </View>
              <Text style={styles.contactText}>{userData?.phone || 'N/A'}</Text>
            </View>

            {userData?.email ? (
              <>
                <View style={styles.contactDivider} />
                <View style={styles.contactRow}>
                  <View style={styles.contactIconBox}>
                    <MaterialCommunityIcons name="email-outline" size={17} color={theme.primary} />
                  </View>
                  <Text style={styles.contactText} numberOfLines={1}>
                    {userData.email}
                  </Text>
                </View>
              </>
            ) : null}
          </View>
        </Animated.View>

        {/* Duty Status Card */}
        <Animated.View entering={FadeInDown.delay(70).duration(320)}>
          <Text style={styles.sectionTitle}>Attendance & Shift</Text>
          <View
            style={[
              styles.dutyCard,
              isOnDuty && { borderColor: theme.semantic.success + '55', borderWidth: 1.5 },
            ]}
          >
            <View style={styles.dutyInfo}>
              <View
                style={[
                  styles.menuIcon,
                  {
                    backgroundColor: isOnDuty
                      ? theme.semantic.successLight
                      : isShiftCompleted
                      ? theme.semantic.infoLight
                      : theme.background,
                  },
                ]}
              >
                <MaterialCommunityIcons
                  name={
                    isOnDuty
                      ? 'clock-check-outline'
                      : isShiftCompleted
                      ? 'check-decagram-outline'
                      : 'account-off-outline'
                  }
                  size={22}
                  color={
                    isOnDuty
                      ? theme.semantic.success
                      : isShiftCompleted
                      ? theme.semantic.info
                      : theme.textMuted
                  }
                />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={styles.menuText}>Duty Status</Text>
                <Text
                  style={[
                    styles.statusSubText,
                    isOnDuty && { color: theme.semantic.success, fontWeight: '700' },
                  ]}
                >
                  {isLoadingDuty
                    ? 'Checking duty status...'
                    : isOnDuty
                    ? 'Active • Receiving Tasks'
                    : isShiftCompleted
                    ? 'Duty Ended For Today'
                    : 'Not Started Yet'}
                </Text>
              </View>
            </View>

            {isLoadingDuty ? (
              <ActivityIndicator color={theme.primary} style={{ paddingVertical: 10 }} />
            ) : isOnDuty ? (
              <TouchableOpacity
                style={[styles.endDutyBtn, isTogglingDuty && { opacity: 0.7 }]}
                activeOpacity={0.85}
                onPress={handleEndDuty}
                disabled={isTogglingDuty}
              >
                {isTogglingDuty ? (
                  <ActivityIndicator color="#FFFFFF" />
                ) : (
                  <>
                    <MaterialCommunityIcons
                      name="logout-variant"
                      size={19}
                      color="#FFFFFF"
                      style={{ marginRight: 8 }}
                    />
                    <Text style={styles.endDutyBtnText}>END DUTY (CHECK-OUT)</Text>
                  </>
                )}
              </TouchableOpacity>
            ) : isShiftCompleted ? (
              <View style={styles.completedBadge}>
                <MaterialCommunityIcons
                  name="check-all"
                  size={19}
                  color={theme.semantic.success}
                  style={{ marginRight: 6 }}
                />
                <Text style={styles.completedBadgeText}>Shift Completed</Text>
              </View>
            ) : null}
          </View>
        </Animated.View>

        {/* App Preferences */}
        <Animated.View entering={FadeInDown.delay(130).duration(320)}>
          <Text style={styles.sectionTitle}>App Preferences</Text>
          <View style={styles.menuGroup}>
            <MenuItem
              icon={isDarkMode ? 'weather-night' : 'weather-sunny'}
              title="Dark Mode"
              subtitle={isDarkMode ? 'Dark theme enabled' : 'Light theme enabled'}
              isSwitch
              value={isDarkMode}
              onToggle={toggleTheme}
            />
            <View style={styles.menuDivider} />
            <MenuItem
              icon="help-circle-outline"
              title="Help & Support"
              subtitle="Contact society office for profile changes"
              onPress={handleHelpPress}
            />
          </View>
        </Animated.View>

        {/* Account */}
        <Animated.View entering={FadeInDown.delay(190).duration(320)}>
          <Text style={styles.sectionTitle}>Account</Text>
          <View style={styles.menuGroup}>
            <MenuItem
              icon="logout"
              title="Logout"
              danger
              onPress={handleLogout}
              isLoading={isLoggingOut}
            />
          </View>
        </Animated.View>
      </Animated.ScrollView>
    </View>
  );
};

const getStyles = (theme: ThemeColors) => {
  const cardElevation = getCardElevation(theme);

  return StyleSheet.create({
    container: { flex: 1, backgroundColor: theme.background },
    scrollContent: { paddingHorizontal: 18, paddingBottom: 40 },

    profileCard: {
      ...cardElevation,
      alignItems: 'center',
      padding: 20,
      borderRadius: 20,
      marginBottom: 18,
    },
    avatarWrapper: {
      position: 'relative',
      marginBottom: 12,
    },
    avatarContainer: {
      width: 84,
      height: 84,
      borderRadius: 26,
      backgroundColor: theme.primaryLight,
      alignItems: 'center',
      justifyContent: 'center',
      overflow: 'hidden',
      borderWidth: 1.5,
      borderColor: theme.primary + '50',
    },
    avatarImage: { width: '100%', height: '100%' },
    avatarInitials: { fontSize: 30, fontWeight: '800', color: theme.primary },
    dutyStatusDot: {
      position: 'absolute',
      bottom: -2,
      right: -2,
      width: 16,
      height: 16,
      borderRadius: 8,
      borderWidth: 2.5,
    },

    userName: { fontSize: 21, fontWeight: '800', color: theme.textMain, marginBottom: 3 },
    societyNameText: {
      fontSize: 13.5,
      color: theme.textMuted,
      marginBottom: 12,
      fontWeight: '500',
    },

    badgesWrap: {
      alignItems: 'center',
      gap: 7,
      marginBottom: 16,
    },
    deptBadge: {
      flexDirection: 'row',
      alignItems: 'center',
      backgroundColor: theme.primaryLight,
      paddingHorizontal: 12,
      paddingVertical: 5,
      borderRadius: 20,
      gap: 6,
    },
    deptText: {
      color: theme.primary,
      fontSize: 11.5,
      fontWeight: '800',
      textTransform: 'uppercase',
      letterSpacing: 0.4,
    },
    shiftBadge: {
      flexDirection: 'row',
      alignItems: 'center',
      backgroundColor: theme.semantic.infoLight,
      paddingHorizontal: 12,
      paddingVertical: 4.5,
      borderRadius: 20,
      gap: 5,
    },
    shiftText: {
      color: theme.semantic.info,
      fontSize: 12,
      fontWeight: '700',
    },

    contactCard: {
      width: '100%',
      backgroundColor: theme.background,
      borderRadius: 14,
      padding: 12,
      borderWidth: 1,
      borderColor: theme.border,
    },
    contactRow: {
      flexDirection: 'row',
      alignItems: 'center',
      paddingVertical: 2,
    },
    contactIconBox: {
      width: 30,
      height: 30,
      borderRadius: 8,
      backgroundColor: theme.primaryLight,
      alignItems: 'center',
      justifyContent: 'center',
      marginRight: 10,
    },
    contactText: {
      fontSize: 14,
      color: theme.textMain,
      fontWeight: '600',
      flex: 1,
    },
    contactDivider: {
      height: 1,
      backgroundColor: theme.border,
      marginVertical: 9,
      marginLeft: 40,
    },

    sectionTitle: {
      fontSize: 12,
      fontWeight: '700',
      color: theme.textMuted,
      textTransform: 'uppercase',
      letterSpacing: 0.8,
      marginBottom: 8,
      marginTop: 6,
      marginLeft: 4,
    },

    dutyCard: {
      ...cardElevation,
      padding: 16,
      borderRadius: 16,
      marginBottom: 16,
    },
    dutyInfo: {
      flexDirection: 'row',
      alignItems: 'center',
    },
    endDutyBtn: {
      flexDirection: 'row',
      backgroundColor: theme.semantic.danger,
      paddingVertical: 14,
      borderRadius: 12,
      alignItems: 'center',
      justifyContent: 'center',
      marginTop: 14,
    },
    endDutyBtnText: {
      color: '#FFFFFF',
      fontSize: 14,
      fontWeight: '800',
      letterSpacing: 0.6,
    },
    completedBadge: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      paddingVertical: 12,
      backgroundColor: theme.semantic.successLight,
      borderRadius: 12,
      borderWidth: 1,
      borderColor: theme.semantic.success + '40',
      marginTop: 14,
    },
    completedBadgeText: {
      color: theme.semantic.success,
      fontSize: 14,
      fontWeight: '800',
    },

    menuGroup: {
      ...cardElevation,
      borderRadius: 16,
      overflow: 'hidden',
      marginBottom: 16,
    },
    menuItem: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      paddingVertical: 14,
      paddingHorizontal: 15,
    },
    menuItemLeft: { flexDirection: 'row', alignItems: 'center', flex: 1, paddingRight: 10 },
    menuIcon: {
      width: 38,
      height: 38,
      borderRadius: 11,
      backgroundColor: theme.primaryLight,
      alignItems: 'center',
      justifyContent: 'center',
      marginRight: 13,
    },
    menuText: { fontSize: 15, fontWeight: '700', color: theme.textMain },
    menuSubText: { fontSize: 12, color: theme.textMuted, marginTop: 1.5 },
    statusSubText: { fontSize: 12.5, color: theme.textMuted, marginTop: 2 },
    menuDivider: {
      height: 1,
      backgroundColor: theme.border,
      marginLeft: 66,
    },

    logoutText: { color: theme.semantic.danger },
    logoutIconBg: { backgroundColor: theme.semantic.dangerLight },
  });
};

export default WorkerProfileScreen;