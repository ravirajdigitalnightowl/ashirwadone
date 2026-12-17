import React, { useContext, useCallback } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StatusBar,
  StyleSheet,
  ActivityIndicator,
  RefreshControl,
  Modal,
  Alert,
} from 'react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import { ThemeContext } from '../../context/ThemeContext';
import { ThemeColors, getCardElevation } from '../../theme/colors';
import { AuthContext } from '../../context/AuthContext';
import { CollapsibleHeader, useCollapsibleHeader } from '../../components/CollapsibleHeader';
import { SkeletonList } from '../../components/SkeletonCard';

// Real Hook Import
import { useWorkerTasks, useTodayDutyStatus, useToggleDuty } from '../../hooks/useWorker';

const WorkerDashboardScreen: React.FC<{ navigation: any }> = ({ navigation }) => {
  const { theme, isDarkMode } = useContext(ThemeContext);
  const styles = getStyles(theme);
  const { userData, logout } = useContext(AuthContext);
  const { translateY, scrollHandler, contentTopPadding } = useCollapsibleHeader();

  // ATTENDANCE HOOKS
  const { data: dutyData, isLoading: isLoadingDuty } = useTodayDutyStatus();
  const { mutate: toggleDuty, isPending: isTogglingDuty } = useToggleDuty();

  const hasCheckedIn = dutyData?.hasCheckedIn;

  const {
    data,
    isLoading: isLoadingTasks,
    refetch,
    isRefetching,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
  } = useWorkerTasks();

  const allTasks = data?.pages?.flatMap((page) => page?.data?.tasks || []) || [];
  const activeTasks = allTasks.filter((t: any) => t.status !== 'Resolved');

  const renderTicket = useCallback(
    ({ item, index }: { item: any; index: number }) => {
      const isPendingStatus = item.status === 'Pending';
      const statusColor = isPendingStatus ? theme.semantic.warning : theme.semantic.info;
      const statusBg = isPendingStatus ? theme.semantic.warningLight : theme.semantic.infoLight;

      const flatNo = item.createdBy?.flatNo || 'N/A';
      const tower = item.createdBy?.tower ? `${item.createdBy.tower} - ` : '';
      const floor = item.createdBy?.floor ? `${item.createdBy.floor} - ` : '';
      const displayAddress = `${tower}${floor}Flat ${flatNo}`;

      return (
        <Animated.View entering={FadeInDown.delay(Math.min(index * 45, 300)).duration(300)}>
          <TouchableOpacity
            style={[styles.ticketCard, { borderLeftColor: statusColor }]}
            activeOpacity={0.75}
            onPress={() => navigation.navigate('WorkerTaskDetails', { ticketId: item._id })}
          >
            <View style={styles.ticketHeader}>
              <View style={styles.badgesLeftRow}>
                <View style={styles.flatBadge}>
                  <MaterialCommunityIcons name="home-outline" size={13} color={theme.primary} />
                  <Text style={styles.flatText} numberOfLines={1}>
                    {displayAddress}
                  </Text>
                </View>

                {item.category ? (
                  <View style={styles.categoryPill}>
                    <Text style={styles.categoryText}>{item.category}</Text>
                  </View>
                ) : null}
              </View>

              <View style={[styles.statusBadge, { backgroundColor: statusBg }]}>
                <View style={[styles.statusDot, { backgroundColor: statusColor }]} />
                <Text style={[styles.badgeText, { color: statusColor }]}>
                  {isPendingStatus ? 'Assigned' : item.status}
                </Text>
              </View>
            </View>

            <Text style={styles.ticketTitle} numberOfLines={2}>
              {item.title}
            </Text>

            <View style={styles.ticketFooter}>
              <View style={styles.timeRow}>
                <MaterialCommunityIcons name="clock-outline" size={13} color={theme.iconMuted} />
                <Text style={styles.ticketTime}>
                  Assigned{' '}
                  {new Date(item.updatedAt).toLocaleString([], {
                    month: 'short',
                    day: 'numeric',
                    hour: '2-digit',
                    minute: '2-digit',
                  })}
                </Text>
              </View>
              <MaterialCommunityIcons name="chevron-right" size={19} color={theme.iconMuted} />
            </View>
          </TouchableOpacity>
        </Animated.View>
      );
    },
    [theme, styles, navigation]
  );

  const handleLogout = () => {
    Alert.alert('Logout', 'Are you sure you want to log out?', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Logout', style: 'destructive', onPress: () => logout() },
    ]);
  };

  return (
    <View style={styles.container}>
      <StatusBar
        barStyle={isDarkMode ? 'light-content' : 'dark-content'}
        backgroundColor={theme.surface}
      />

      <CollapsibleHeader
        title={`Hi, ${userData?.name?.split(' ')[0] || 'Staff'}`}
        subtitle={`${activeTasks.length} active ${activeTasks.length === 1 ? 'task' : 'tasks'} today`}
        translateY={translateY}
        rightElement={
          hasCheckedIn ? (
            <View style={styles.dutyHeaderPill}>
              <View style={styles.dutyHeaderDot} />
              <Text style={styles.dutyHeaderText}>On Duty</Text>
            </View>
          ) : null
        }
      />

      {isLoadingTasks && !isRefetching ? (
        <SkeletonList
          count={5}
          containerStyle={{ paddingTop: contentTopPadding, paddingHorizontal: 18 }}
        />
      ) : (
        <Animated.FlatList
          data={activeTasks}
          keyExtractor={(item) => item._id}
          renderItem={renderTicket}
          onScroll={scrollHandler}
          scrollEventThrottle={16}
          contentContainerStyle={[styles.listContainer, { paddingTop: contentTopPadding }]}
          showsVerticalScrollIndicator={false}
          refreshControl={
            <RefreshControl
              refreshing={isRefetching}
              onRefresh={refetch}
              progressViewOffset={contentTopPadding}
              tintColor={theme.primary}
            />
          }
          ListEmptyComponent={
            <View style={styles.emptyCard}>
              <MaterialCommunityIcons name="check-all" size={38} color={theme.semantic.success} />
              <Text style={styles.emptyTitle}>All caught up!</Text>
              <Text style={styles.emptySub}>
                No active tasks are assigned to you right now.
              </Text>
            </View>
          }
          onEndReached={() => {
            if (hasNextPage && !isFetchingNextPage) {
              fetchNextPage();
            }
          }}
          onEndReachedThreshold={0.5}
          ListFooterComponent={
            isFetchingNextPage ? (
              <ActivityIndicator color={theme.primary} style={{ marginVertical: 20 }} />
            ) : null
          }
        />
      )}

      {/* BLOCKING ATTENDANCE MODAL */}
      <Modal
        visible={!isLoadingDuty && hasCheckedIn !== true}
        transparent
        animationType="fade"
      >
        <View style={styles.modalOverlayBg}>
          <View style={styles.dutyModalCard}>
            <View style={styles.iconCircle}>
              <MaterialCommunityIcons name="clock-alert-outline" size={56} color={theme.primary} />
            </View>
            <Text style={styles.dutyModalTitle}>Duty Not Started</Text>

            <Text style={styles.dutyModalSubtitle}>
              Please mark your attendance to view today's tasks and start your shift.
            </Text>

            <View style={styles.shiftInfoBox}>
              <MaterialCommunityIcons
                name="clock-time-four-outline"
                size={16}
                color={theme.primary}
                style={{ marginRight: 6 }}
              />
              <Text style={styles.shiftInfoText}>
                Shift: {userData?.shiftStart || 'N/A'} - {userData?.shiftEnd || 'N/A'}
              </Text>
            </View>

            <TouchableOpacity
              style={styles.startDutyBtn}
              activeOpacity={0.85}
              onPress={() => toggleDuty('CHECK_IN')}
              disabled={isTogglingDuty}
            >
              {isTogglingDuty ? (
                <ActivityIndicator color="#FFFFFF" />
              ) : (
                <>
                  <MaterialCommunityIcons
                    name="login-variant"
                    size={20}
                    color="#FFFFFF"
                    style={{ marginRight: 8 }}
                  />
                  <Text style={styles.startDutyText}>START MY DUTY</Text>
                </>
              )}
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.logoutModalBtn}
              activeOpacity={0.8}
              onPress={handleLogout}
            >
              <MaterialCommunityIcons
                name="logout"
                size={18}
                color={theme.semantic.danger}
                style={{ marginRight: 6 }}
              />
              <Text style={styles.logoutModalText}>Logout</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </View>
  );
};

