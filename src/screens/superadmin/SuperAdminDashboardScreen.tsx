import React, { useState, useContext, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  TextInput,
  RefreshControl,
  Alert,
  StatusBar,
} from 'react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { useQuery } from '@tanstack/react-query';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import { ThemeContext } from '../../context/ThemeContext';
import { AuthContext } from '../../context/AuthContext';
import { ThemeColors, getCardElevation } from '../../theme/colors';
import { CollapsibleHeader, useCollapsibleHeader } from '../../components/CollapsibleHeader';
import { SkeletonList } from '../../components/SkeletonCard';
import { superAdminService } from '../../services/superAdminService';

const SuperAdminDashboardScreen = ({ navigation }: any) => {
  const { theme, isDarkMode } = useContext(ThemeContext);
  const { logout } = useContext(AuthContext);
  const styles = getStyles(theme);

  // Sticky Search Bar (58px)
  const { translateY, scrollHandler, contentTopPadding } = useCollapsibleHeader({
    subHeaderHeight: 58,
    hideSubHeader: false,
  });

  const [searchInput, setSearchInput] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [isSearchFocused, setIsSearchFocused] = useState(false);

  useEffect(() => {
    const handler = setTimeout(() => {
      setDebouncedSearch(searchInput.trim());
    }, 400);
    return () => clearTimeout(handler);
  }, [searchInput]);

  const {
    data: stats,
    isLoading: statsLoading,
    refetch: refetchStats,
  } = useQuery({
    queryKey: ['superAdminStats'],
    queryFn: superAdminService.getGlobalStats,
  });

  const {
    data: societiesRes,
    isLoading: listLoading,
    isRefetching,
    refetch: refetchSocieties,
  } = useQuery({
    queryKey: ['superAdminSocieties', debouncedSearch],
    queryFn: () =>
      superAdminService.getAllSocieties({ page: 1, limit: 15, search: debouncedSearch }),
  });

  const onRefresh = () => {
    refetchStats();
    refetchSocieties();
  };

  const handleLogout = () => {
    Alert.alert('Logout', 'Are you sure you want to logout?', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Logout', style: 'destructive', onPress: () => logout() },
    ]);
  };

  const renderStatCard = (
    title: string,
    value: string | number,
    subtext: string,
    icon: string,
    color: string,
    bgColor: string
  ) => (
    <View style={styles.statCard}>
      <View style={styles.statTopRow}>
        <View style={[styles.iconBox, { backgroundColor: bgColor }]}>
          <MaterialCommunityIcons name={icon} size={21} color={color} />
        </View>
        <Text style={[styles.statSubPill, { color }]}>{subtext}</Text>
      </View>
      <Text style={styles.statValue}>{value}</Text>
      <Text style={styles.statTitle}>{title}</Text>
    </View>
  );

  const renderSocietyCard = ({ item, index }: { item: any; index: number }) => {
    const isActive = item.isActive;
    const statusColor = isActive ? theme.semantic.success : theme.semantic.danger;
    const statusBg = isActive ? theme.semantic.successLight : theme.semantic.dangerLight;

    return (
      <Animated.View entering={FadeInDown.delay(Math.min(index * 45, 300)).duration(300)}>
        <TouchableOpacity
          activeOpacity={0.78}
          style={styles.societyCard}
          onPress={() => navigation.navigate('SocietyDetailsScreen', { societyId: item._id })}
        >
          <View style={styles.cardHeader}>
            <View style={styles.societyIconBox}>
              <MaterialCommunityIcons name="office-building" size={22} color={theme.primary} />
            </View>

            <View style={{ flex: 1, paddingRight: 8 }}>
              <Text style={styles.societyName} numberOfLines={1}>
                {item.name}
              </Text>
              <Text style={styles.societyLocation} numberOfLines={1}>
                {item.city}, {item.state}
              </Text>
            </View>

            <View style={styles.cardRightActions}>
              <View style={[styles.badge, { backgroundColor: statusBg }]}>
                <View style={[styles.statusDot, { backgroundColor: statusColor }]} />
                <Text style={[styles.badgeText, { color: statusColor }]}>
                  {isActive ? 'Active' : 'Suspended'}
                </Text>
              </View>

              <TouchableOpacity
                onPress={() => navigation.navigate('EditSocietyScreen', { society: item })}
                style={styles.editBtn}
                activeOpacity={0.75}
              >
                <MaterialCommunityIcons name="pencil-outline" size={17} color={theme.primary} />
              </TouchableOpacity>
            </View>
          </View>

          <View style={styles.countsRow}>
            <View style={styles.countPill}>
              <MaterialCommunityIcons
                name="home-account"
                size={15}
                color={theme.semantic.info}
              />
              <Text style={styles.countText}>
                {item.residentsCount ?? 0} Residents
              </Text>
            </View>

            <View style={styles.countPill}>
              <MaterialCommunityIcons
                name="account-hard-hat"
                size={15}
                color={theme.semantic.warning}
              />
              <Text style={styles.countText}>
                {item.workersCount ?? 0} Workers
              </Text>
            </View>

            <MaterialCommunityIcons
              name="chevron-right"
              size={19}
              color={theme.iconMuted}
              style={{ marginLeft: 'auto' }}
            />
          </View>
        </TouchableOpacity>
      </Animated.View>
    );
  };

  return (
    <View style={styles.container}>
      <StatusBar
        barStyle={isDarkMode ? 'light-content' : 'dark-content'}
        backgroundColor={theme.surface}
      />

      <CollapsibleHeader
        title="Super Admin"
        subtitle="All Societies Overview"
        translateY={translateY}
        rightElement={
          <View style={styles.headerActionsRow}>
            <TouchableOpacity
              style={styles.addBtn}
              activeOpacity={0.85}
              onPress={() => navigation.navigate('CreateSocietyScreen')}
            >
              <MaterialCommunityIcons name="plus" size={18} color="#FFFFFF" />
              <Text style={styles.addBtnText}>New</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.logoutBtn}
              activeOpacity={0.8}
              onPress={handleLogout}
            >
              <MaterialCommunityIcons name="logout" size={18} color={theme.semantic.danger} />
            </TouchableOpacity>
          </View>
        }
        subHeader={
          <View style={styles.searchWrapper}>
            <View
              style={[
                styles.searchBox,
                isSearchFocused && { borderColor: theme.primary, borderWidth: 1.5 },
              ]}
            >
              <MaterialCommunityIcons
                name="magnify"
                size={20}
                color={isSearchFocused ? theme.primary : theme.iconMuted}
              />
              <TextInput
                placeholder="Search society by name..."
                placeholderTextColor={theme.textMuted}
                value={searchInput}
                onChangeText={setSearchInput}
                onFocus={() => setIsSearchFocused(true)}
                onBlur={() => setIsSearchFocused(false)}
                style={styles.searchInput}
              />
              {searchInput.length > 0 && (
                <TouchableOpacity
                  onPress={() => setSearchInput('')}
                  hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
                >
                  <MaterialCommunityIcons name="close-circle" size={18} color={theme.iconMuted} />
                </TouchableOpacity>
              )}
            </View>
          </View>
        }
      />

      <Animated.FlatList
        data={societiesRes?.data?.societies || []}
        keyExtractor={(item) => item._id}
        renderItem={renderSocietyCard}
        onScroll={scrollHandler}
        scrollEventThrottle={16}
        contentContainerStyle={[styles.listContainer, { paddingTop: contentTopPadding }]}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={isRefetching}
            onRefresh={onRefresh}
            progressViewOffset={contentTopPadding}
            tintColor={theme.primary}
          />
        }
        ListHeaderComponent={
          <>
            {/* Global Stats Grid */}
            <Text style={styles.sectionLabel}>Platform Metrics</Text>
            {statsLoading ? (
              <SkeletonList count={4} variant="stat" />
            ) : (
              <Animated.View entering={FadeInDown.duration(320)} style={styles.statsGrid}>
                {renderStatCard(
                  'Societies',
                  stats?.societies?.total ?? 0,
                  `${stats?.societies?.active ?? 0} Active`,
                  'office-building',
                  theme.primary,
                  theme.primaryLight
                )}
                {renderStatCard(
                  'Residents',
                  stats?.residents?.total ?? 0,
                  `${stats?.residents?.active ?? 0} Active`,
                  'account-group',
                  theme.semantic.info,
                  theme.semantic.infoLight
                )}
                {renderStatCard(
                  'Workers',
                  stats?.workers?.total ?? 0,
                  `${stats?.workers?.onDuty ?? 0} On Duty`,
                  'account-hard-hat',
                  theme.semantic.warning,
                  theme.semantic.warningLight
                )}
                {renderStatCard(
                  'Pending Tickets',
                  stats?.pendingTickets ?? 0,
                  `${stats?.activeVisitors ?? 0} Visitors In`,
                  'ticket-outline',
                  theme.semantic.danger,
                  theme.semantic.dangerLight
                )}
              </Animated.View>
            )}

            <View style={styles.sectionHeaderRow}>
              <Text style={styles.sectionLabel}>
                Societies ({societiesRes?.totalCount ?? 0})
              </Text>
            </View>
          </>
        }
        ListEmptyComponent={
          listLoading ? (
            <SkeletonList count={4} />
          ) : (
            <View style={styles.emptyCard}>
              <MaterialCommunityIcons
                name="office-building-outline"
                size={38}
                color={theme.iconMuted}
              />
              <Text style={styles.emptyTitle}>No societies found</Text>
              <Text style={styles.emptySub}>
                {debouncedSearch
                  ? 'Try searching with a different society name.'
                  : 'Tap "+ New" in the top bar to onboard your first society.'}
              </Text>
            </View>
          )
        }
      />
    </View>
  );
};

