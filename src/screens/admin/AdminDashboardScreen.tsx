import React, { useContext } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  RefreshControl,
} from 'react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import { ThemeContext } from '../../context/ThemeContext';
import { ThemeColors, getCardElevation } from '../../theme/colors';
import { AuthContext } from '../../context/AuthContext';
import { CollapsibleHeader, useCollapsibleHeader } from '../../components/CollapsibleHeader';
import { SkeletonList } from '../../components/SkeletonCard';

import { useAdminStats, useAllTickets } from '../../hooks/useAdmin';

const AdminDashboardScreen = ({ navigation }: any) => {
  const { theme } = useContext(ThemeContext);
  const styles = getStyles(theme);
  const { userData } = useContext(AuthContext);
  const { translateY, scrollHandler, contentTopPadding } = useCollapsibleHeader();

  // 1. Fetch Stats
  const {
    data: statsRes,
    isLoading: loadingStats,
    refetch: refetchStats,
    isRefetching: isRefetchingStats,
  } = useAdminStats();

  // 2. Fetch Latest Tickets (Default 'All' & 'This Month')
  const {
    data: ticketsRes,
    isLoading: loadingTickets,
    refetch: refetchTickets,
    isRefetching: isRefetchingTickets,
  } = useAllTickets('All', 'This Month');

  const stats = statsRes?.data || {};
  const allFetchedTickets = ticketsRes?.pages?.flatMap((page) => page?.data?.tickets || []) || [];
  const recentComplaints = allFetchedTickets.slice(0, 4);

  const isLoading = loadingStats || loadingTickets;
  const isRefetching = isRefetchingStats || isRefetchingTickets;

  const onRefresh = () => {
    refetchStats();
    refetchTickets();
  };

  const firstName = userData?.name?.split(' ')[0] || 'Admin';
  const headerSubtitle = userData?.societyId?.name
    ? `${userData.societyId.name} • Hi, ${firstName}`
    : `Welcome back, ${firstName}`;

  const StatCard = ({ title, count, icon, color, bgColor, onPress }: any) => (
    <TouchableOpacity
      style={styles.statCard}
      activeOpacity={0.8}
      onPress={onPress}
    >
      <View style={styles.statTopRow}>
        <View style={[styles.iconBox, { backgroundColor: bgColor }]}>
          <MaterialCommunityIcons name={icon} size={24} color={color} />
        </View>
        <MaterialCommunityIcons name="arrow-top-right" size={18} color={theme.iconMuted} />
      </View>
      <Text style={styles.statCount}>{count ?? 0}</Text>
      <Text style={styles.statTitle}>{title}</Text>
    </TouchableOpacity>
  );

  return (
    <View style={styles.container}>
      <CollapsibleHeader
        title="Overview"
        subtitle={headerSubtitle}
        translateY={translateY}
        rightElement={
          <TouchableOpacity
            onPress={() => navigation.navigate('AdminVisitorsScreen')}
            activeOpacity={0.8}
            style={styles.gateHeaderBtn}
          >
            <MaterialCommunityIcons name="boom-gate" size={16} color={theme.primary} />
            <Text style={styles.gateHeaderText}>Gate</Text>
          </TouchableOpacity>
        }
      />

      <Animated.ScrollView
        onScroll={scrollHandler}
        scrollEventThrottle={16}
        contentContainerStyle={[styles.scrollContent, { paddingTop: contentTopPadding }]}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={isRefetching}
            onRefresh={onRefresh}
            progressViewOffset={contentTopPadding}
            tintColor={theme.primary}
          />
        }
      >
        {isLoading && !isRefetching ? (
          <>
            <SkeletonList count={4} variant="stat" />
            <SkeletonList count={3} containerStyle={{ marginTop: 10 }} />
          </>
        ) : (
          <>
            {/* SUMMARY GRID */}
            <Text style={styles.sectionTitle}>Society Metrics</Text>
            <Animated.View entering={FadeInDown.duration(350)} style={styles.gridContainer}>
              <StatCard
                title="Total Residents"
                count={stats.totalResidents}
                icon="home-group"
                color={theme.primary}
                bgColor={theme.primaryLight}
                onPress={() => navigation.navigate('ResidentsTab')}
              />
              <StatCard
                title="Active Staff"
                count={stats.totalWorkers}
                icon="account-hard-hat"
                color={theme.semantic.info}
                bgColor={theme.semantic.infoLight}
                onPress={() => navigation.navigate('StaffTab')}
              />
              <StatCard
                title="Pending Complaints"
                count={stats.pending}
                icon="alert-circle-outline"
                color={theme.semantic.warning}
                bgColor={theme.semantic.warningLight}
                onPress={() => navigation.navigate('ComplaintsTab')}
              />
              <StatCard
                title="Active Visitors"
                count={stats.activeVisitors}
                icon="boom-gate"
                color={theme.semantic.success}
                bgColor={theme.semantic.successLight}
                onPress={() => navigation.navigate('AdminVisitorsScreen')}
              />
            </Animated.View>

            {/* QUICK ACTIONS */}
            <Text style={styles.sectionTitle}>Quick Actions</Text>
            <Animated.View entering={FadeInDown.delay(80).duration(350)} style={styles.actionContainer}>
              <TouchableOpacity
                style={styles.actionBtn}
                activeOpacity={0.8}
                onPress={() => navigation.navigate('AddResidentScreen')}
              >
                <View style={styles.actionIconBox}>
                  <MaterialCommunityIcons name="account-plus-outline" size={22} color={theme.primary} />
                </View>
                <Text style={styles.actionText}>Add Resident</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.actionBtn}
                activeOpacity={0.8}
                onPress={() => navigation.navigate('AddWorkerScreen')}
              >
                <View style={[styles.actionIconBox, { backgroundColor: theme.semantic.infoLight }]}>
                  <MaterialCommunityIcons name="account-hard-hat" size={22} color={theme.semantic.info} />
                </View>
                <Text style={styles.actionText}>Add Staff</Text>
              </TouchableOpacity>
            </Animated.View>

            {/* LATEST 4 COMPLAINTS SECTION */}
            <View style={styles.recentHeader}>
              <Text style={styles.sectionTitle}>Recent Complaints</Text>
              <TouchableOpacity onPress={() => navigation.navigate('ComplaintsTab')}>
                <Text style={styles.seeAllText}>See All</Text>
              </TouchableOpacity>
            </View>

            {recentComplaints.length === 0 ? (
              <View style={styles.emptyCard}>
                <MaterialCommunityIcons name="check-all" size={32} color={theme.semantic.success} />
                <Text style={styles.emptyText}>No recent complaints!</Text>
              </View>
            ) : (
              recentComplaints.map((ticket: any, index: number) => {
                const statusColor =
                  ticket.status === 'Pending'
                    ? theme.status.pending
                    : ticket.status === 'Resolved'
                    ? theme.status.resolved
                    : theme.status.inProgress;
                const flatNo = ticket.createdBy?.flatNo || 'N/A';

                return (
                  <Animated.View
                    key={ticket._id}
                    entering={FadeInDown.delay(120 + index * 50).duration(320)}
                  >
                    <TouchableOpacity
                      style={styles.ticketCard}
                      activeOpacity={0.75}
                      onPress={() => navigation.navigate('TicketDetails', { ticketId: ticket._id })}
                    >
                      <View style={styles.ticketHeader}>
                        <Text style={styles.ticketTitle} numberOfLines={1}>
                          {ticket.title}
                        </Text>
                        <View style={[styles.badge, { backgroundColor: statusColor }]}>
                          <Text style={styles.badgeText}>{ticket.status}</Text>
                        </View>
                      </View>

                      <View style={styles.ticketFooter}>
                        <View style={styles.flatRow}>
                          <MaterialCommunityIcons name="home-outline" size={14} color={theme.iconMuted} />
                          <Text style={styles.ticketAddress}>Flat {flatNo}</Text>
                        </View>
                        <Text style={styles.ticketTime}>
                          {new Date(ticket.createdAt).toLocaleDateString([], {
                            month: 'short',
                            day: 'numeric',
                          })}
                        </Text>
                      </View>
                    </TouchableOpacity>
                  </Animated.View>
                );
              })
            )}
          </>
        )}
      </Animated.ScrollView>
    </View>
  );
};

