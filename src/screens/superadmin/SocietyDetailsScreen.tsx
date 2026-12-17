import React, { useContext } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ActivityIndicator,
  RefreshControl,
  Alert,
  StatusBar,
} from 'react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import { ThemeContext } from '../../context/ThemeContext';
import { ThemeColors, getCardElevation } from '../../theme/colors';
import { CollapsibleHeader, useCollapsibleHeader } from '../../components/CollapsibleHeader';
import { SkeletonList } from '../../components/SkeletonCard';
import { superAdminService } from '../../services/superAdminService';

const getInitials = (name?: string) => {
  if (!name) return 'A';
  return name
    .trim()
    .split(/\s+/)
    .map((part) => part[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();
};

const SocietyDetailsScreen = ({ route, navigation }: any) => {
  const { societyId } = route.params;
  const { theme, isDarkMode } = useContext(ThemeContext);
  const styles = getStyles(theme);
  const queryClient = useQueryClient();
  const { translateY, scrollHandler, contentTopPadding } = useCollapsibleHeader();

  const { data, isLoading, isRefetching, refetch } = useQuery({
    queryKey: ['societyDetails', societyId],
    queryFn: () => superAdminService.getSocietyDetails(societyId),
  });

  const toggleStatusMutation = useMutation({
    mutationFn: () => superAdminService.toggleSocietyStatus(societyId),
    onSuccess: (res) => {
      queryClient.invalidateQueries({ queryKey: ['societyDetails', societyId] });
      queryClient.invalidateQueries({ queryKey: ['superAdminSocieties'] });
      queryClient.invalidateQueries({ queryKey: ['superAdminStats'] });
      Alert.alert('Success', res?.message || 'Society status updated.');
    },
    onError: (err: any) => {
      Alert.alert('Error', err?.response?.data?.message || 'Failed to update society status.');
    },
  });

  const { society, admin, stats } = data || {};

  const handleToggleStatus = () => {
    const isCurrentlyActive = society?.isActive;
    Alert.alert(
      isCurrentlyActive ? 'Suspend Society?' : 'Activate Society?',
      isCurrentlyActive
        ? `Are you sure you want to suspend "${society?.name}"? All linked admins, residents, and workers will also be deactivated.`
        : `Are you sure you want to activate "${society?.name}"? All linked users will regain access.`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: isCurrentlyActive ? 'Suspend' : 'Activate',
          style: isCurrentlyActive ? 'destructive' : 'default',
          onPress: () => toggleStatusMutation.mutate(),
        },
      ]
    );
  };

  const isActive = society?.isActive;
  const statusColor = isActive ? theme.semantic.success : theme.semantic.danger;
  const statusBg = isActive ? theme.semantic.successLight : theme.semantic.dangerLight;

  return (
    <View style={styles.container}>
      <StatusBar
        barStyle={isDarkMode ? 'light-content' : 'dark-content'}
        backgroundColor={theme.surface}
      />

      <CollapsibleHeader
        title={society?.name || 'Society Details'}
        subtitle={
          society?.city && society?.state
            ? `${society.city}, ${society.state}`
            : 'Society Overview & Stats'
        }
        onBack={() => navigation.goBack()}
        translateY={translateY}
        rightElement={
          society ? (
            <TouchableOpacity
              onPress={() => navigation.navigate('EditSocietyScreen', { society })}
              activeOpacity={0.75}
              style={styles.editHeaderBtn}
            >
              <MaterialCommunityIcons name="pencil-outline" size={18} color={theme.primary} />
            </TouchableOpacity>
          ) : null
        }
      />

      {isLoading && !isRefetching ? (
        <View style={{ paddingTop: contentTopPadding, paddingHorizontal: 18 }}>
          <SkeletonList count={2} variant="stat" />
          <SkeletonList count={3} />
        </View>
      ) : (
        <Animated.ScrollView
          onScroll={scrollHandler}
          scrollEventThrottle={16}
          contentContainerStyle={[styles.scrollContent, { paddingTop: contentTopPadding }]}
          showsVerticalScrollIndicator={false}
          refreshControl={
            <RefreshControl
              refreshing={isRefetching}
              onRefresh={refetch}
              progressViewOffset={contentTopPadding}
              tintColor={theme.primary}
            />
          }
        >
          {/* Society Address & Status */}
          <Animated.View entering={FadeInDown.duration(320)} style={styles.card}>
            <View style={styles.rowBetween}>
              <View style={styles.societyTitleRow}>
                <View style={styles.societyIconBox}>
                  <MaterialCommunityIcons name="office-building" size={22} color={theme.primary} />
                </View>
                <Text style={styles.cardTitle} numberOfLines={2}>
                  {society?.name}
                </Text>
              </View>

              <View style={[styles.badge, { backgroundColor: statusBg }]}>
                <View style={[styles.statusDot, { backgroundColor: statusColor }]} />
                <Text style={[styles.badgeText, { color: statusColor }]}>
                  {isActive ? 'Active' : 'Suspended'}
                </Text>
              </View>
            </View>

            <View style={styles.addressBox}>
              <MaterialCommunityIcons
                name="map-marker-outline"
                size={16}
                color={theme.iconMuted}
                style={{ marginTop: 2 }}
              />
              <Text style={styles.addressText}>
                {society?.fullAddress}, {society?.city}, {society?.state} - {society?.pincode}
              </Text>
            </View>
          </Animated.View>

          {/* Admin Info */}
          <Animated.View entering={FadeInDown.delay(60).duration(320)} style={styles.card}>
            <Text style={styles.sectionLabel}>SOCIETY ADMIN</Text>
            {admin ? (
              <View style={styles.adminRow}>
                <View style={styles.adminAvatar}>
                  <Text style={styles.adminAvatarText}>{getInitials(admin.name)}</Text>
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={styles.adminName}>{admin.name}</Text>
                  <Text style={styles.subText} numberOfLines={1}>
                    {admin.email}
                  </Text>
                  {admin.phone ? (
                    <Text style={styles.subText}>{admin.phone}</Text>
                  ) : null}
                </View>
              </View>
            ) : (
              <Text style={styles.subText}>No admin assigned</Text>
            )}
          </Animated.View>

          {/* People Stats (Residents & Workers) */}
          <Animated.View entering={FadeInDown.delay(110).duration(320)} style={styles.twoCol}>
            <View style={styles.miniCard}>
              <View style={styles.miniTopRow}>
                <View style={[styles.miniIconBox, { backgroundColor: theme.semantic.infoLight }]}>
                  <MaterialCommunityIcons
                    name="home-account"
                    size={21}
                    color={theme.semantic.info}
                  />
                </View>
                <View style={[styles.miniPill, { backgroundColor: theme.semantic.infoLight }]}>
                  <Text style={[styles.miniPillText, { color: theme.semantic.info }]}>
                    {stats?.residents?.active ?? 0} Active
                  </Text>
                </View>
              </View>
              <Text style={styles.bigNum}>{stats?.residents?.total ?? 0}</Text>
              <Text style={styles.miniTitle}>Residents</Text>
            </View>

            <View style={styles.miniCard}>
              <View style={styles.miniTopRow}>
                <View
                  style={[styles.miniIconBox, { backgroundColor: theme.semantic.warningLight }]}
                >
                  <MaterialCommunityIcons
                    name="account-hard-hat"
                    size={21}
                    color={theme.semantic.warning}
                  />
                </View>
                <View style={[styles.miniPill, { backgroundColor: theme.semantic.successLight }]}>
                  <Text style={[styles.miniPillText, { color: theme.semantic.success }]}>
                    {stats?.workers?.onDuty ?? 0} On Duty
                  </Text>
                </View>
              </View>
              <Text style={styles.bigNum}>{stats?.workers?.total ?? 0}</Text>
              <Text style={styles.miniTitle}>Workers</Text>
            </View>
          </Animated.View>

          {/* Tickets Breakdown */}
          <Animated.View entering={FadeInDown.delay(160).duration(320)} style={styles.card}>
            <Text style={styles.sectionLabel}>COMPLAINTS / TICKETS</Text>
            <View style={styles.ticketRow}>
              <View
                style={[styles.ticketItemBox, { backgroundColor: theme.semantic.dangerLight }]}
              >
                <Text style={[styles.ticketNum, { color: theme.semantic.danger }]}>
                  {stats?.tickets?.pending ?? 0}
                </Text>
                <Text style={[styles.ticketLabel, { color: theme.semantic.danger }]}>Pending</Text>
              </View>

              <View
                style={[styles.ticketItemBox, { backgroundColor: theme.semantic.warningLight }]}
              >
                <Text style={[styles.ticketNum, { color: theme.semantic.warning }]}>
                  {stats?.tickets?.inProgress ?? 0}
                </Text>
                <Text style={[styles.ticketLabel, { color: theme.semantic.warning }]}>
                  In-Progress
                </Text>
              </View>

              <View
                style={[styles.ticketItemBox, { backgroundColor: theme.semantic.successLight }]}
              >
                <Text style={[styles.ticketNum, { color: theme.semantic.success }]}>
                  {stats?.tickets?.resolved ?? 0}
                </Text>
                <Text style={[styles.ticketLabel, { color: theme.semantic.success }]}>
                  Resolved
                </Text>
              </View>
            </View>
          </Animated.View>

          {/* Operations Summary */}
          <Animated.View entering={FadeInDown.delay(210).duration(320)} style={styles.card}>
            <Text style={styles.sectionLabel}>OPERATIONS</Text>

            <View style={styles.opsRow}>
              <View style={styles.opsLeft}>
                <View style={[styles.opsIconBox, { backgroundColor: theme.primaryLight }]}>
                  <MaterialCommunityIcons
                    name="account-check-outline"
                    size={17}
                    color={theme.primary}
                  />
                </View>
                <Text style={styles.opsLabel}>Active Visitors Inside</Text>
              </View>
              <Text style={[styles.opsValue, { color: theme.primary }]}>
                {stats?.activeVisitors ?? 0}
              </Text>
            </View>

            <View style={styles.opsRow}>
              <View style={styles.opsLeft}>
                <View style={[styles.opsIconBox, { backgroundColor: theme.semantic.infoLight }]}>
                  <MaterialCommunityIcons
                    name="office-building-cog-outline"
                    size={17}
                    color={theme.semantic.info}
                  />
                </View>
                <Text style={styles.opsLabel}>Departments</Text>
              </View>
              <Text style={styles.opsValue}>{stats?.totalDepartments ?? 0}</Text>
            </View>

            <View style={[styles.opsRow, { borderBottomWidth: 0, paddingBottom: 2 }]}>
              <View style={styles.opsLeft}>
                <View
                  style={[styles.opsIconBox, { backgroundColor: theme.semantic.warningLight }]}
                >
                  <MaterialCommunityIcons
                    name="bullhorn-outline"
                    size={17}
                    color={theme.semantic.warning}
                  />
                </View>
                <Text style={styles.opsLabel}>Announcements / Posts</Text>
              </View>
              <Text style={styles.opsValue}>{stats?.totalPosts ?? 0}</Text>
            </View>
          </Animated.View>

          {/* Suspend / Activate Society Button */}
          <Animated.View entering={FadeInDown.delay(260).duration(320)}>
            <TouchableOpacity
              activeOpacity={0.82}
              disabled={toggleStatusMutation.isPending}
              onPress={handleToggleStatus}
              style={[
                styles.statusBtn,
                {
                  backgroundColor: isActive
                    ? theme.semantic.dangerLight
                    : theme.semantic.successLight,
                  borderColor: isActive
                    ? theme.semantic.danger + '40'
                    : theme.semantic.success + '40',
                },
              ]}
            >
              {toggleStatusMutation.isPending ? (
                <ActivityIndicator
                  size="small"
                  color={isActive ? theme.semantic.danger : theme.semantic.success}
                />
              ) : (
                <>
                  <MaterialCommunityIcons
                    name={isActive ? 'block-helper' : 'check-circle-outline'}
                    size={18}
                    color={isActive ? theme.semantic.danger : theme.semantic.success}
                  />
                  <Text
                    style={[
                      styles.statusBtnText,
                      { color: isActive ? theme.semantic.danger : theme.semantic.success },
                    ]}
                  >
                    {isActive ? 'Suspend Society' : 'Activate Society'}
                  </Text>
                </>
              )}
            </TouchableOpacity>
          </Animated.View>
        </Animated.ScrollView>
      )}
    </View>
  );
};

