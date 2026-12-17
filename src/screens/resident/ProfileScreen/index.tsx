import React, { useContext, useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  Switch,
  Alert,
  ActivityIndicator,
  StatusBar,
} from 'react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import { getStyles } from './styles';
import { ThemeContext } from '../../../context/ThemeContext';
import { AuthContext } from '../../../context/AuthContext';
import { CollapsibleHeader, useCollapsibleHeader } from '../../../components/CollapsibleHeader';

const getInitials = (name?: string) => {
  if (!name) return 'U';
  const parts = name.trim().split(/\s+/);
  if (parts.length > 1) return (parts[0][0] + parts[1][0]).toUpperCase();
  return name.substring(0, 2).toUpperCase();
};

const ProfileScreen: React.FC<{ navigation: any }> = ({ navigation }) => {
  const { theme, isDarkMode, toggleTheme } = useContext(ThemeContext);
  const styles = getStyles(theme);
  const { logout, userData } = useContext(AuthContext);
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

  const handleHelpPress = () => {
    Alert.alert(
      'Help & Support',
      'For any updates regarding your profile, contact details, or flat information, please reach out to the society administration office.',
      [{ text: 'OK', style: 'default' }]
    );
  };

  const flatDetails = userData?.flatNo
    ? [
        userData?.tower ? `Tower ${userData.tower}` : null,
        userData?.floor ? `Floor ${userData.floor}` : null,
        `Flat ${userData.flatNo}`,
      ]
        .filter(Boolean)
        .join(' • ')
    : 'Resident Member';

  const MenuItem = ({
    icon,
    iconColor,
    iconBg,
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
        <View
          style={[
            styles.menuIcon,
            iconBg ? { backgroundColor: iconBg } : null,
            danger && styles.logoutIconBg,
          ]}
        >
          {isLoading ? (
            <ActivityIndicator size="small" color={danger ? theme.semantic.danger : theme.primary} />
          ) : (
            <MaterialCommunityIcons
              name={icon}
              size={20}
              color={danger ? theme.semantic.danger : iconColor || theme.primary}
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
        title="My Profile"
        subtitle={userData?.societyId?.name || 'Resident Account'}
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
            <Text style={styles.avatarText}>{getInitials(userData?.name)}</Text>
          </View>

          <Text style={styles.userName}>{userData?.name || 'Resident'}</Text>

          {userData?.societyId?.name ? (
            <Text style={styles.societyName}>{userData.societyId.name}</Text>
          ) : null}

          <View style={styles.flatBadge}>
            <MaterialCommunityIcons name="home-outline" size={14} color={theme.primary} />
            <Text style={styles.flatDetails}>{flatDetails}</Text>
          </View>

          {(userData?.phone || userData?.email) && (
            <View style={styles.contactCard}>
              {userData?.phone ? (
                <View style={styles.contactRow}>
                  <View style={styles.contactIconBox}>
                    <MaterialCommunityIcons name="phone-outline" size={17} color={theme.primary} />
                  </View>
                  <Text style={styles.contactText}>{userData.phone}</Text>
                </View>
              ) : null}

              {userData?.phone && userData?.email ? <View style={styles.contactDivider} /> : null}

              {userData?.email ? (
                <View style={styles.contactRow}>
                  <View style={styles.contactIconBox}>
                    <MaterialCommunityIcons name="email-outline" size={17} color={theme.primary} />
                  </View>
                  <Text style={styles.contactText} numberOfLines={1}>
                    {userData.email}
                  </Text>
                </View>
              ) : null}
            </View>
          )}
        </Animated.View>

        {/* Community & Alerts Section */}
        <Animated.View entering={FadeInDown.delay(70).duration(320)}>
          <Text style={styles.sectionTitle}>Community & Alerts</Text>
          <View style={styles.menuGroup}>
            <MenuItem
              icon="bullhorn-outline"
              title="Notice Board"
              subtitle="Society announcements, events & alerts"
              onPress={() => navigation.navigate('NoticeBoardScreen')}
            />
            <View style={styles.menuDivider} />
            <MenuItem
              icon="bell-alert-outline"
              iconColor={theme.semantic.warning}
              iconBg={theme.semantic.warningLight}
              title="Fix Gate Alerts"
              subtitle="Troubleshoot lock-screen visitor notifications"
              onPress={() => navigation.navigate('NotificationTroubleshootScreen')}
            />
          </View>
        </Animated.View>

        {/* App Preferences Section */}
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
              subtitle="Contact society office for profile updates"
              onPress={handleHelpPress}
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

export default ProfileScreen;