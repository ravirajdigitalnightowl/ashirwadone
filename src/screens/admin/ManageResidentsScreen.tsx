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
} from 'react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import { ThemeContext } from '../../context/ThemeContext';
import { ThemeColors, getCardElevation } from '../../theme/colors';
import { CollapsibleHeader, useCollapsibleHeader } from '../../components/CollapsibleHeader';
import { SkeletonList } from '../../components/SkeletonCard';

// Hooks Import
import { useResidents, useToggleResidentStatus } from '../../hooks/useAdmin';

const getInitials = (name?: string) => {
  if (!name) return 'R';
  return name
    .trim()
    .split(/\s+/)
    .map((part) => part[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();
};

// Optimistic UI Card Component for Residents
const ResidentCard = React.memo(({ item, index, theme, styles, navigation, handleToggle }: any) => {
  const [localIsActive, setLocalIsActive] = useState(item.isActive);

  useEffect(() => {
    setLocalIsActive(item.isActive);
  }, [item.isActive]);

  const onSwitchToggle = () => {
    const currentStatus = localIsActive;
    setLocalIsActive(!currentStatus);
    handleToggle(item._id, currentStatus);
  };

  const flatLocation = [
    item.tower ? `Tower ${item.tower}` : null,
    item.floor ? `Floor ${item.floor}` : null,
    `Flat ${item.flatNo}`,
  ]
    .filter(Boolean)
    .join(' • ');

  return (
    <Animated.View entering={FadeInDown.delay(Math.min(index * 45, 300)).duration(300)}>
      <View style={[styles.residentCard, !localIsActive && styles.inactiveCard]}>
        <View style={[styles.cardLeft, !localIsActive && { opacity: 0.55 }]}>
          <View style={[styles.avatarBox, !localIsActive && styles.inactiveAvatarBox]}>
            <Text style={[styles.avatarText, !localIsActive && { color: theme.textMuted }]}>
              {getInitials(item.name)}
            </Text>
            <View
              style={[
                styles.statusDot,
                {
                  backgroundColor: localIsActive
                    ? theme.semantic.success
                    : theme.semantic.warning,
                  borderColor: theme.surface,
                },
              ]}
            />
          </View>

          <View style={styles.residentInfo}>
            <Text
              numberOfLines={1}
              style={[styles.residentName, !localIsActive && styles.inactiveText]}
            >
              {item.name}
            </Text>

            <Text numberOfLines={1} style={styles.flatText}>
              {flatLocation}
            </Text>

            <View style={styles.metaBottomRow}>
              <MaterialCommunityIcons name="phone-outline" size={12} color={theme.iconMuted} />
              <Text style={styles.phoneText}>{item.phone}</Text>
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
            </View>
          </View>
        </View>

        <View style={styles.actionArea}>
          <TouchableOpacity
            style={styles.editBtn}
            activeOpacity={0.75}
            onPress={() => navigation.navigate('EditResidentScreen', { resident: item })}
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

const ManageResidentsScreen = ({ navigation }: any) => {
  const { theme } = useContext(ThemeContext);
  const styles = getStyles(theme);

  // Collapsible Header with Sticky Search Bar (subHeaderHeight = 60)
  const { translateY, scrollHandler, contentTopPadding } = useCollapsibleHeader({
    subHeaderHeight: 60,
    hideSubHeader: false,
  });

  // Search States
  const [searchInput, setSearchInput] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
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
  } = useResidents(debouncedSearch);

  const { mutate: toggleStatus } = useToggleResidentStatus();

  const residents = data?.pages?.flatMap((page) => page?.data?.residents || []) || [];

  const handleLoadMore = () => {
    if (hasNextPage && !isFetchingNextPage) {
      fetchNextPage();
    }
  };

  const handleToggle = (id: string, currentStatus: boolean) => {
    toggleStatus({ userId: id, isActive: !currentStatus });
  };

  return (
    <View style={styles.container}>
      <CollapsibleHeader
        title="Society Residents"
        subtitle="Manage all registered flats"
        translateY={translateY}
        rightElement={
          residents.length > 0 ? (
            <View style={styles.countBadge}>
              <Text style={styles.countBadgeText}>{residents.length}</Text>
            </View>
          ) : null
        }
        subHeader={
          <View style={styles.searchWrapper}>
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
                placeholder="Search name, phone, flat, tower..."
                placeholderTextColor={theme.textMuted}
                value={searchInput}
                onChangeText={setSearchInput}
                onFocus={() => setIsSearchFocused(true)}
                onBlur={() => setIsSearchFocused(false)}
              />
              {searchInput.length > 0 && (
                <TouchableOpacity onPress={() => setSearchInput('')} hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}>
                  <MaterialCommunityIcons name="close-circle" size={18} color={theme.iconMuted} />
                </TouchableOpacity>
              )}
            </View>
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
          data={residents}
          keyExtractor={(item) => item._id}
          onScroll={scrollHandler}
          scrollEventThrottle={16}
          renderItem={({ item, index }) => (
            <ResidentCard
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
              <MaterialCommunityIcons name="account-search-outline" size={38} color={theme.iconMuted} />
              <Text style={styles.emptyTitle}>No residents found</Text>
              <Text style={styles.emptySub}>
                {debouncedSearch
                  ? 'Try searching with a different name, flat, or phone number.'
                  : 'Tap "+ Add Resident" below to register a flat.'}
              </Text>
            </View>
          }
        />
      )}

      <TouchableOpacity
        style={styles.fab}
        activeOpacity={0.85}
        onPress={() => navigation.navigate('AddResidentScreen')}
      >
        <MaterialCommunityIcons name="plus" size={22} color="#FFFFFF" />
        <Text style={styles.fabText}>ADD RESIDENT</Text>
      </TouchableOpacity>
    </View>
  );
};

const getStyles = (theme: ThemeColors) => {
  const cardElevation = getCardElevation(theme);

  return StyleSheet.create({
    container: { flex: 1, backgroundColor: theme.background },

    countBadge: {
      backgroundColor: theme.primaryLight,
      paddingHorizontal: 10,
      paddingVertical: 4,
      borderRadius: 10,
    },
    countBadgeText: {
      fontSize: 12.5,
      fontWeight: '800',
      color: theme.primary,
    },

    searchWrapper: {
      paddingHorizontal: 18,
      paddingTop: 4,
      paddingBottom: 12,
    },
    searchContainer: {
      flexDirection: 'row',
      alignItems: 'center',
      backgroundColor: theme.background,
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

    listContainer: { paddingHorizontal: 18, paddingBottom: 100 },

    residentCard: {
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

    residentInfo: { flex: 1 },
    residentName: { fontSize: 15.5, fontWeight: '700', color: theme.textMain, marginBottom: 2 },
    inactiveText: { textDecorationLine: 'line-through', color: theme.textMuted },
    flatText: { fontSize: 12.5, color: theme.textMuted, fontWeight: '500', marginBottom: 5 },

    metaBottomRow: { flexDirection: 'row', alignItems: 'center', gap: 5 },
    phoneText: { fontSize: 12, color: theme.textMuted, fontWeight: '600' },
    statusPill: {
      paddingHorizontal: 7,
      paddingVertical: 2,
      borderRadius: 6,
      marginLeft: 4,
    },
    statusText: { fontSize: 10, fontWeight: '800', textTransform: 'uppercase' },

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
      marginTop: 20,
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

export default ManageResidentsScreen;