const getStyles = (theme: ThemeColors) => {
  const cardElevation = getCardElevation(theme);

  return StyleSheet.create({
    container: { flex: 1, backgroundColor: theme.background },
    scrollContent: { paddingHorizontal: 18, paddingBottom: 32 },

    gateHeaderBtn: {
      flexDirection: 'row',
      alignItems: 'center',
      backgroundColor: theme.primaryLight,
      paddingHorizontal: 11,
      paddingVertical: 6,
      borderRadius: 10,
      gap: 5,
    },
    gateHeaderText: {
      fontSize: 12.5,
      fontWeight: '700',
      color: theme.primary,
    },

    sectionTitle: {
      fontSize: 12,
      fontWeight: '700',
      color: theme.textMuted,
      textTransform: 'uppercase',
      letterSpacing: 0.8,
      marginBottom: 12,
      marginTop: 6,
    },

    gridContainer: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      justifyContent: 'space-between',
      marginBottom: 12,
    },
    statCard: {
      ...cardElevation,
      width: '48%',
      padding: 16,
      borderRadius: 16,
      marginBottom: 14,
    },
    statTopRow: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'flex-start',
      marginBottom: 14,
    },
    iconBox: {
      width: 44,
      height: 44,
      borderRadius: 12,
      alignItems: 'center',
      justifyContent: 'center',
    },
    statCount: { fontSize: 26, fontWeight: '900', color: theme.textMain, marginBottom: 3 },
    statTitle: { fontSize: 12.5, color: theme.textMuted, fontWeight: '600' },

    actionContainer: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 18 },
    actionBtn: {
      ...cardElevation,
      width: '48%',
      flexDirection: 'row',
      alignItems: 'center',
      padding: 14,
      borderRadius: 14,
    },
    actionIconBox: {
      width: 40,
      height: 40,
      borderRadius: 12,
      backgroundColor: theme.primaryLight,
      alignItems: 'center',
      justifyContent: 'center',
      marginRight: 10,
    },
    actionText: { fontSize: 13.5, fontWeight: '700', color: theme.textMain, flexShrink: 1 },

    recentHeader: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      marginTop: 4,
    },
    seeAllText: { fontSize: 12.5, fontWeight: '700', color: theme.primary, marginBottom: 12 },

    ticketCard: {
      ...cardElevation,
      padding: 15,
      borderRadius: 14,
      marginBottom: 10,
    },
    ticketHeader: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      marginBottom: 8,
    },
    ticketTitle: { fontSize: 15.5, fontWeight: '700', color: theme.textMain, flex: 1, marginRight: 10 },
    badge: { paddingHorizontal: 9, paddingVertical: 3.5, borderRadius: 7 },
    badgeText: { color: '#FFFFFF', fontSize: 10, fontWeight: '800', textTransform: 'uppercase' },
    ticketFooter: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
    flatRow: { flexDirection: 'row', alignItems: 'center', gap: 4 },
    ticketAddress: { fontSize: 12.5, color: theme.textMuted, fontWeight: '600' },
    ticketTime: { fontSize: 12, color: theme.textMuted },

    emptyCard: {
      ...cardElevation,
      padding: 24,
      borderRadius: 14,
      alignItems: 'center',
      borderStyle: 'dashed',
    },
    emptyText: { fontSize: 13.5, color: theme.textMuted, marginTop: 8, fontWeight: '600' },
  });
};

export default AdminDashboardScreen;