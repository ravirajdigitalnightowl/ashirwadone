import React, { useContext, useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  Switch,
  StyleSheet,
  ActivityIndicator,
} from 'react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import { ThemeContext } from '../../context/ThemeContext';
import { ThemeColors, getCardElevation } from '../../theme/colors';
import { AuthContext } from '../../context/AuthContext';
import { CollapsibleHeader, useCollapsibleHeader } from '../../components/CollapsibleHeader';

interface AdminProfileProps {
  navigation: any;
}

const AdminProfileScreen: React.FC<AdminProfileProps> = ({ navigation }) => {
  const { theme, isDarkMode, toggleTheme } = useContext(ThemeContext);
  const { logout, userData } = useContext(AuthContext);
  const styles = getStyles(theme);
  const { translateY, scrollHandler, contentTopPadding } = useCollapsibleHeader();

  const [isLoggingOut, setIsLoggingOut] = useState(false);

  const handleLogout = async () => {
    setIsLoggingOut(true);
    try {
      await logout();
    } catch (error) {
      console.log('Logout error', error);
      setIsLoggingOut(false);
    }
  };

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
      <CollapsibleHeader
        title="Admin Profile"
        subtitle={userData?.societyId?.name || 'Account & Society Controls'}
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
          <View style={styles.avatarContainer}>
            <MaterialCommunityIcons name="shield-crown-outline" size={42} color={theme.primary} />
          </View>

          <Text style={styles.userName}>{userData?.name || 'Admin User'}</Text>

          {userData?.societyId?.name ? (
            <Text style={styles.societyNameText}>{userData.societyId.name}</Text>
          ) : null}

          <View style={styles.roleBadge}>
            <Text style={styles.roleText}>ADMINISTRATOR</Text>
          </View>

          {/* Contact Info Box */}
          <View style={styles.contactCard}>
            <View style={styles.contactRow}>
              <View style={styles.contactIconBox}>
                <MaterialCommunityIcons name="email-outline" size={17} color={theme.primary} />
              </View>
              <Text style={styles.contactText} numberOfLines={1}>
                {userData?.email || 'admin@society.com'}
              </Text>
            </View>

            {userData?.phone ? (
              <>
                <View style={styles.contactDivider} />
                <View style={styles.contactRow}>
                  <View style={styles.contactIconBox}>
                    <MaterialCommunityIcons name="phone-outline" size={17} color={theme.primary} />
                  </View>
                  <Text style={styles.contactText}>{userData.phone}</Text>
                </View>
              </>
            ) : null}
          </View>
        </Animated.View>

        {/* Society Management Section */}
        <Animated.View entering={FadeInDown.delay(70).duration(320)}>
          <Text style={styles.sectionTitle}>Society Management</Text>
          <View style={styles.menuGroup}>
            {/* Society Branding currently hidden as requested */}
            {/* <MenuItem
              icon="palette-outline"
              title="Society Branding"
              onPress={() => navigation.navigate('SocietyBrandingScreen')}
            />
            <View style={styles.menuDivider} /> */}

            <MenuItem
              icon="bullhorn-outline"
              title="Notice Board"
              subtitle="Publish announcements & alerts"
              onPress={() => navigation.navigate('AdminPostsListScreen')}
            />
            <View style={styles.menuDivider} />
            <MenuItem
              icon="clock-time-eight-outline"
              title="Attendance Report"
              subtitle="Daily & monthly staff logs"
              onPress={() => navigation.navigate('AttendanceReportScreen')}
            />
          </View>
        </Animated.View>

        {/* App Settings Section */}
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
          </View>
        </Animated.View>

        {/* Account Section */}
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
    avatarContainer: {
      width: 84,
      height: 84,
      borderRadius: 26,
      backgroundColor: theme.primaryLight,
      alignItems: 'center',
      justifyContent: 'center',
      marginBottom: 12,
      borderWidth: 1.5,
      borderColor: theme.primary + '50',
    },
    userName: { fontSize: 21, fontWeight: '800', color: theme.textMain, marginBottom: 3 },
    societyNameText: {
      fontSize: 13.5,
      color: theme.textMuted,
      marginBottom: 10,
      fontWeight: '500',
    },
    roleBadge: {
      backgroundColor: theme.primaryLight,
      paddingHorizontal: 14,
      paddingVertical: 5,
      borderRadius: 20,
      marginBottom: 18,
    },
    roleText: {
      color: theme.primary,
      fontSize: 11,
      fontWeight: '800',
      textTransform: 'uppercase',
      letterSpacing: 1,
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
    menuDivider: {
      height: 1,
      backgroundColor: theme.border,
      marginLeft: 66,
    },

    logoutText: { color: theme.semantic.danger },
    logoutIconBg: { backgroundColor: theme.semantic.dangerLight },
  });
};

export default AdminProfileScreen;