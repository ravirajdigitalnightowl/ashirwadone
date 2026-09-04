import React, { useContext } from 'react';
import { View, Text, SafeAreaView, FlatList, TouchableOpacity, StyleSheet, ActivityIndicator, RefreshControl, Switch, Platform } from 'react-native';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import { ThemeContext } from '../../context/ThemeContext';
import { AuthContext } from '../../context/AuthContext';
import { useGetSocieties, useToggleSocietyStatus } from '../../hooks/useSuperAdmin';

const SuperAdminDashboardScreen = ({ navigation }: any) => {
  const { theme } = useContext(ThemeContext);
  const styles = getStyles(theme);
  
  const { logout } = useContext(AuthContext);

  const { data, isLoading, refetch, isRefetching, fetchNextPage, hasNextPage, isFetchingNextPage } = useGetSocieties();
  const { mutate: toggleStatus } = useToggleSocietyStatus();

  const societies = data?.pages?.flatMap(page => page?.data?.societies || []) || [];

  // 🔥 UPDATED: Card ab clickable hai aur Edit Icon add kiya gaya hai
  const renderItem = ({ item }: any) => (
    <TouchableOpacity 
      style={styles.card}
      activeOpacity={0.8}
      onPress={() => navigation.navigate('EditSocietyScreen', { society: item })}
    >
      <View style={styles.cardHeader}>
        <View style={styles.iconBox}>
          <MaterialCommunityIcons name="office-building" size={28} color={theme.primary} />
        </View>
        <View style={{ flex: 1, paddingRight: 10 }}>
          <Text style={styles.societyName} numberOfLines={1}>{item.name}</Text>
          <Text style={styles.societyAddress} numberOfLines={1}>{item.city}, {item.state}</Text>
          
          <View style={[styles.statusBadge, { backgroundColor: item.isActive ? theme.status.resolved + '20' : theme.status.pending + '20' }]}>
            <Text style={[styles.statusText, { color: item.isActive ? theme.status.resolved : theme.status.pending }]}>
              {item.isActive ? 'Active' : 'Suspended'}
            </Text>
          </View>
        </View>
        
        <View style={styles.actions}>
          <TouchableOpacity 
            style={{ marginBottom: 12, padding: 4 }}
            onPress={() => navigation.navigate('EditSocietyScreen', { society: item })}
          >
            <MaterialCommunityIcons name="pencil-outline" size={22} color={theme.primary} />
          </TouchableOpacity>
          <Switch
            value={item.isActive}
            onValueChange={() => toggleStatus(item._id)}
            trackColor={{ false: theme.border, true: theme.primary }}
            thumbColor={Platform.OS === 'ios' ? '#FFFFFF' : (item.isActive ? theme.primaryLight : '#f4f3f4')}
          />
        </View>
      </View>
    </TouchableOpacity>
  );

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>All Societies</Text>
        <TouchableOpacity onPress={logout} style={styles.logoutBtn}>
          <MaterialCommunityIcons name="logout" size={24} color="#EF4444" />
        </TouchableOpacity>
      </View>

      {isLoading && !isRefetching ? (
        <ActivityIndicator size="large" color={theme.primary} style={{ marginTop: 40 }} />
      ) : (
        <FlatList
          data={societies}
          keyExtractor={(item) => item._id}
          renderItem={renderItem}
          contentContainerStyle={{ padding: 20, paddingBottom: 100 }}
          refreshControl={<RefreshControl refreshing={isRefetching} onRefresh={refetch} tintColor={theme.primary} />}
          onEndReached={() => hasNextPage && !isFetchingNextPage && fetchNextPage()}
          onEndReachedThreshold={0.5}
          ListFooterComponent={isFetchingNextPage ? <ActivityIndicator color={theme.primary} style={{ marginVertical: 20 }} /> : null}
          ListEmptyComponent={<Text style={{ textAlign: 'center', color: theme.textMuted, marginTop: 40 }}>No societies onboarded yet.</Text>}
        />
      )}

      <TouchableOpacity style={styles.fab} onPress={() => navigation.navigate('CreateSocietyScreen')}>
        <MaterialCommunityIcons name="plus" size={30} color="#FFF" />
      </TouchableOpacity>
    </SafeAreaView>
  );
};

const getStyles = (theme: any) => StyleSheet.create({
  container: { flex: 1, backgroundColor: theme.background },
  header: { padding: 24, paddingTop: Platform.OS === 'ios' ? 20 : 40, backgroundColor: theme.surface, borderBottomWidth: 1, borderBottomColor: theme.border, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  headerTitle: { fontSize: 24, fontWeight: '800', color: theme.textMain },
  logoutBtn: { padding: 8, backgroundColor: '#FEE2E2', borderRadius: 20 },
  
  card: { backgroundColor: theme.surface, borderRadius: 16, padding: 16, marginBottom: 16, elevation: 2, borderWidth: 1, borderColor: theme.border },
  cardHeader: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  iconBox: { width: 50, height: 50, borderRadius: 25, backgroundColor: theme.primaryLight, justifyContent: 'center', alignItems: 'center', marginRight: 12 },
  societyName: { fontSize: 18, fontWeight: 'bold', color: theme.textMain, marginBottom: 2 },
  societyAddress: { fontSize: 13, color: theme.textMuted, marginBottom: 8 },
  
  statusBadge: { alignSelf: 'flex-start', paddingHorizontal: 8, paddingVertical: 4, borderRadius: 6 },
  statusText: { fontSize: 11, fontWeight: 'bold', textTransform: 'uppercase' },
  actions: { alignItems: 'flex-end', justifyContent: 'space-between' },
  
  fab: { position: 'absolute', bottom: 30, right: 24, backgroundColor: theme.primary, width: 60, height: 60, borderRadius: 30, justifyContent: 'center', alignItems: 'center', elevation: 8, shadowColor: theme.primary, shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.3, shadowRadius: 5 }
});

export default SuperAdminDashboardScreen;