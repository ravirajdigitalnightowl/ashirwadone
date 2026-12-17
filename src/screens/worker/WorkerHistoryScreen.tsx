import React, { useContext, useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator,
  RefreshControl,
  ScrollView,
  StatusBar,
} from 'react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import { ThemeContext } from '../../context/ThemeContext';
import { ThemeColors, getCardElevation } from '../../theme/colors';
import { CollapsibleHeader, useCollapsibleHeader } from '../../components/CollapsibleHeader';
import { SkeletonList } from '../../components/SkeletonCard';

// Real Hook Import
import { useWorkerTasks } from '../../hooks/useWorker';

const STANDARD_DATE_FILTERS = ['Today', 'This Week', 'This Month', 'By Month'];
const MONTH_FILTERS = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
];

const WorkerHistoryScreen = ({ navigation }: any) => {
  const { theme, isDarkMode } = useContext(ThemeContext);
  const styles = getStyles(theme);

  // Sticky Date Filter Row (46px)
  const { translateY, scrollHandler, contentTopPadding } = useCollapsibleHeader({
    subHeaderHeight: 46,
    hideSubHeader: false,
  });

  const [dateFilter, setDateFilter] = useState('Today');
  const [isMonthView, setIsMonthView] = useState(false);
  const [selectedYear, setSelectedYear] = useState(new Date().getFullYear().toString());

  const {
    data,
    isLoading,
    refetch,
    isRefetching,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
  } = useWorkerTasks(
    'Resolved',
    isMonthView ? undefined : dateFilter,
    isMonthView ? dateFilter : undefined,
    selectedYear
  );

  const allTasks = data?.pages?.flatMap((page) => page?.data?.tasks || []) || [];
  const historyTasks = allTasks.filter((t: any) => t.status === 'Resolved');

  const renderItem = ({ item, index }: { item: any; index: number }) => {
    const flatNo = item.createdBy?.flatNo || 'N/A';
    const tower = item.createdBy?.tower ? `${item.createdBy.tower} - ` : '';
    const floor = item.createdBy?.floor ? `${item.createdBy.floor} - ` : '';
    const displayAddress = `${tower}${floor}Flat ${flatNo}`;

    return (
      <Animated.View entering={FadeInDown.delay(Math.min(index * 45, 300)).duration(300)}>
        <TouchableOpacity
          style={styles.historyCard}
          activeOpacity={0.75}
          onPress={() => navigation.navigate('WorkerTaskDetails', { ticketId: item._id })}
        >
          <View style={styles.cardTopRow}>
            <View style={styles.cardLeft}>
              <View style={styles.iconBox}>
                <MaterialCommunityIcons
                  name="check-circle"
                  size={22}
                  color={theme.semantic.success}
                />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={styles.title} numberOfLines={1}>
                  {item.title}
                </Text>
                <Text style={styles.subtitle} numberOfLines={1}>
                  #{item._id.slice(-6).toUpperCase()} • {displayAddress}
                </Text>
              </View>
            </View>

            <View style={styles.resolvedBadge}>
              <Text style={styles.resolvedBadgeText}>Resolved</Text>
            </View>
          </View>

          <View style={styles.cardFooter}>
            <View style={styles.timeRow}>
              <MaterialCommunityIcons name="clock-check-outline" size={13} color={theme.iconMuted} />
              <Text style={styles.dateText}>
                Completed{' '}
                {new Date(item.updatedAt).toLocaleString([], {
                  month: 'short',
                  day: 'numeric',
                  hour: '2-digit',
                  minute: '2-digit',
                })}
              </Text>
            </View>
            <MaterialCommunityIcons name="chevron-right" size={18} color={theme.iconMuted} />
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
        title="Completed Jobs"
        subtitle="Your past performance & logs"
        translateY={translateY}
        rightElement={
          historyTasks.length > 0 ? (
            <View style={styles.countBadge}>
              <Text style={styles.countBadgeText}>{historyTasks.length}</Text>
            </View>
          ) : null
        }
        subHeader={
          <View style={styles.subHeaderWrapper}>
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.dateFilterScroll}
            >
              {isMonthView ? (
                <>
                  <TouchableOpacity
                    style={styles.backIconBtn}
                    onPress={() => {
                      setIsMonthView(false);
                      setDateFilter('Today');
                    }}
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
                          styles.timeChip,
                          isActive && {
                            backgroundColor: theme.primaryLight,
                            borderColor: theme.primary,
                          },
                        ]}
                        onPress={() => setDateFilter(month)}
                      >
                        <Text
                          style={[
                            styles.timeChipText,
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
                        styles.timeChip,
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
                          styles.timeChipText,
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
          </View>
        }
      />

      {isLoading && !isRefetching ? (
        <SkeletonList
          count={5}
          containerStyle={{ paddingTop: contentTopPadding, paddingHorizontal: 18 }}
        />
      ) : (
        <Animated.FlatList
          data={historyTasks}
          keyExtractor={(item) => item._id}
          renderItem={renderItem}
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
              <MaterialCommunityIcons
                name="clipboard-check-outline"
                size={38}
                color={theme.iconMuted}
              />
              <Text style={styles.emptyTitle}>No completed jobs yet</Text>
              <Text style={styles.emptySub}>
                Resolved tasks for this period will appear here.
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
    </View>
  );
};

const getStyles = (theme: ThemeColors) => {
  const cardElevation = getCardElevation(theme);

  return StyleSheet.create({
    container: { flex: 1, backgroundColor: theme.background },

    countBadge: {
      backgroundColor: theme.semantic.successLight,
      paddingHorizontal: 10,
      paddingVertical: 4,
      borderRadius: 10,
    },
    countBadgeText: {
      fontSize: 12.5,
      fontWeight: '800',
      color: theme.semantic.success,
    },

    // Sticky Date Filter Bar
    subHeaderWrapper: {
      paddingTop: 4,
      paddingBottom: 10,
    },
    dateFilterScroll: {
      paddingHorizontal: 18,
      alignItems: 'center',
      height: 32,
    },
    timeChip: {
      paddingVertical: 5,
      paddingHorizontal: 12,
      borderRadius: 9,
      marginRight: 8,
      backgroundColor: theme.background,
      borderWidth: 1,
      borderColor: theme.border,
    },
    timeChipText: {
      fontSize: 12,
      fontWeight: '700',
      color: theme.textMuted,
    },
    backIconBtn: {
      width: 28,
      height: 28,
      borderRadius: 14,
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
      height: 28,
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

    // List & Cards
    listContainer: {
      paddingHorizontal: 18,
      paddingBottom: 100,
    },
    historyCard: {
      ...cardElevation,
      padding: 15,
      borderRadius: 16,
      marginBottom: 12,
    },
    cardTopRow: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      marginBottom: 10,
    },
    cardLeft: {
      flexDirection: 'row',
      alignItems: 'center',
      flex: 1,
      paddingRight: 10,
    },
    iconBox: {
      width: 42,
      height: 42,
      borderRadius: 13,
      backgroundColor: theme.semantic.successLight,
      alignItems: 'center',
      justifyContent: 'center',
      marginRight: 12,
    },
    title: {
      fontSize: 15.5,
      fontWeight: '700',
      color: theme.textMain,
    },
    subtitle: {
      fontSize: 12.5,
      color: theme.textMuted,
      marginTop: 2,
      fontWeight: '500',
    },
    resolvedBadge: {
      backgroundColor: theme.semantic.successLight,
      paddingHorizontal: 9,
      paddingVertical: 4,
      borderRadius: 7,
    },
    resolvedBadgeText: {
      fontSize: 10.5,
      fontWeight: '800',
      color: theme.semantic.success,
      textTransform: 'uppercase',
    },
    cardFooter: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      paddingTop: 9,
      borderTopWidth: 1,
      borderTopColor: theme.border,
    },
    timeRow: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 5,
    },
    dateText: {
      fontSize: 12,
      fontWeight: '500',
      color: theme.textMuted,
    },

    // Empty State
    emptyCard: {
      ...cardElevation,
      padding: 28,
      borderRadius: 16,
      alignItems: 'center',
      marginTop: 16,
      borderStyle: 'dashed',
    },
    emptyTitle: {
      fontSize: 15,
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
  });
};

export default WorkerHistoryScreen;