const getStyles = (theme: ThemeColors) => {
  const cardElevation = getCardElevation(theme);

  return StyleSheet.create({
    container: { flex: 1, backgroundColor: theme.background },

    dutyHeaderPill: {
      flexDirection: 'row',
      alignItems: 'center',
      backgroundColor: theme.semantic.successLight,
      paddingHorizontal: 10,
      paddingVertical: 5,
      borderRadius: 10,
      gap: 5,
    },
    dutyHeaderDot: {
      width: 7,
      height: 7,
      borderRadius: 3.5,
      backgroundColor: theme.semantic.success,
    },
    dutyHeaderText: {
      fontSize: 12,
      fontWeight: '800',
      color: theme.semantic.success,
    },

    listContainer: { paddingHorizontal: 18, paddingBottom: 100 },

    ticketCard: {
      ...cardElevation,
      padding: 16,
      borderRadius: 16,
      marginBottom: 12,
      borderLeftWidth: 4,
    },
    ticketHeader: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      marginBottom: 10,
    },
    badgesLeftRow: {
      flexDirection: 'row',
      alignItems: 'center',
      flex: 1,
      marginRight: 8,
      gap: 6,
      flexWrap: 'wrap',
    },
    flatBadge: {
      flexDirection: 'row',
      alignItems: 'center',
      backgroundColor: theme.primaryLight,
      paddingHorizontal: 8,
      paddingVertical: 4,
      borderRadius: 7,
    },
    flatText: {
      color: theme.primary,
      fontSize: 11.5,
      fontWeight: '700',
      marginLeft: 4,
    },
    categoryPill: {
      backgroundColor: theme.background,
      paddingHorizontal: 8,
      paddingVertical: 4,
      borderRadius: 7,
      borderWidth: 1,
      borderColor: theme.border,
    },
    categoryText: {
      fontSize: 10.5,
      fontWeight: '700',
      color: theme.textMuted,
      textTransform: 'uppercase',
    },

    statusBadge: {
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
    ticketTitle: {
      fontSize: 16,
      fontWeight: '700',
      color: theme.textMain,
      marginBottom: 12,
      lineHeight: 22,
    },

    ticketFooter: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      borderTopWidth: 1,
      borderTopColor: theme.border,
      paddingTop: 10,
    },
    timeRow: { flexDirection: 'row', alignItems: 'center' },
    ticketTime: {
      fontSize: 12,
      color: theme.textMuted,
      marginLeft: 5,
      fontWeight: '500',
    },

    emptyCard: {
      ...cardElevation,
      padding: 28,
      borderRadius: 16,
      alignItems: 'center',
      marginTop: 16,
      borderStyle: 'dashed',
    },
    emptyTitle: {
      fontSize: 15.5,
      fontWeight: '700',
      color: theme.textMain,
      marginTop: 10,
    },
    emptySub: {
      fontSize: 12.5,
      color: theme.textMuted,
      textAlign: 'center',
      marginTop: 4,
      lineHeight: 18,
    },

    // BLOCKING ATTENDANCE MODAL STYLES
    modalOverlayBg: {
      flex: 1,
      backgroundColor: 'rgba(0, 0, 0, 0.82)',
      justifyContent: 'center',
      alignItems: 'center',
      padding: 20,
    },
    dutyModalCard: {
      backgroundColor: theme.surface,
      padding: 26,
      borderRadius: 24,
      alignItems: 'center',
      width: '100%',
      borderWidth: 1,
      borderColor: theme.cardBorder,
      elevation: 10,
      shadowColor: '#000',
      shadowOffset: { width: 0, height: 10 },
      shadowOpacity: 0.3,
      shadowRadius: 20,
    },
    iconCircle: {
      width: 88,
      height: 88,
      borderRadius: 28,
      backgroundColor: theme.primaryLight,
      alignItems: 'center',
      justifyContent: 'center',
      marginBottom: 18,
    },
    dutyModalTitle: { fontSize: 23, fontWeight: '900', color: theme.textMain, marginBottom: 8 },
    dutyModalSubtitle: {
      fontSize: 13.5,
      color: theme.textMuted,
      textAlign: 'center',
      lineHeight: 20,
      marginBottom: 18,
      paddingHorizontal: 8,
    },

    shiftInfoBox: {
      flexDirection: 'row',
      alignItems: 'center',
      backgroundColor: theme.primaryLight,
      paddingHorizontal: 14,
      paddingVertical: 8,
      borderRadius: 12,
      marginBottom: 22,
    },
    shiftInfoText: { fontSize: 13, color: theme.primary, fontWeight: '700' },

    startDutyBtn: {
      flexDirection: 'row',
      backgroundColor: theme.primary,
      width: '100%',
      paddingVertical: 16,
      borderRadius: 14,
      alignItems: 'center',
      justifyContent: 'center',
      elevation: 4,
      shadowColor: theme.primary,
      shadowOffset: { width: 0, height: 4 },
      shadowOpacity: 0.3,
      shadowRadius: 8,
    },
    startDutyText: { color: '#FFFFFF', fontSize: 15, fontWeight: '800', letterSpacing: 0.8 },

    logoutModalBtn: {
      flexDirection: 'row',
      alignItems: 'center',
      marginTop: 18,
      padding: 10,
    },
    logoutModalText: { color: theme.semantic.danger, fontSize: 14.5, fontWeight: '700' },
  });
};

export default WorkerDashboardScreen;