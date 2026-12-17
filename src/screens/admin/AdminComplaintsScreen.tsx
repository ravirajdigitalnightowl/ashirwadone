import React, { useCallback, useContext, useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StatusBar,
  StyleSheet,
  ActivityIndicator,
  RefreshControl,
  ScrollView,
} from 'react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import { ThemeContext } from '../../context/ThemeContext';
import { ThemeColors, getCardElevation } from '../../theme/colors';
import { CollapsibleHeader, useCollapsibleHeader } from '../../components/CollapsibleHeader';
import { SkeletonList } from '../../components/SkeletonCard';

import { useAllTickets } from '../../hooks/useAdmin';

const STANDARD_DATE_FILTERS = ['Today', 'This Week', 'This Month', 'By Month'];
const MONTH_FILTERS = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
];
const STATUS_FILTERS: Array<'All' | 'Pending' | 'In-Progress' | 'Resolved'> = [
  'All',
  'Pending',
  'In-Progress',
  'Resolved',
];

const AdminComplaintsScreen: React.FC<{ navigation: any }> = ({ navigation }) => {
  const { theme, isDarkMode } = useContext(ThemeContext);
  const styles = getStyles(theme);

  // Sticky Date Row (44px) + Status Row (48px) = 92px
  const { translateY, scrollHandler, contentTopPadding } = useCollapsibleHeader({
    subHeaderHeight: 92,
    hideSubHeader: false,
  });

  // States for Filtering
  const [statusFilter, setStatusFilter] = useState<'All' | 'Pending' | 'In-Progress' | 'Resolved'>('All');
  const [dateFilter, setDateFilter] = useState('Today');

  // Inline Chip toggle & Year state
  const [isMonthView, setIsMonthView] = useState(false);
  const [selectedYear, setSelectedYear] = useState(new Date().getFullYear().toString());

  const {
    data: ticketsData,
    isLoading: loadingTickets,
    refetch,
    isRefetching,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
  } = useAllTickets(
    statusFilter,
    isMonthView ? undefined : dateFilter,
    isMonthView ? dateFilter : undefined,
    isMonthView ? selectedYear : undefined
  );

  const allTickets = ticketsData?.pages?.flatMap((page) => page?.data?.tickets || []) || [];

  const handleLoadMore = () => {
    if (hasNextPage && !isFetchingNextPage) {
      fetchNextPage();
    }
  };

  const renderTicket = useCallback(
    ({ item, index }: { item: any; index: number }) => {
      const statusColor =
        item.status === 'Pending'
          ? theme.status.pending
          : item.status === 'Resolved'
          ? theme.status.resolved
          : theme.status.inProgress;

      const tower = item.createdBy?.tower ? `Tower ${item.createdBy.tower}, ` : '';
      const flatNo = item.createdBy?.flatNo || 'N/A';
      const address = `${tower}Flat ${flatNo}`;

      return (
        <Animated.View entering={FadeInDown.delay(Math.min(index * 45, 300)).duration(300)}>
          <TouchableOpacity
            style={styles.ticketCard}
            activeOpacity={0.75}
            onPress={() => navigation.navigate('TicketDetails', { ticketId: item._id })}
          >
            <View style={styles.ticketHeader}>
              <View style={styles.idRow}>
                <Text style={styles.ticketId}>#{item._id.slice(-6).toUpperCase()}</Text>
                {item.category ? (
                  <View style={styles.categoryPill}>
                    <Text style={styles.categoryText}>{item.category}</Text>
                  </View>
                ) : null}
              </View>

              <View style={[styles.badge, { backgroundColor: statusColor + '1A' }]}>
                <View style={[styles.statusDot, { backgroundColor: statusColor }]} />
                <Text style={[styles.badgeText, { color: statusColor }]}>{item.status}</Text>
              </View>
            </View>

            <Text style={styles.ticketTitle} numberOfLines={2}>
              {item.title}
            </Text>

            <View style={styles.ticketFooter}>
              <View style={styles.footerItem}>
                <MaterialCommunityIcons name="home-outline" size={14} color={theme.iconMuted} />
                <Text style={styles.ticketAddress} numberOfLines={1}>
                  {address}
                </Text>
              </View>

              <View style={styles.footerItem}>
                <MaterialCommunityIcons name="clock-outline" size={13} color={theme.iconMuted} />
                <Text style={styles.ticketTime}>
                  {new Date(item.createdAt).toLocaleString([], {
                    month: 'short',
                    day: 'numeric',
                    hour: '2-digit',
                    minute: '2-digit',
                  })}
                </Text>
              </View>
            </View>
          </TouchableOpacity>
        </Animated.View>
      );
    },
    [theme, styles, navigation]
  );

  return (
    <View style={styles.container}>
      <StatusBar
        barStyle={isDarkMode ? 'light-content' : 'dark-content'}
        backgroundColor={theme.surface}
      />

      <CollapsibleHeader
        title="Complaints"
        subtitle="Manage all society requests"
        translateY={translateY}
        rightElement={
          allTickets.length > 0 ? (
            <View style={styles.countBadge}>
              <Text style={styles.countBadgeText}>{allTickets.length}</Text>
            </View>
          ) : null
        }
        subHeader={
          <View style={styles.subHeaderWrapper}>
            {/* Row 1: Date Filter (Inline Expand Logic) */}
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.dateFilterScroll}
            >
              {isMonthView ? (
                <>
                  <TouchableOpacity
                    style={styles.backIconBtn}
                    onPress={() => setIsMonthView(false)}
                    activeOpacity={0.75}
                  >
                    <MaterialCommunityIcons name="arrow-left" size={16} color={theme.textMain} />
                  </TouchableOpacity>

                  <View style={styles.yearSelector}>
                    <TouchableOpacity
                      onPress={() => setSelectedYear(String(Number(selectedYear) - 1))}
                      style={styles.yearArrow}
                    >
                      <MaterialCommunityIcons name="chevron-left" size={18} color={theme.textMain} />
                    </TouchableOpacity>
                    <Text style={styles.yearText}>{selectedYear}</Text>
                    <TouchableOpacity
                      onPress={() => setSelectedYear(String(Number(selectedYear) + 1))}
                      style={styles.yearArrow}
                    >
                      <MaterialCommunityIcons name="chevron-right" size={18} color={theme.textMain} />
                    </TouchableOpacity>
                  </View>

                  {MONTH_FILTERS.map((month) => {
                    const isActive = dateFilter === month;
                    return (
                      <TouchableOpacity
                        key={month}
                        style={[
                          styles.dateChip,
                          isActive && {
                            backgroundColor: theme.primaryLight,
                            borderColor: theme.primary,
                          },
                        ]}
                        onPress={() => setDateFilter(month)}
                      >
                        <Text
                          style={[
                            styles.dateChipText,
                            isActive && { color: theme.primary },
                          ]}
                        >
                          {month}
                        </Text>
                      </TouchableOpacity>
                    );
                  })}
                </>
              ) : (
                STANDARD_DATE_FILTERS.map((range) => {
                  const isActive =
                    dateFilter === range ||
                    (range === 'By Month' && MONTH_FILTERS.includes(dateFilter));

                  return (
                    <TouchableOpacity
                      key={range}
                      style={[
                        styles.dateChip,
                        isActive && {
                          backgroundColor: theme.primaryLight,
                          borderColor: theme.primary,
                        },
                      ]}
                      onPress={() => {
                        if (range === 'By Month') {
                          setIsMonthView(true);
                          setDateFilter(MONTH_FILTERS[new Date().getMonth()]);
                        } else {
                          setDateFilter(range);
                        }
                      }}
                    >
                      <Text
                        style={[
                          styles.dateChipText,
                          isActive && { color: theme.primary },
                        ]}
                      >
                        {range === 'By Month' && MONTH_FILTERS.includes(dateFilter)
                          ? dateFilter
                          : range}
                      </Text>
                    </TouchableOpacity>
                  );
                })
              )}
            </ScrollView>

            {/* Row 2: Status Filter */}
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.statusFilterScroll}
            >
              {STATUS_FILTERS.map((tab) => {
                const isSelected = statusFilter === tab;
                return (
                  <TouchableOpacity
                    key={tab}
                    style={[
                      styles.statusChip,
                      isSelected && {
                        backgroundColor: theme.primary,
                        borderColor: theme.primary,
                      },
                    ]}
                    onPress={() => setStatusFilter(tab)}
                  >
                    <Text
                      style={[
                        styles.statusChipText,
                        isSelected && { color: '#FFFFFF' },
                      ]}
                    >
                      {tab}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </ScrollView>
          </View>
        }
      />

      {loadingTickets && !isRefetching ? (
        <SkeletonList
          count={5}
          containerStyle={{ paddingTop: contentTopPadding, paddingHorizontal: 18 }}
        />
      ) : (
        <Animated.FlatList
          data={allTickets}
          keyExtractor={(item) => item._id}
          renderItem={renderTicket}
          onScroll={scrollHandler}
          scrollEventThrottle={16}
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
                name="clipboard-check-outline"
                size={38}
                color={theme.iconMuted}
              />
              <Text style={styles.emptyTitle}>No tickets found</Text>
              <Text style={styles.emptySub}>
                No complaints match the selected date and status filters.
              </Text>
            </View>
          }
        />
      )}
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

    subHeaderWrapper: {
      paddingTop: 4,
      paddingBottom: 10,
    },
    dateFilterScroll: {
      paddingHorizontal: 18,
      alignItems: 'center',
      height: 36,
    },
    dateChip: {
      paddingVertical: 6,
      paddingHorizontal: 12,
      borderRadius: 9,
      borderWidth: 1,
      borderColor: theme.border,
      marginRight: 8,
      backgroundColor: theme.background,
    },
    dateChipText: {
      fontSize: 12,
      fontWeight: '700',
      color: theme.textMuted,
    },
    backIconBtn: {
      width: 30,
      height: 30,
      borderRadius: 15,
      backgroundColor: theme.background,
      justifyContent: 'center',
      alignItems: 'center',
      marginRight: 8,
      borderWidth: 1,
      borderColor: theme.border,
    },
    yearSelector: {
      flexDirection: 'row',
      alignItems: 'center',
      backgroundColor: theme.background,
      borderRadius: 9,
      borderWidth: 1,
      borderColor: theme.border,
      paddingHorizontal: 4,
      height: 30,
      marginRight: 8,
    },
    yearArrow: {
      paddingHorizontal: 4,
    },
    yearText: {
      fontSize: 12.5,
      fontWeight: '800',
      color: theme.primary,
      marginHorizontal: 2,
    },

    statusFilterScroll: {
      paddingHorizontal: 18,
      paddingTop: 8,
      alignItems: 'center',
    },
    statusChip: {
      paddingVertical: 6,
      paddingHorizontal: 14,
      borderRadius: 20,
      borderWidth: 1,
      borderColor: theme.border,
      marginRight: 8,
      backgroundColor: theme.background,
    },
    statusChipText: {
      fontSize: 12.5,
      fontWeight: '700',
      color: theme.textMuted,
    },

    listContainer: { paddingHorizontal: 18, paddingBottom: 40 },

    ticketCard: {
      ...cardElevation,
      padding: 15,
      borderRadius: 16,
      marginBottom: 12,
    },
    ticketHeader: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      marginBottom: 8,
    },
    idRow: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 8,
      flex: 1,
      marginRight: 8,
    },
    ticketId: {
      fontSize: 12.5,
      fontWeight: '800',
      color: theme.textMuted,
      letterSpacing: 0.4,
    },
    categoryPill: {
      backgroundColor: theme.primaryLight,
      paddingHorizontal: 8,
      paddingVertical: 2.5,
      borderRadius: 6,
    },
    categoryText: {
      fontSize: 10.5,
      fontWeight: '700',
      color: theme.primary,
      textTransform: 'uppercase',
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

    ticketTitle: {
      fontSize: 16,
      fontWeight: '700',
      color: theme.textMain,
      marginBottom: 10,
      lineHeight: 22,
    },
    ticketFooter: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      paddingTop: 8,
      borderTopWidth: 1,
      borderTopColor: theme.border,
    },
    footerItem: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 4,
    },
    ticketAddress: {
      fontSize: 12.5,
      color: theme.textMuted,
      fontWeight: '600',
    },
    ticketTime: {
      fontSize: 12,
      color: theme.textMuted,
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

export default AdminComplaintsScreen;