const getStyles = (theme: ThemeColors) => {
  const cardElevation = getCardElevation(theme);

  return StyleSheet.create({
    container: { flex: 1, backgroundColor: theme.background },
    scrollContent: { paddingHorizontal: 18, paddingBottom: 36 },

    editHeaderBtn: {
      width: 34,
      height: 34,
      borderRadius: 10,
      backgroundColor: theme.primaryLight,
      alignItems: 'center',
      justifyContent: 'center',
    },

    card: {
      ...cardElevation,
      padding: 16,
      borderRadius: 16,
      marginBottom: 14,
    },
    rowBetween: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'flex-start',
    },
    societyTitleRow: {
      flexDirection: 'row',
      alignItems: 'center',
      flex: 1,
      paddingRight: 10,
    },
    societyIconBox: {
      width: 40,
      height: 40,
      borderRadius: 12,
      backgroundColor: theme.primaryLight,
      alignItems: 'center',
      justifyContent: 'center',
      marginRight: 11,
    },
    cardTitle: { fontSize: 17, fontWeight: '800', color: theme.textMain, flex: 1 },

    badge: {
      flexDirection: 'row',
      alignItems: 'center',
      paddingHorizontal: 9,
      paddingVertical: 4,
      borderRadius: 8,
      gap: 5,
    },
    statusDot: {
      width: 6,
      height: 6,
      borderRadius: 3,
    },
    badgeText: { fontSize: 11, fontWeight: '800', textTransform: 'uppercase' },

    addressBox: {
      flexDirection: 'row',
      alignItems: 'flex-start',
      backgroundColor: theme.background,
      padding: 11,
      borderRadius: 11,
      borderWidth: 1,
      borderColor: theme.border,
      marginTop: 12,
      gap: 7,
    },
    addressText: {
      flex: 1,
      fontSize: 13,
      lineHeight: 19,
      color: theme.textMuted,
      fontWeight: '500',
    },

    sectionLabel: {
      fontSize: 11.5,
      fontWeight: '700',
      letterSpacing: 0.8,
      color: theme.textMuted,
      marginBottom: 10,
    },

    adminRow: {
      flexDirection: 'row',
      alignItems: 'center',
    },
    adminAvatar: {
      width: 44,
      height: 44,
      borderRadius: 14,
      backgroundColor: theme.primaryLight,
      alignItems: 'center',
      justifyContent: 'center',
      marginRight: 12,
    },
    adminAvatarText: {
      fontSize: 15,
      fontWeight: '800',
      color: theme.primary,
    },
    adminName: { fontSize: 15.5, fontWeight: '700', color: theme.textMain, marginBottom: 2 },
    subText: { fontSize: 12.5, lineHeight: 18, color: theme.textMuted, fontWeight: '500' },

    twoCol: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      marginBottom: 14,
    },
    miniCard: {
      ...cardElevation,
      width: '48.2%',
      padding: 15,
      borderRadius: 16,
    },
    miniTopRow: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      marginBottom: 12,
    },
    miniIconBox: {
      width: 38,
      height: 38,
      borderRadius: 11,
      alignItems: 'center',
      justifyContent: 'center',
    },
    miniPill: {
      paddingHorizontal: 8,
      paddingVertical: 3,
      borderRadius: 7,
    },
    miniPillText: {
      fontSize: 10.5,
      fontWeight: '800',
    },
    bigNum: { fontSize: 25, fontWeight: '900', color: theme.textMain },
    miniTitle: { fontSize: 13.5, fontWeight: '600', color: theme.textMuted, marginTop: 2 },

    ticketRow: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      gap: 8,
    },
    ticketItemBox: {
      flex: 1,
      alignItems: 'center',
      paddingVertical: 12,
      borderRadius: 12,
    },
    ticketNum: { fontSize: 21, fontWeight: '900' },
    ticketLabel: { fontSize: 11.5, fontWeight: '700', marginTop: 2 },

    opsRow: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      paddingVertical: 11,
      borderBottomWidth: 1,
      borderBottomColor: theme.border,
    },
    opsLeft: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 10,
    },
    opsIconBox: {
      width: 32,
      height: 32,
      borderRadius: 9,
      alignItems: 'center',
      justifyContent: 'center',
    },
    opsLabel: { fontSize: 14, fontWeight: '600', color: theme.textMain },
    opsValue: { fontSize: 15, fontWeight: '800', color: theme.textMain },

    statusBtn: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      paddingVertical: 15,
      borderRadius: 14,
      borderWidth: 1,
      gap: 8,
      marginTop: 4,
    },
    statusBtnText: { fontSize: 15, fontWeight: '800', letterSpacing: 0.3 },
  });
};

export default SocietyDetailsScreen;