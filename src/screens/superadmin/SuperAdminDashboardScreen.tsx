// import React, { useContext } from 'react';
// import { View, Text, SafeAreaView, FlatList, TouchableOpacity, StyleSheet, ActivityIndicator, RefreshControl, Switch, Platform } from 'react-native';
// import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
// import { ThemeContext } from '../../context/ThemeContext';
// import { AuthContext } from '../../context/AuthContext';
// import { useGetSocieties, useToggleSocietyStatus } from '../../hooks/useSuperAdmin';

// const SuperAdminDashboardScreen = ({ navigation }: any) => {
//   const { theme } = useContext(ThemeContext);
//   const styles = getStyles(theme);
  
//   const { logout } = useContext(AuthContext);

//   const { data, isLoading, refetch, isRefetching, fetchNextPage, hasNextPage, isFetchingNextPage } = useGetSocieties();
//   const { mutate: toggleStatus } = useToggleSocietyStatus();

//   const societies = data?.pages?.flatMap(page => page?.data?.societies || []) || [];

//   // 🔥 UPDATED: Card ab clickable hai aur Edit Icon add kiya gaya hai
//   const renderItem = ({ item }: any) => (
//     <TouchableOpacity 
//       style={styles.card}
//       activeOpacity={0.8}
//       onPress={() => navigation.navigate('EditSocietyScreen', { society: item })}
//     >
//       <View style={styles.cardHeader}>
//         <View style={styles.iconBox}>
//           <MaterialCommunityIcons name="office-building" size={28} color={theme.primary} />
//         </View>
//         <View style={{ flex: 1, paddingRight: 10 }}>
//           <Text style={styles.societyName} numberOfLines={1}>{item.name}</Text>
//           <Text style={styles.societyAddress} numberOfLines={1}>{item.city}, {item.state}</Text>
          
//           <View style={[styles.statusBadge, { backgroundColor: item.isActive ? theme.status.resolved + '20' : theme.status.pending + '20' }]}>
//             <Text style={[styles.statusText, { color: item.isActive ? theme.status.resolved : theme.status.pending }]}>
//               {item.isActive ? 'Active' : 'Suspended'}
//             </Text>
//           </View>
//         </View>
        
//         <View style={styles.actions}>
//           <TouchableOpacity 
//             style={{ marginBottom: 12, padding: 4 }}
//             onPress={() => navigation.navigate('EditSocietyScreen', { society: item })}
//           >
//             <MaterialCommunityIcons name="pencil-outline" size={22} color={theme.primary} />
//           </TouchableOpacity>
//           <Switch
//             value={item.isActive}
//             onValueChange={() => toggleStatus(item._id)}
//             trackColor={{ false: theme.border, true: theme.primary }}
//             thumbColor={Platform.OS === 'ios' ? '#FFFFFF' : (item.isActive ? theme.primaryLight : '#f4f3f4')}
//           />
//         </View>
//       </View>
//     </TouchableOpacity>
//   );

//   return (
//     <SafeAreaView style={styles.container}>
//       <View style={styles.header}>
//         <Text style={styles.headerTitle}>All Societies</Text>
//         <TouchableOpacity onPress={logout} style={styles.logoutBtn}>
//           <MaterialCommunityIcons name="logout" size={24} color="#EF4444" />
//         </TouchableOpacity>
//       </View>

//       {isLoading && !isRefetching ? (
//         <ActivityIndicator size="large" color={theme.primary} style={{ marginTop: 40 }} />
//       ) : (
//         <FlatList
//           data={societies}
//           keyExtractor={(item) => item._id}
//           renderItem={renderItem}
//           contentContainerStyle={{ padding: 20, paddingBottom: 100 }}
//           refreshControl={<RefreshControl refreshing={isRefetching} onRefresh={refetch} tintColor={theme.primary} />}
//           onEndReached={() => hasNextPage && !isFetchingNextPage && fetchNextPage()}
//           onEndReachedThreshold={0.5}
//           ListFooterComponent={isFetchingNextPage ? <ActivityIndicator color={theme.primary} style={{ marginVertical: 20 }} /> : null}
//           ListEmptyComponent={<Text style={{ textAlign: 'center', color: theme.textMuted, marginTop: 40 }}>No societies onboarded yet.</Text>}
//         />
//       )}

//       <TouchableOpacity style={styles.fab} onPress={() => navigation.navigate('CreateSocietyScreen')}>
//         <MaterialCommunityIcons name="plus" size={30} color="#FFF" />
//       </TouchableOpacity>
//     </SafeAreaView>
//   );
// };

// const getStyles = (theme: any) => StyleSheet.create({
//   container: { flex: 1, backgroundColor: theme.background },
//   header: { padding: 24, paddingTop: Platform.OS === 'ios' ? 20 : 40, backgroundColor: theme.surface, borderBottomWidth: 1, borderBottomColor: theme.border, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
//   headerTitle: { fontSize: 24, fontWeight: '800', color: theme.textMain },
//   logoutBtn: { padding: 8, backgroundColor: '#FEE2E2', borderRadius: 20 },
  
