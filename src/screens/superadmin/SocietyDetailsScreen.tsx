import React, { useContext } from 'react';
import {
  View, Text, StyleSheet, ScrollView, TouchableOpacity,
  ActivityIndicator, RefreshControl, Alert
} from 'react-native';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import { ThemeContext } from '../../context/ThemeContext';
import { superAdminService } from '../../services/superAdminService';

const SocietyDetailsScreen = ({ route, navigation }: any) => {
  const { societyId } = route.params;
  const { theme } = useContext(ThemeContext);
  const queryClient = useQueryClient();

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

  if (isLoading) {
    return (
      <View style={[styles.center, { backgroundColor: theme.background }]}>
        <ActivityIndicator size="large" color={theme.primary} />
      </View>
    );
  }

  const { society, admin, stats } = data || {};

  return (
    <View style={[styles.container, { backgroundColor: theme.background }]}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
          <MaterialCommunityIcons name="arrow-left" size={24} color={theme.textMain} />
        </TouchableOpacity>
        <Text style={[styles.headerTitle, { color: theme.textMain }]} numberOfLines={1}>
          {society?.name || 'Society Details'}
        </Text>
        <TouchableOpacity onPress={() => navigation.navigate('EditSocietyScreen', { society })}>
          <MaterialCommunityIcons name="pencil-outline" size={22} color={theme.primary} />
        </TouchableOpacity>
      </View>

      <ScrollView
        contentContainerStyle={{ padding: 16, paddingBottom: 30 }}
        refreshControl={<RefreshControl refreshing={isRefetching} onRefresh={refetch} />}
      >
        {/* Society Address & Status */}
        <View style={[styles.card, { backgroundColor: theme.surface }]}>
          <View style={styles.rowBetween}>
            <Text style={[styles.cardTitle, { color: theme.textMain }]}>{society?.name}</Text>
            <View style={[styles.badge, { backgroundColor: society?.isActive ? '#E8F5E9' : '#FFEBEE' }]}>
              <Text style={{ color: society?.isActive ? '#2E7D32' : '#C62828', fontSize: 12, fontWeight: '700' }}>
                {society?.isActive ? 'Active' : 'Suspended'}
              </Text>
            </View>
          </View>
          <Text style={[styles.subText, { color: theme.textMuted, marginTop: 6 }]}>
            {society?.fullAddress}, {society?.city}, {society?.state} - {society?.pincode}
          </Text>
        </View>

        {/* Admin Info */}
        <View style={[styles.card, { backgroundColor: theme.surface }]}>
          <Text style={[styles.sectionLabel, { color: theme.textMuted }]}>SOCIETY ADMIN</Text>
          {admin ? (
            <>
              <Text style={[styles.adminName, { color: theme.textMain }]}>{admin.name}</Text>
              <Text style={[styles.subText, { color: theme.textMuted }]}>{admin.email} • {admin.phone}</Text>
            </>
          ) : (
            <Text style={[styles.subText, { color: theme.textMuted }]}>No admin assigned</Text>
          )}
        </View>

        {/* People Stats (Residents & Workers) */}
        <View style={styles.twoCol}>
          <View style={[styles.miniCard, { backgroundColor: theme.surface }]}>
            <MaterialCommunityIcons name="home-account" size={24} color="#0EA5E9" />
            <Text style={[styles.bigNum, { color: theme.textMain }]}>{stats?.residents?.total ?? 0}</Text>
            <Text style={[styles.miniTitle, { color: theme.textMain }]}>Residents</Text>
            <Text style={[styles.miniSub, { color: theme.textMuted }]}>{stats?.residents?.active ?? 0} Active</Text>
          </View>

          <View style={[styles.miniCard, { backgroundColor: theme.surface }]}>
            <MaterialCommunityIcons name="account-hard-hat" size={24} color="#F59E0B" />
            <Text style={[styles.bigNum, { color: theme.textMain }]}>{stats?.workers?.total ?? 0}</Text>
            <Text style={[styles.miniTitle, { color: theme.textMain }]}>Workers</Text>
            <Text style={[styles.miniSub, { color: '#16A34A', fontWeight: '600' }]}>
              {stats?.workers?.onDuty ?? 0} On Duty
            </Text>
          </View>
        </View>

        {/* Tickets Breakdown */}
        <View style={[styles.card, { backgroundColor: theme.surface }]}>
          <Text style={[styles.sectionLabel, { color: theme.textMuted }]}>COMPLAINTS / TICKETS</Text>
          <View style={styles.ticketRow}>
            <View style={styles.ticketItem}>
              <Text style={[styles.ticketNum, { color: '#EF4444' }]}>{stats?.tickets?.pending ?? 0}</Text>
              <Text style={[styles.miniSub, { color: theme.textMuted }]}>Pending</Text>
            </View>
            <View style={styles.ticketItem}>
              <Text style={[styles.ticketNum, { color: '#F59E0B' }]}>{stats?.tickets?.inProgress ?? 0}</Text>
              <Text style={[styles.miniSub, { color: theme.textMuted }]}>In-Progress</Text>
            </View>
            <View style={styles.ticketItem}>
              <Text style={[styles.ticketNum, { color: '#10B981' }]}>{stats?.tickets?.resolved ?? 0}</Text>
              <Text style={[styles.miniSub, { color: theme.textMuted }]}>Resolved</Text>
            </View>
          </View>
        </View>

        {/* Operations Summary */}
        <View style={[styles.card, { backgroundColor: theme.surface }]}>
          <Text style={[styles.sectionLabel, { color: theme.textMuted }]}>OPERATIONS</Text>
          <View style={[styles.opsRow, { borderBottomColor: theme.border }]}>
            <Text style={[styles.opsLabel, { color: theme.textMain }]}>Active Visitors Inside</Text>
            <Text style={[styles.opsValue, { color: theme.primary }]}>{stats?.activeVisitors ?? 0}</Text>
          </View>
          <View style={[styles.opsRow, { borderBottomColor: theme.border }]}>
            <Text style={[styles.opsLabel, { color: theme.textMain }]}>Departments</Text>
            <Text style={[styles.opsValue, { color: theme.textMain }]}>{stats?.totalDepartments ?? 0}</Text>
          </View>
          <View style={[styles.opsRow, { borderBottomWidth: 0 }]}>
            <Text style={[styles.opsLabel, { color: theme.textMain }]}>Announcements / Posts</Text>
            <Text style={[styles.opsValue, { color: theme.textMain }]}>{stats?.totalPosts ?? 0}</Text>
          </View>
        </View>

        {/* Suspend / Activate Society Button */}
        <TouchableOpacity
          activeOpacity={0.8}
          disabled={toggleStatusMutation.isPending}
          onPress={handleToggleStatus}
          style={[
            styles.statusBtn,
            { backgroundColor: society?.isActive ? '#FEE2E2' : '#DCFCE7' },
          ]}
        >
          {toggleStatusMutation.isPending ? (
            <ActivityIndicator size="small" color={society?.isActive ? '#DC2626' : '#16A34A'} />
          ) : (
            <>
              <MaterialCommunityIcons
                name={society?.isActive ? 'block-helper' : 'check-circle-outline'}
                size={18}
                color={society?.isActive ? '#DC2626' : '#16A34A'}
              />
              <Text
                style={[
                  styles.statusBtnText,
                  { color: society?.isActive ? '#DC2626' : '#16A34A' },
                ]}
              >
                {society?.isActive ? 'Suspend Society' : 'Activate Society'}
              </Text>
            </>
          )}
        </TouchableOpacity>
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1 },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', padding: 16, paddingTop: 20 },
  backBtn: { padding: 4 },
  headerTitle: { flex: 1, fontSize: 18, fontWeight: '700', marginHorizontal: 12 },
  card: { padding: 16, borderRadius: 14, marginBottom: 14, elevation: 2 },
  rowBetween: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  cardTitle: { fontSize: 18, fontWeight: '800', flex: 1 },
  badge: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: 20 },
  sectionLabel: { fontSize: 11, fontWeight: '700', letterSpacing: 0.8, marginBottom: 8 },
  adminName: { fontSize: 16, fontWeight: '700' },
  subText: { fontSize: 13, lineHeight: 19 },
  twoCol: { flexDirection: 'row', justifyContent: 'space-between', gap: 12, marginBottom: 14 },
  miniCard: { flex: 1, padding: 16, borderRadius: 14, elevation: 2 },
  bigNum: { fontSize: 26, fontWeight: '800', marginTop: 8 },
  miniTitle: { fontSize: 14, fontWeight: '600', marginTop: 2 },
  miniSub: { fontSize: 12, marginTop: 2 },
  ticketRow: { flexDirection: 'row', justifyContent: 'space-around', marginTop: 6 },
  ticketItem: { alignItems: 'center' },
  ticketNum: { fontSize: 22, fontWeight: '800' },
  opsRow: { flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 10, borderBottomWidth: 0.5 },
  opsLabel: { fontSize: 14 },
  opsValue: { fontSize: 15, fontWeight: '700' },
  statusBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 14,
    borderRadius: 12,
    gap: 8,
    marginTop: 6,
  },
  statusBtnText: { fontSize: 15, fontWeight: '700' },
});

export default SocietyDetailsScreen;