import React, { useContext, useState, useEffect } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  Switch,
  StyleSheet,
  ActivityIndicator,
  RefreshControl,
  TextInput,
  ScrollView,
  Image,
} from 'react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import { ThemeContext } from '../../context/ThemeContext';
import { ThemeColors, getCardElevation } from '../../theme/colors';
import { CollapsibleHeader, useCollapsibleHeader } from '../../components/CollapsibleHeader';
import { SkeletonList } from '../../components/SkeletonCard';

import { useWorkers, useToggleWorkerStatus, useDepartments } from '../../hooks/useAdmin';

const getInitials = (name?: string) => {
  if (!name) return 'S';
  return name
    .trim()
    .split(/\s+/)
    .map((part) => part[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();
};

// Optimistic UI Card Component
const WorkerCard = React.memo(({ item, index, theme, styles, navigation, handleToggle }: any) => {
  const [localIsActive, setLocalIsActive] = useState(item.isActive);

  useEffect(() => {
    setLocalIsActive(item.isActive);
  }, [item.isActive]);

  const onSwitchToggle = () => {
    const currentStatus = localIsActive;
    setLocalIsActive(!currentStatus);
    handleToggle(item._id, currentStatus);
  };

  const roleLine = [
    item.designation || null,
    item.department || 'Staff',
  ]
    .filter(Boolean)
    .join(' • ');

  return (
    <Animated.View entering={FadeInDown.delay(Math.min(index * 45, 300)).duration(300)}>
      <View style={[styles.workerCard, !localIsActive && styles.inactiveCard]}>
        <View style={[styles.cardLeft, !localIsActive && { opacity: 0.55 }]}>
          <View style={[styles.avatarBox, !localIsActive && styles.inactiveAvatarBox]}>
            {item.photoUrl ? (
              <Image source={{ uri: item.photoUrl }} style={styles.avatarImage} />
            ) : (
              <Text style={[styles.avatarText, !localIsActive && { color: theme.textMuted }]}>
                {getInitials(item.name)}
              </Text>
            )}
            <View
              style={[
                styles.statusDot,
                {
                  backgroundColor: !localIsActive
                    ? theme.semantic.warning
                    : item.isOnDuty
                    ? theme.semantic.success
                    : theme.iconMuted,
                  borderColor: theme.surface,
                },
              ]}
            />
          </View>

          <View style={styles.workerInfo}>
            <Text
              numberOfLines={1}
              style={[styles.workerName, !localIsActive && styles.inactiveText]}
            >
              {item.name}
            </Text>

            <Text numberOfLines={1} style={styles.workerDept}>
              {roleLine} • {item.phone}
            </Text>

            <View style={styles.badgesRow}>
              <View
                style={[
                  styles.statusPill,
                  {
                    backgroundColor: localIsActive
                      ? theme.semantic.successLight
                      : theme.semantic.warningLight,
                  },
                ]}
              >
                <Text
                  style={[
                    styles.statusText,
                    {
                      color: localIsActive
                        ? theme.semantic.success
                        : theme.semantic.warning,
                    },
                  ]}
                >
                  {localIsActive ? 'Active' : 'Suspended'}
                </Text>
              </View>

              {localIsActive && (
                <View
                  style={[
                    styles.dutyPill,
                    {
                      backgroundColor: item.isOnDuty
                        ? theme.semantic.infoLight
                        : theme.background,
                      borderColor: item.isOnDuty ? 'transparent' : theme.border,
                    },
                  ]}
                >
                  <View
                    style={[
                      styles.dutyDot,
                      {
                        backgroundColor: item.isOnDuty
                          ? theme.semantic.info
                          : theme.textMuted,
                      },
                    ]}
                  />
                  <Text
                    style={[
                      styles.dutyText,
                      {
                        color: item.isOnDuty
                          ? theme.semantic.info
                          : theme.textMuted,
                      },
                    ]}
                  >
                    {item.isOnDuty ? 'On Duty' : 'Off Duty'}
                  </Text>
                </View>
              )}
            </View>
          </View>
        </View>

        <View style={styles.actionArea}>
          <TouchableOpacity
            style={styles.editBtn}
            activeOpacity={0.75}
            onPress={() => navigation.navigate('EditWorkerScreen', { worker: item })}
          >
            <MaterialCommunityIcons name="pencil-outline" size={18} color={theme.primary} />
          </TouchableOpacity>

          <Switch
            value={localIsActive}
            onValueChange={onSwitchToggle}
            trackColor={{ false: theme.border, true: theme.primary }}
            thumbColor="#FFFFFF"
          />
        </View>
      </View>
    </Animated.View>
  );
});

const ManageStaffScreen = ({ navigation }: any) => {
  const { theme } = useContext(ThemeContext);
  const styles = getStyles(theme);

  // Sticky Search (56px) + Department Chips (42px) = 98px
  const { translateY, scrollHandler, contentTopPadding } = useCollapsibleHeader({
    subHeaderHeight: 98,
    hideSubHeader: false,
  });

  const [searchInput, setSearchInput] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [selectedDept, setSelectedDept] = useState('All');
  const [isSearchFocused, setIsSearchFocused] = useState(false);

  useEffect(() => {
    const handler = setTimeout(() => {
      setDebouncedSearch(searchInput);
    }, 500);
    return () => clearTimeout(handler);
  }, [searchInput]);

  const {
    data,
    isLoading,
    refetch,
    isRefetching,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
  } = useWorkers(debouncedSearch, selectedDept);

  const { data: deptData } = useDepartments();
  const { mutate: toggleStatus } = useToggleWorkerStatus();

  const workers = data?.pages?.flatMap((page) => page?.data?.workers || []) || [];
  const activeDepartments = deptData?.data?.departments?.filter((d: any) => d.isActive) || [];

  const handleLoadMore = () => {
    if (hasNextPage && !isFetchingNextPage) {
      fetchNextPage();
    }
  };

  const handleToggle = (id: string, currentStatus: boolean) => {
    toggleStatus({ workerId: id, isActive: !currentStatus });
  };

  return (
    <View style={styles.container}>
      <CollapsibleHeader
        title="Staff Directory"
        subtitle="Manage society workers"
        translateY={translateY}
        rightElement={
          <TouchableOpacity
            onPress={() => navigation.navigate('ManageDepartmentsScreen')}
            activeOpacity={0.8}
            style={styles.deptHeaderBtn}
          >
            <MaterialCommunityIcons name="office-building-cog-outline" size={16} color={theme.primary} />
            <Text style={styles.deptHeaderText}>Depts</Text>
          </TouchableOpacity>
        }
        subHeader={
          <View style={styles.subHeaderWrapper}>
            {/* Search Input */}
            <View
              style={[
                styles.searchContainer,
                isSearchFocused && { borderColor: theme.primary, borderWidth: 1.5 },
              ]}
            >
              <MaterialCommunityIcons
                name="magnify"
                size={20}
                color={isSearchFocused ? theme.primary : theme.iconMuted}
              />
              <TextInput
                style={styles.searchInput}
                placeholder="Search name, phone, email..."
                placeholderTextColor={theme.textMuted}
                value={searchInput}
                onChangeText={setSearchInput}
                onFocus={() => setIsSearchFocused(true)}
                onBlur={() => setIsSearchFocused(false)}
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

            {/* Department Chips */}
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.filterScroll}
            >
              <TouchableOpacity
                style={[
                  styles.filterChip,
                  selectedDept === 'All' && {
                    backgroundColor: theme.primary,
                    borderColor: theme.primary,
                  },
                ]}
                onPress={() => setSelectedDept('All')}
              >
                <Text
                  style={[
                    styles.filterChipText,
                    selectedDept === 'All' && { color: '#FFFFFF' },
                  ]}
                >
                  All Staff
                </Text>
              </TouchableOpacity>

              {activeDepartments.map((dept: any) => {
                const isSelected = selectedDept === dept.name;
                return (
                  <TouchableOpacity
                    key={dept._id}
                    style={[
                      styles.filterChip,
                      isSelected && {
                        backgroundColor: theme.primary,
                        borderColor: theme.primary,
                      },
                    ]}
                    onPress={() => setSelectedDept(dept.name)}
                  >
                    <Text
                      style={[
                        styles.filterChipText,
                        isSelected && { color: '#FFFFFF' },
                      ]}
                    >
                      {dept.name}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </ScrollView>
          </View>
        }
      />

      {isLoading && !isRefetching ? (
        <SkeletonList
          count={6}
          variant="compact"
          containerStyle={{ paddingTop: contentTopPadding, paddingHorizontal: 18 }}
        />
      ) : (
        <Animated.FlatList
          data={workers}
          keyExtractor={(item) => item._id}
          onScroll={scrollHandler}
          scrollEventThrottle={16}
          renderItem={({ item, index }) => (
            <WorkerCard
              item={item}
              index={index}
              theme={theme}
              styles={styles}
              navigation={navigation}
              handleToggle={handleToggle}
            />
          )}
          onEndReached={handleLoadMore}
          onEndReachedThreshold={0.5}
          ListFooterComponent={
            isFetchingNextPage ? (
              <ActivityIndicator color={theme.primary} style={{ marginVertical: 20 }} />
            ) : null
          }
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
              <MaterialCommunityIcons
                name="account-hard-hat"
                size={38}
                color={theme.iconMuted}
              />
              <Text style={styles.emptyTitle}>No staff members found</Text>
              <Text style={styles.emptySub}>
                {debouncedSearch || selectedDept !== 'All'
                  ? 'Try clearing your search or switching departments.'
                  : 'Tap "+ Add Staff" below to onboard your first worker.'}
              </Text>
            </View>
          }
        />
      )}

      <TouchableOpacity
        style={styles.fab}
        activeOpacity={0.85}
        onPress={() => navigation.navigate('AddWorkerScreen')}
      >
        <MaterialCommunityIcons name="plus" size={22} color="#FFFFFF" />
        <Text style={styles.fabText}>ADD STAFF</Text>
      </TouchableOpacity>
    </View>
  );
};

const getStyles = (theme: ThemeColors) => {
  const cardElevation = getCardElevation(theme);

  return StyleSheet.create({
    container: { flex: 1, backgroundColor: theme.background },

    deptHeaderBtn: {
      flexDirection: 'row',
      alignItems: 'center',
      backgroundColor: theme.primaryLight,
      paddingHorizontal: 10,
      paddingVertical: 6,
      borderRadius: 10,
      gap: 4,
    },
    deptHeaderText: {
      fontSize: 12,
      fontWeight: '700',
      color: theme.primary,
    },

    subHeaderWrapper: {
      paddingTop: 4,
      paddingBottom: 10,
    },
    searchContainer: {
      flexDirection: 'row',
      alignItems: 'center',
      backgroundColor: theme.background,
      marginHorizontal: 18,
      paddingHorizontal: 14,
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
    filterScroll: {
      paddingHorizontal: 18,
      paddingTop: 10,
      alignItems: 'center',
    },
    filterChip: {
      backgroundColor: theme.background,
      borderWidth: 1,
      borderColor: theme.border,
      paddingVertical: 6,
      paddingHorizontal: 14,
      borderRadius: 20,
      marginRight: 8,
    },
    filterChipText: {
      fontSize: 12.5,
      fontWeight: '700',
      color: theme.textMuted,
    },

    listContainer: { paddingHorizontal: 18, paddingBottom: 100 },

    workerCard: {
      ...cardElevation,
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      padding: 14,
      borderRadius: 16,
      marginBottom: 12,
    },
    inactiveCard: {
      backgroundColor: theme.mode === 'dark' ? theme.background : '#F8FAFC',
    },

    cardLeft: { flexDirection: 'row', alignItems: 'center', flex: 1, paddingRight: 8 },
    avatarBox: {
      width: 48,
      height: 48,
      borderRadius: 15,
      backgroundColor: theme.primaryLight,
      alignItems: 'center',
      justifyContent: 'center',
      marginRight: 12,
    },
    inactiveAvatarBox: {
      backgroundColor: theme.border,
    },
    avatarImage: {
      width: 48,
      height: 48,
      borderRadius: 15,
    },
    avatarText: {
      fontSize: 16,
      fontWeight: '800',
      color: theme.primary,
    },
    statusDot: {
      position: 'absolute',
      bottom: -2,
      right: -2,
      width: 12,
      height: 12,
      borderRadius: 6,
      borderWidth: 2,
    },

    workerInfo: { flex: 1 },
    workerName: { fontSize: 15.5, fontWeight: '700', color: theme.textMain, marginBottom: 2 },
    inactiveText: { textDecorationLine: 'line-through', color: theme.textMuted },
    workerDept: { fontSize: 12.5, color: theme.textMuted, fontWeight: '500', marginBottom: 5 },

    badgesRow: { flexDirection: 'row', alignItems: 'center', gap: 6 },
    statusPill: {
      paddingHorizontal: 7,
      paddingVertical: 2,
      borderRadius: 6,
    },
    statusText: { fontSize: 10, fontWeight: '800', textTransform: 'uppercase' },
    dutyPill: {
      flexDirection: 'row',
      alignItems: 'center',
      paddingHorizontal: 7,
      paddingVertical: 2,
      borderRadius: 6,
      borderWidth: 1,
    },
    dutyDot: {
      width: 5,
      height: 5,
      borderRadius: 2.5,
      marginRight: 4,
    },
    dutyText: {
      fontSize: 10,
      fontWeight: '800',
      textTransform: 'uppercase',
    },

    actionArea: {
      alignItems: 'flex-end',
      justifyContent: 'space-between',
      height: 62,
    },
    editBtn: {
      width: 30,
      height: 30,
      borderRadius: 9,
      backgroundColor: theme.primaryLight,
      alignItems: 'center',
      justifyContent: 'center',
    },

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

    fab: {
      position: 'absolute',
      bottom: 24,
      right: 20,
      backgroundColor: theme.primary,
      flexDirection: 'row',
      alignItems: 'center',
      paddingVertical: 13,
      paddingHorizontal: 18,
      borderRadius: 28,
      shadowColor: theme.primary,
      shadowOffset: { width: 0, height: 6 },
      shadowOpacity: 0.35,
      shadowRadius: 10,
      elevation: 7,
    },
    fabText: {
      color: '#FFFFFF',
      fontSize: 13,
      fontWeight: '800',
      marginLeft: 6,
      letterSpacing: 0.5,
    },
  });
};

export default ManageStaffScreen;