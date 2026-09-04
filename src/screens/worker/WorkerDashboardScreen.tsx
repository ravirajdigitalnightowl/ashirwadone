import React, { useContext, useCallback } from 'react';
import { 
  View, Text, SafeAreaView, FlatList, TouchableOpacity, 
  StatusBar, StyleSheet, Platform, ActivityIndicator, 
  RefreshControl, Modal, Alert 
} from 'react-native';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import { ThemeContext } from '../../context/ThemeContext';
import { ThemeColors } from '../../theme/colors';
import { AuthContext } from '../../context/AuthContext';

// Real Hook Import
import { useWorkerTasks, useTodayDutyStatus, useToggleDuty } from '../../hooks/useWorker';

const WorkerDashboardScreen: React.FC<{ navigation: any }> = ({ navigation }) => {
  const { theme, isDarkMode } = useContext(ThemeContext);
  const styles = getStyles(theme);
  
  // 🔥 UPDATE: logout function bhi context se nikal liya
  const { userData, logout } = useContext(AuthContext);

  // 🔥 ATTENDANCE HOOKS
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
    isFetchingNextPage
  } = useWorkerTasks();

  const allTasks = data?.pages?.flatMap(page => page?.data?.tasks || []) || [];
  const activeTasks = allTasks.filter((t: any) => t.status !== 'Resolved');

  const renderTicket = useCallback(({ item }: { item: any }) => {
    const statusColor = item.status === 'Pending' ? theme.status.pending : theme.status.inProgress;

    const flatNo = item.createdBy?.flatNo || 'N/A';
    const tower = item.createdBy?.tower ? `${item.createdBy.tower} - ` : '';
    const floor = item.createdBy?.floor ? `${item.createdBy.floor} - ` : '';
    const displayAddress = `${tower}${floor}Flat ${flatNo}`;

    return (
      <TouchableOpacity 
        style={styles.ticketCard} 
        activeOpacity={0.7}
        onPress={() => navigation.navigate('WorkerTaskDetails', { ticketId: item._id })}
      >
        <View style={styles.ticketHeader}>
          <View style={styles.flatBadge}>
            <MaterialCommunityIcons name="home-outline" size={14} color={theme.primary} />
            <Text style={styles.flatText}>{displayAddress}</Text>
          </View>
          <View style={[styles.statusBadge, { backgroundColor: statusColor }]}>
            <Text style={styles.badgeText}>{item.status === 'Pending' ? 'Assigned' : item.status}</Text>
          </View>
        </View>

        <Text style={styles.ticketTitle}>{item.title}</Text>

        <View style={styles.ticketFooter}>
          <View style={styles.timeRow}>
            <MaterialCommunityIcons name="clock-outline" size={14} color={theme.iconMuted} />
            <Text style={styles.ticketTime}>
              Assigned on {new Date(item.updatedAt).toLocaleString([], { year: 'numeric', month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })}
            </Text>
          </View>
          <MaterialCommunityIcons name="chevron-right" size={20} color={theme.iconMuted} />
        </View>
      </TouchableOpacity>
    );
  }, [theme, navigation]);

  const handleLogout = () => {
    Alert.alert('Logout', 'Are you sure you want to log out?', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Logout', style: 'destructive', onPress: () => logout() }
    ]);
  };

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle={isDarkMode ? "light-content" : "dark-content"} backgroundColor={theme.surface} />

      <View style={styles.header}>
        <View>
          <Text style={styles.greeting}>Hi, {userData?.name || 'Staff'}</Text>
          <Text style={styles.subtitle}>You have {activeTasks.length} active tasks today</Text>
        </View>
      </View>

      {isLoadingTasks && !isRefetching ? (
         <ActivityIndicator size="large" color={theme.primary} style={{ marginTop: 40 }} />
      ) : (
        <FlatList
          data={activeTasks}
          keyExtractor={item => item._id}
          renderItem={renderTicket}
          contentContainerStyle={styles.listContainer}
          showsVerticalScrollIndicator={false}
          refreshControl={<RefreshControl refreshing={isRefetching} onRefresh={refetch} tintColor={theme.primary} />}
          ListEmptyComponent={
            <View style={styles.emptyContainer}>
               <MaterialCommunityIcons name="check-all" size={50} color={theme.iconMuted} />
               <Text style={styles.emptyText}>No tasks assigned right now!</Text>
            </View>
          }
          onEndReached={() => {
            if (hasNextPage && !isFetchingNextPage) {
              fetchNextPage();
            }
          }}
          onEndReachedThreshold={0.5}
          ListFooterComponent={
            isFetchingNextPage ? <ActivityIndicator color={theme.primary} style={{ marginVertical: 20 }} /> : null
          }
        />
      )}

      {/* 🔥 BLOCKING ATTENDANCE MODAL (Updated) */}
      <Modal 
        visible={!isLoadingDuty && hasCheckedIn !== true} 
        transparent={true} 
        animationType="fade"
      >
        <View style={styles.modalOverlayBg}>
          <View style={styles.dutyModalCard}>
            <View style={styles.iconCircle}>
              <MaterialCommunityIcons name="clock-alert-outline" size={70} color={theme.primary} />
            </View>
            <Text style={styles.dutyModalTitle}>Duty Not Started</Text>
            
            <Text style={styles.dutyModalSubtitle}>
              Please mark your attendance to view today's tasks and start your shift.
            </Text>

            {/* 🔥 NAYA: Shift timings display */}
            <View style={styles.shiftInfoBox}>
              <MaterialCommunityIcons name="clock-time-four-outline" size={16} color={theme.primary} style={{ marginRight: 6 }} />
              <Text style={styles.shiftInfoText}>
                Shift: {userData?.shiftStart || 'N/A'} - {userData?.shiftEnd || 'N/A'}
              </Text>
            </View>

            <TouchableOpacity 
              style={styles.startDutyBtn} 
              activeOpacity={0.8}
              onPress={() => toggleDuty('CHECK_IN')}
              disabled={isTogglingDuty}
            >
              {isTogglingDuty ? (
                <ActivityIndicator color="#FFFFFF" />
              ) : (
                <>
                  <MaterialCommunityIcons name="login-variant" size={20} color="#FFFFFF" style={{ marginRight: 8 }} />
                  <Text style={styles.startDutyText}>START MY DUTY</Text>
                </>
              )}
            </TouchableOpacity>

            {/* 🔥 NAYA: Logout Button on Blocking Modal */}
            <TouchableOpacity 
              style={styles.logoutModalBtn} 
              activeOpacity={0.8} 
              onPress={handleLogout}
            >
              <MaterialCommunityIcons name="logout" size={20} color="#EF4444" style={{ marginRight: 6 }} />
              <Text style={styles.logoutModalText}>Logout</Text>
            </TouchableOpacity>

          </View>
        </View>
      </Modal>

    </SafeAreaView>
  );
};