//   card: { backgroundColor: theme.surface, borderRadius: 16, padding: 16, marginBottom: 16, elevation: 2, borderWidth: 1, borderColor: theme.border },
//   cardHeader: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
//   iconBox: { width: 50, height: 50, borderRadius: 25, backgroundColor: theme.primaryLight, justifyContent: 'center', alignItems: 'center', marginRight: 12 },
//   societyName: { fontSize: 18, fontWeight: 'bold', color: theme.textMain, marginBottom: 2 },
//   societyAddress: { fontSize: 13, color: theme.textMuted, marginBottom: 8 },
  
//   statusBadge: { alignSelf: 'flex-start', paddingHorizontal: 8, paddingVertical: 4, borderRadius: 6 },
//   statusText: { fontSize: 11, fontWeight: 'bold', textTransform: 'uppercase' },
//   actions: { alignItems: 'flex-end', justifyContent: 'space-between' },
  
//   fab: { position: 'absolute', bottom: 30, right: 24, backgroundColor: theme.primary, width: 60, height: 60, borderRadius: 30, justifyContent: 'center', alignItems: 'center', elevation: 8, shadowColor: theme.primary, shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.3, shadowRadius: 5 }
// });

// export default SuperAdminDashboardScreen;







import React, { useState, useContext } from 'react';
import {
  View, Text, StyleSheet, FlatList, TouchableOpacity,
  TextInput, RefreshControl, ActivityIndicator, Alert
} from 'react-native';
import { useQuery } from '@tanstack/react-query';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import { ThemeContext } from '../../context/ThemeContext';
import { AuthContext } from '../../context/AuthContext';
import { superAdminService } from '../../services/superAdminService';