const getStyles = (theme: ThemeColors) => {
  const cardElevation = getCardElevation(theme);

  return StyleSheet.create({
    container: { flex: 1, backgroundColor: theme.background },

    headerActionsRow: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 8,
    },
    addBtn: {
      flexDirection: 'row',
      alignItems: 'center',
      backgroundColor: theme.primary,
      paddingHorizontal: 12,
      paddingVertical: 7,
      borderRadius: 10,
      gap: 4,
    },
    addBtnText: { color: '#FFFFFF', fontWeight: '800', fontSize: 13 },
    logoutBtn: {
      width: 34,
      height: 34,
      borderRadius: 10,
      backgroundColor: theme.semantic.dangerLight,
      justifyContent: 'center',
      alignItems: 'center',
    },

    // Search Bar inside Sticky SubHeader
    searchWrapper: {
      paddingHorizontal: 18,
      paddingTop: 2,
      paddingBottom: 12,
    },
    searchBox: {
      flexDirection: 'row',
      alignItems: 'center',
      backgroundColor: theme.background,
      paddingHorizontal: 13,
      borderRadius: 12,
      borderWidth: 1,
      borderColor: theme.border,
      height: 44,
    },
    searchInput: {
      flex: 1,
      marginLeft: 8,
      fontSize: 14,
      color: theme.textMain,
      paddingVertical: 0,
    },

    listContainer: {
      paddingHorizontal: 18,
      paddingBottom: 36,
    },

    sectionHeaderRow: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      marginTop: 4,
    },
    sectionLabel: {
      fontSize: 12,
      fontWeight: '700',
      color: theme.textMuted,
      textTransform: 'uppercase',
      letterSpacing: 0.8,
      marginBottom: 10,
      marginLeft: 2,
    },

    // Stats Grid
    statsGrid: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      justifyContent: 'space-between',
      marginBottom: 10,
    },
    statCard: {
      ...cardElevation,
      width: '48.2%',
      padding: 15,
      borderRadius: 16,
      marginBottom: 12,
    },
    statTopRow: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      marginBottom: 12,
    },
    iconBox: {
      width: 40,
      height: 40,
      borderRadius: 12,
      justifyContent: 'center',
      alignItems: 'center',
    },
    statSubPill: {
      fontSize: 11,
      fontWeight: '700',
    },
    statValue: { fontSize: 24, fontWeight: '900', color: theme.textMain },
    statTitle: { fontSize: 12.5, fontWeight: '600', color: theme.textMuted, marginTop: 2 },

    // Society Cards
    societyCard: {
      ...cardElevation,
      padding: 15,
      borderRadius: 16,
      marginBottom: 12,
    },
    cardHeader: {
      flexDirection: 'row',
      alignItems: 'center',
      marginBottom: 12,
    },
    societyIconBox: {
      width: 42,
      height: 42,
      borderRadius: 13,
      backgroundColor: theme.primaryLight,
      alignItems: 'center',
      justifyContent: 'center',
      marginRight: 11,
    },
    societyName: { fontSize: 16, fontWeight: '700', color: theme.textMain },
    societyLocation: { fontSize: 12.5, color: theme.textMuted, marginTop: 2, fontWeight: '500' },

    cardRightActions: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 6,
    },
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
    badgeText: {
      fontSize: 10.5,
      fontWeight: '800',
      textTransform: 'uppercase',
    },
    editBtn: {
      width: 30,
      height: 30,
      borderRadius: 9,
      backgroundColor: theme.primaryLight,
      alignItems: 'center',
      justifyContent: 'center',
    },

    countsRow: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 16,
      paddingTop: 10,
      borderTopWidth: 1,
      borderTopColor: theme.border,
    },
    countPill: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 6,
    },
    countText: { fontSize: 12.5, fontWeight: '600', color: theme.textMain },

    // Empty State
    emptyCard: {
      ...cardElevation,
      padding: 28,
      borderRadius: 16,
      alignItems: 'center',
      marginTop: 12,
      borderStyle: 'dashed',
    },
    emptyTitle: { fontSize: 15, fontWeight: '700', color: theme.textMain, marginTop: 10 },
    emptySub: {
      fontSize: 12.5,
      color: theme.textMuted,
      textAlign: 'center',
      marginTop: 4,
      lineHeight: 18,
    },
  });
};

export default SuperAdminDashboardScreen;