const getStyles = (theme: ThemeColors) => StyleSheet.create({
  container: { flex: 1, backgroundColor: theme.background },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', padding: 24, paddingTop: Platform.OS === 'ios' ? 20 : 40, backgroundColor: theme.surface, borderBottomWidth: 1, borderBottomColor: theme.border, marginBottom: 16 },
  greeting: { fontSize: 22, fontWeight: '800', color: theme.textMain },
  subtitle: { fontSize: 14, color: theme.textMuted, marginTop: 4 },
  listContainer: { paddingHorizontal: 20, paddingBottom: 100 },

  ticketCard: { backgroundColor: theme.surface, padding: 18, borderRadius: 16, marginBottom: 16, elevation: 2, shadowColor: theme.shadow, shadowOffset: { width: 0, height: 2 }, shadowOpacity: theme.mode === 'dark' ? 0.2 : 0.05, shadowRadius: 8, borderLeftWidth: 4, borderLeftColor: theme.primary },
  ticketHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 },
  flatBadge: { flexDirection: 'row', alignItems: 'center', backgroundColor: theme.primaryLight, paddingHorizontal: 8, paddingVertical: 4, borderRadius: 6 },
  flatText: { color: theme.primary, fontSize: 12, fontWeight: '700', marginLeft: 4 },
  statusBadge: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: 6 },
  badgeText: { color: '#FFFFFF', fontSize: 11, fontWeight: 'bold', textTransform: 'uppercase' },
  ticketTitle: { fontSize: 18, fontWeight: '700', color: theme.textMain, marginBottom: 16 },

  ticketFooter: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', borderTopWidth: 1, borderTopColor: theme.border, paddingTop: 12 },
  timeRow: { flexDirection: 'row', alignItems: 'center' },
  ticketTime: { fontSize: 13, color: theme.textMuted, marginLeft: 6, fontWeight: '500' },

  emptyContainer: { alignItems: 'center', justifyContent: 'center', marginTop: 50 },
  emptyText: { color: theme.textMuted, fontSize: 16, marginTop: 12, fontWeight: '500' },

  // 🔥 OVERLAY MODAL STYLES
  modalOverlayBg: { 
    flex: 1, 
    backgroundColor: 'rgba(0,0,0,0.85)', 
    justifyContent: 'center', 
    alignItems: 'center',
    padding: 20 
  },
  dutyModalCard: { 
    backgroundColor: theme.surface, 
    padding: 30, 
    borderRadius: 24, 
    alignItems: 'center',
    width: '100%',
    elevation: 10,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.3,
    shadowRadius: 20
  },
  iconCircle: { width: 100, height: 100, borderRadius: 50, backgroundColor: theme.primaryLight, alignItems: 'center', justifyContent: 'center', marginBottom: 24 },
  dutyModalTitle: { fontSize: 26, fontWeight: '900', color: theme.textMain, marginBottom: 10 },
  dutyModalSubtitle: { fontSize: 14, color: theme.textMuted, textAlign: 'center', lineHeight: 22, marginBottom: 20, paddingHorizontal: 10 },
  
  shiftInfoBox: { flexDirection: 'row', alignItems: 'center', backgroundColor: theme.primaryLight, paddingHorizontal: 16, paddingVertical: 8, borderRadius: 12, marginBottom: 24 },
  shiftInfoText: { fontSize: 13, color: theme.primary, fontWeight: 'bold' },

  startDutyBtn: { flexDirection: 'row', backgroundColor: theme.primary, width: '100%', paddingVertical: 18, borderRadius: 12, alignItems: 'center', justifyContent: 'center', elevation: 4, shadowColor: theme.primary, shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.3, shadowRadius: 8 },
  startDutyText: { color: '#FFFFFF', fontSize: 16, fontWeight: '800', letterSpacing: 1 },

  logoutModalBtn: { flexDirection: 'row', alignItems: 'center', marginTop: 24, padding: 10 },
  logoutModalText: { color: '#EF4444', fontSize: 15, fontWeight: 'bold' },
});

export default WorkerDashboardScreen;