const SuperAdminDashboardScreen = ({ navigation }: any) => {
  const { theme } = useContext(ThemeContext);
  const { logout } = useContext(AuthContext);
  const [search, setSearch] = useState('');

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
    queryKey: ['superAdminSocieties', search],
    queryFn: () => superAdminService.getAllSocieties({ page: 1, limit: 15, search }),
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

  const renderStatCard = (title: string, value: string | number, subtext: string, icon: string, color: string) => (
    <View style={[styles.statCard, { backgroundColor: theme.surface }]}>
      <View style={[styles.iconBox, { backgroundColor: `${color}15` }]}>
        <MaterialCommunityIcons name={icon} size={22} color={color} />
      </View>
      <Text style={[styles.statValue, { color: theme.textMain }]}>{value}</Text>
      <Text style={[styles.statTitle, { color: theme.textMain }]}>{title}</Text>
      <Text style={[styles.statSub, { color: theme.textMuted }]}>{subtext}</Text>
    </View>
  );

  const renderSocietyCard = ({ item }: any) => (
    <TouchableOpacity
      activeOpacity={0.8}
      style={[styles.societyCard, { backgroundColor: theme.surface }]}
      onPress={() => navigation.navigate('SocietyDetailsScreen', { societyId: item._id })}
    >
      <View style={styles.cardHeader}>
        <View style={{ flex: 1, paddingRight: 8 }}>
          <Text style={[styles.societyName, { color: theme.textMain }]}>{item.name}</Text>
          <Text style={[styles.societyLocation, { color: theme.textMuted }]}>
            {item.city}, {item.state}
          </Text>
        </View>

        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
          <View style={[styles.badge, { backgroundColor: item.isActive ? '#E8F5E9' : '#FFEBEE' }]}>
            <Text style={{ color: item.isActive ? '#2E7D32' : '#C62828', fontSize: 12, fontWeight: '700' }}>
              {item.isActive ? 'Active' : 'Suspended'}
            </Text>
          </View>
          <TouchableOpacity
            onPress={() => navigation.navigate('EditSocietyScreen', { society: item })}
            style={{ padding: 4 }}
          >
            <MaterialCommunityIcons name="pencil-outline" size={20} color={theme.primary} />
          </TouchableOpacity>
        </View>
      </View>

      <View style={[styles.countsRow, { borderTopColor: theme.border }]}>
        <View style={styles.countPill}>
          <MaterialCommunityIcons name="home-account" size={16} color="#1976D2" />
          <Text style={[styles.countText, { color: theme.textMain }]}>
            {item.residentsCount ?? 0} Residents
          </Text>
        </View>
        <View style={styles.countPill}>
          <MaterialCommunityIcons name="account-hard-hat" size={16} color="#F57C00" />
          <Text style={[styles.countText, { color: theme.textMain }]}>
            {item.workersCount ?? 0} Workers
          </Text>
        </View>
        <MaterialCommunityIcons name="chevron-right" size={20} color={theme.textMuted} style={{ marginLeft: 'auto' }} />
      </View>
    </TouchableOpacity>
  );

  return (
    <View style={[styles.container, { backgroundColor: theme.background }]}>
      {/* Top Header */}
      <View style={styles.header}>
        <View>
          <Text style={[styles.headerTitle, { color: theme.textMain }]}>Super Admin</Text>
          <Text style={[styles.headerSub, { color: theme.textMuted }]}>All Societies Overview</Text>
        </View>

        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
          <TouchableOpacity
            style={[styles.addBtn, { backgroundColor: theme.primary }]}
            onPress={() => navigation.navigate('CreateSocietyScreen')}
          >
            <MaterialCommunityIcons name="plus" size={20} color="#FFF" />
            <Text style={styles.addBtnText}>New</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.logoutBtn, { backgroundColor: '#FEE2E2' }]}
            onPress={handleLogout}
          >
            <MaterialCommunityIcons name="logout" size={20} color="#DC2626" />
          </TouchableOpacity>
        </View>
      </View>

      <FlatList
        data={societiesRes?.data?.societies || []}
        keyExtractor={(item) => item._id}
        renderItem={renderSocietyCard}
        contentContainerStyle={{ paddingHorizontal: 16, paddingBottom: 30 }}
        refreshControl={<RefreshControl refreshing={isRefetching} onRefresh={onRefresh} />}
        ListHeaderComponent={
          <>
            {/* Global Stats Grid */}
            {statsLoading ? (
              <ActivityIndicator size="small" color={theme.primary} style={{ marginVertical: 20 }} />
            ) : (
              <View style={styles.statsGrid}>
                {renderStatCard(
                  'Societies',
                  stats?.societies?.total ?? 0,
                  `${stats?.societies?.active ?? 0} Active`,
                  'office-building',
                  '#4F46E5'
                )}
                {renderStatCard(
                  'Residents',
                  stats?.residents?.total ?? 0,
                  `${stats?.residents?.active ?? 0} Active`,
                  'account-group',
                  '#0EA5E9'
                )}
                {renderStatCard(
                  'Workers',
                  stats?.workers?.total ?? 0,
                  `${stats?.workers?.onDuty ?? 0} On Duty`,
                  'account-hard-hat',
                  '#F59E0B'
                )}
                {renderStatCard(
                  'Pending Tickets',
                  stats?.pendingTickets ?? 0,
                  `${stats?.activeVisitors ?? 0} Visitors In`,
                  'ticket-outline',
                  '#EF4444'
                )}
              </View>
            )}

            {/* Search Bar */}
            <View style={[styles.searchBox, { backgroundColor: theme.surface }]}>
              <MaterialCommunityIcons name="magnify" size={20} color={theme.textMuted} />
              <TextInput
                placeholder="Search society by name..."
                placeholderTextColor={theme.textMuted}
                value={search}
                onChangeText={setSearch}
                style={[styles.searchInput, { color: theme.textMain }]}
              />
            </View>

            <Text style={[styles.sectionTitle, { color: theme.textMain }]}>
              Societies ({societiesRes?.totalCount ?? 0})
            </Text>
          </>
        }
        ListEmptyComponent={
          !listLoading ? (
            <Text style={{ textAlign: 'center', color: theme.textMuted, marginTop: 30 }}>
              No societies found.
            </Text>
          ) : (
            <ActivityIndicator size="large" color={theme.primary} style={{ marginTop: 30 }} />
          )
        }
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', padding: 16, paddingTop: 20 },
  headerTitle: { fontSize: 24, fontWeight: '800' },
  headerSub: { fontSize: 13, marginTop: 2 },
  addBtn: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 14, paddingVertical: 8, borderRadius: 10, gap: 4 },
  addBtnText: { color: '#FFF', fontWeight: '700', fontSize: 14 },
  logoutBtn: { padding: 9, borderRadius: 10, justifyContent: 'center', alignItems: 'center' },
  statsGrid: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', gap: 10, marginBottom: 16 },
  statCard: { width: '48%', padding: 14, borderRadius: 14, elevation: 2 },
  iconBox: { width: 38, height: 38, borderRadius: 10, justifyContent: 'center', alignItems: 'center', marginBottom: 10 },
  statValue: { fontSize: 22, fontWeight: '800' },
  statTitle: { fontSize: 13, fontWeight: '600', marginTop: 2 },
  statSub: { fontSize: 11, marginTop: 2 },
  searchBox: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 12, borderRadius: 12, height: 46, marginBottom: 16, elevation: 1 },
  searchInput: { flex: 1, marginLeft: 8, fontSize: 14 },
  sectionTitle: { fontSize: 16, fontWeight: '700', marginBottom: 10 },
  societyCard: { padding: 14, borderRadius: 14, marginBottom: 12, elevation: 2 },
  cardHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 12 },
  societyName: { fontSize: 16, fontWeight: '700' },
  societyLocation: { fontSize: 12, marginTop: 2 },
  badge: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: 20 },
  countsRow: { flexDirection: 'row', alignItems: 'center', gap: 16, paddingTop: 10, borderTopWidth: 0.5 },
  countPill: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  countText: { fontSize: 13, fontWeight: '600' },
});

export default SuperAdminDashboardScreen;