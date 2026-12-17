import React, { useState, useContext } from 'react';
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator,
  RefreshControl,
  Modal,
  StatusBar,
} from 'react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import { ThemeContext } from '../../context/ThemeContext';
import { ThemeColors, getCardElevation } from '../../theme/colors';
import { CollapsibleHeader, useCollapsibleHeader } from '../../components/CollapsibleHeader';
import { SkeletonList } from '../../components/SkeletonCard';

import { useAttendanceReport, useWorkers } from '../../hooks/useAdmin';

const MONTHS = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
];

const getInitials = (name?: string) => {
  if (!name) return 'W';
  return name
    .trim()
    .split(/\s+/)
    .map((part) => part[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();
};

const formatTime = (isoString?: string) => {
  if (!isoString) return 'N/A';
  return new Date(isoString).toLocaleTimeString([], {
    hour: '2-digit',
    minute: '2-digit',
  });
};

const AttendanceReportScreen = ({ navigation }: any) => {
  const { theme, isDarkMode } = useContext(ThemeContext);
  const styles = getStyles(theme);
  const insets = useSafeAreaInsets();

  // Sticky Date Row (52px) + Staff Directory Button Row (54px) = 106px
  const { translateY, scrollHandler, contentTopPadding } = useCollapsibleHeader({
    subHeaderHeight: 106,
    hideSubHeader: false,
  });

  // ==========================================
  // 1. DAILY VIEW STATE (Main Screen)
  // ==========================================
  const [currentDate, setCurrentDate] = useState(new Date());
  const formattedDate = currentDate.toISOString().split('T')[0];

  const {
    data: dailyData,
    isLoading: dailyLoading,
    refetch: dailyRefetch,
    isRefetching: dailyRefetching,
    fetchNextPage: fetchNextPageDaily,
    hasNextPage: hasNextPageDaily,
    isFetchingNextPage: isFetchingNextPageDaily,
  } = useAttendanceReport(formattedDate, undefined, undefined, undefined);

  const dailyRecords = dailyData?.pages?.flatMap((page) => page?.data?.attendance || []) || [];

  const handleLoadMoreDaily = () => {
    if (hasNextPageDaily && !isFetchingNextPageDaily) {
      fetchNextPageDaily();
    }
  };

  // ==========================================
  // 2. STAFF LIST STATE (Directory Modal)
  // ==========================================
  const [workerModalVisible, setWorkerModalVisible] = useState(false);

  const {
    data: workersRes,
    isLoading: loadingWorkers,
    fetchNextPage: fetchNextPageWorkers,
    hasNextPage: hasNextPageWorkers,
    isFetchingNextPage: isFetchingNextPageWorkers,
  } = useWorkers();
  const availableWorkers = workersRes?.pages?.flatMap((page) => page?.data?.workers || []) || [];

  // ==========================================
  // 3. MONTHLY HISTORY STATE (Worker Detail Modal)
  // ==========================================
  const [historyModalVisible, setHistoryModalVisible] = useState(false);
  const [selectedWorker, setSelectedWorker] = useState<any>(null);

  const [historyMonthIndex, setHistoryMonthIndex] = useState(new Date().getMonth());
  const [historyYear, setHistoryYear] = useState(new Date().getFullYear());
  const historyMonthStr = MONTHS[historyMonthIndex];

  const {
    data: historyData,
    isLoading: historyLoading,
    refetch: historyRefetch,
    isRefetching: historyRefetching,
    fetchNextPage: fetchNextPageHistory,
    hasNextPage: hasNextPageHistory,
    isFetchingNextPage: isFetchingNextPageHistory,
  } = useAttendanceReport(
    undefined,
    historyMonthStr,
    historyYear.toString(),
    selectedWorker?._id
  );

  const historyRecords = historyData?.pages?.flatMap((page) => page?.data?.attendance || []) || [];

  const handleLoadMoreHistory = () => {
    if (hasNextPageHistory && !isFetchingNextPageHistory) {
      fetchNextPageHistory();
    }
  };

  // ==========================================
  // HANDLERS
  // ==========================================
  const handlePrevDay = () => {
    const prev = new Date(currentDate);
    prev.setDate(currentDate.getDate() - 1);
    setCurrentDate(prev);
  };

  const handleNextDay = () => {
    const next = new Date(currentDate);
    next.setDate(currentDate.getDate() + 1);
    setCurrentDate(next);
  };

  const isToday = new Date().toDateString() === currentDate.toDateString();

  const handlePrevMonth = () => {
    if (historyMonthIndex === 0) {
      setHistoryMonthIndex(11);
      setHistoryYear((prev) => prev - 1);
    } else {
      setHistoryMonthIndex((prev) => prev - 1);
    }
  };

  const handleNextMonth = () => {
    if (historyMonthIndex === 11) {
      setHistoryMonthIndex(0);
      setHistoryYear((prev) => prev + 1);
    } else {
      setHistoryMonthIndex((prev) => prev + 1);
    }
  };

  const openWorkerHistory = (workerObj: any) => {
    if (!workerObj) return;
    setSelectedWorker(workerObj);
    setHistoryMonthIndex(currentDate.getMonth());
    setHistoryYear(currentDate.getFullYear());
    setWorkerModalVisible(false);
    setHistoryModalVisible(true);
  };

  // ==========================================
  // UI HELPERS & RENDERERS
  // ==========================================
  const getStatusStyle = (status: string) => {
    switch (status) {
      case 'Present':
        return { bg: theme.semantic.successLight, text: theme.semantic.success };
      case 'Late':
        return { bg: theme.semantic.warningLight, text: theme.semantic.warning };
      case 'Half-Day':
        return { bg: theme.semantic.infoLight, text: theme.semantic.info };
      case 'Absent':
        return { bg: theme.semantic.dangerLight, text: theme.semantic.danger };
      default:
        return { bg: theme.primaryLight, text: theme.primary };
    }
  };

  const renderDailyItem = ({ item, index }: { item: any; index: number }) => {
    const statusStyle = getStatusStyle(item.status);
    const workerName = item.workerId?.name || 'Unknown Worker';

    return (
      <Animated.View entering={FadeInDown.delay(Math.min(index * 45, 300)).duration(300)}>
        <TouchableOpacity
          style={styles.card}
          activeOpacity={0.75}
          onPress={() => openWorkerHistory(item.workerId)}
        >
          <View style={styles.cardHeader}>
            <View style={styles.workerLeftRow}>
              <View style={styles.avatarBox}>
                <Text style={styles.avatarText}>{getInitials(workerName)}</Text>
              </View>
              <View style={{ flex: 1 }}>
                <Text style={styles.name} numberOfLines={1}>
                  {workerName}
                </Text>
                <Text style={styles.dept} numberOfLines={1}>
                  {item.workerId?.designation ? `${item.workerId.designation} • ` : ''}
                  {item.workerId?.department || 'N/A'}
                </Text>
              </View>
            </View>

            <View style={[styles.statusBadge, { backgroundColor: statusStyle.bg }]}>
              <View style={[styles.statusDot, { backgroundColor: statusStyle.text }]} />
              <Text style={[styles.statusText, { color: statusStyle.text }]}>{item.status}</Text>
            </View>
          </View>

          <View style={styles.timeRow}>
            <View style={styles.timeBlock}>
              <MaterialCommunityIcons name="login" size={15} color={theme.semantic.success} />
              <Text style={styles.timeLabel}>In:</Text>
              <Text style={styles.timeText}>{formatTime(item.checkInTime)}</Text>
            </View>

            <View style={styles.timeDivider} />

            <View style={styles.timeBlock}>
              <MaterialCommunityIcons name="logout" size={15} color={theme.semantic.warning} />
              <Text style={styles.timeLabel}>Out:</Text>
              <Text style={styles.timeText}>{formatTime(item.checkOutTime)}</Text>
            </View>

            <MaterialCommunityIcons
              name="chevron-right"
              size={18}
              color={theme.iconMuted}
              style={{ marginLeft: 'auto' }}
            />
          </View>
        </TouchableOpacity>
      </Animated.View>
    );
  };

  const renderHistoryItem = ({ item, index }: { item: any; index: number }) => {
    const statusStyle = getStatusStyle(item.status);
    const recordDate = item.date
      ? new Date(item.date).toLocaleDateString([], {
          day: 'numeric',
          month: 'short',
          year: 'numeric',
          weekday: 'short',
        })
      : 'Unknown Date';

    return (
      <Animated.View entering={FadeInDown.delay(Math.min(index * 40, 260)).duration(280)}>
        <View style={[styles.card, { padding: 14 }]}>
          <View style={styles.cardHeader}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 7 }}>
              <MaterialCommunityIcons name="calendar-outline" size={16} color={theme.primary} />
              <Text style={styles.recordDateText}>{recordDate}</Text>
            </View>
            <View style={[styles.statusBadge, { backgroundColor: statusStyle.bg }]}>
              <View style={[styles.statusDot, { backgroundColor: statusStyle.text }]} />
              <Text style={[styles.statusText, { color: statusStyle.text }]}>{item.status}</Text>
            </View>
          </View>

          <View style={styles.timeRow}>
            <View style={styles.timeBlock}>
              <MaterialCommunityIcons name="login" size={15} color={theme.semantic.success} />
              <Text style={styles.timeLabel}>In:</Text>
              <Text style={styles.timeText}>{formatTime(item.checkInTime)}</Text>
            </View>

            <View style={styles.timeDivider} />

            <View style={styles.timeBlock}>
              <MaterialCommunityIcons name="logout" size={15} color={theme.semantic.warning} />
              <Text style={styles.timeLabel}>Out:</Text>
              <Text style={styles.timeText}>{formatTime(item.checkOutTime)}</Text>
            </View>
          </View>
        </View>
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
        title="Daily Attendance"
        subtitle="Staff check-in & shift logs"
        onBack={() => navigation.goBack()}
        translateY={translateY}
        rightElement={
          dailyRecords.length > 0 ? (
            <View style={styles.countBadge}>
              <Text style={styles.countBadgeText}>{dailyRecords.length}</Text>
            </View>
          ) : null
        }
        subHeader={
          <View style={styles.subHeaderWrapper}>
            {/* Row 1: Date Selector */}
            <View style={styles.dateSelector}>
              <TouchableOpacity onPress={handlePrevDay} style={styles.arrowBtn} activeOpacity={0.75}>
                <MaterialCommunityIcons name="chevron-left" size={20} color={theme.textMain} />
              </TouchableOpacity>

              <View style={styles.dateCenter}>
                <Text style={styles.dateText}>
                  {isToday
                    ? 'Today'
                    : currentDate.toLocaleDateString([], {
                        day: 'numeric',
                        month: 'short',
                        year: 'numeric',
                      })}
                </Text>
                <Text style={styles.dayText}>
                  {currentDate.toLocaleDateString([], { weekday: 'long' })}
                </Text>
              </View>

              <TouchableOpacity onPress={handleNextDay} style={styles.arrowBtn} activeOpacity={0.75}>
                <MaterialCommunityIcons name="chevron-right" size={20} color={theme.textMain} />
              </TouchableOpacity>
            </View>

            {/* Row 2: Staff Directory Selector */}
            <View style={styles.filterWrapper}>
              {loadingWorkers ? (
                <View style={[styles.dropdownBtn, { justifyContent: 'center' }]}>
                  <ActivityIndicator size="small" color={theme.primary} />
                </View>
              ) : (
                <TouchableOpacity
                  style={styles.dropdownBtn}
                  activeOpacity={0.75}
                  onPress={() => setWorkerModalVisible(true)}
                >
                  <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                    <MaterialCommunityIcons
                      name="account-search-outline"
                      size={18}
                      color={theme.primary}
                      style={{ marginRight: 8 }}
                    />
                    <Text style={styles.dropdownBtnText}>View individual monthly history</Text>
                  </View>
                  <MaterialCommunityIcons name="chevron-down" size={20} color={theme.iconMuted} />
                </TouchableOpacity>
              )}
            </View>
          </View>
        }
      />

      {/* DAILY LIST */}
      {dailyLoading && !dailyRefetching ? (
        <SkeletonList
          count={5}
          containerStyle={{ paddingTop: contentTopPadding, paddingHorizontal: 18 }}
        />
      ) : (
        <Animated.FlatList
          data={dailyRecords}
          keyExtractor={(item) => item._id}
          renderItem={renderDailyItem}
          onScroll={scrollHandler}
          scrollEventThrottle={16}
          contentContainerStyle={[styles.listContainer, { paddingTop: contentTopPadding }]}
          showsVerticalScrollIndicator={false}
          refreshControl={
            <RefreshControl
              refreshing={dailyRefetching}
              onRefresh={dailyRefetch}
              progressViewOffset={contentTopPadding}
              tintColor={theme.primary}
            />
          }
          onEndReached={handleLoadMoreDaily}
          onEndReachedThreshold={0.5}
          ListFooterComponent={
            isFetchingNextPageDaily ? (
              <ActivityIndicator color={theme.primary} style={{ marginVertical: 20 }} />
            ) : null
          }
          ListEmptyComponent={
            <View style={styles.emptyCard}>
              <MaterialCommunityIcons
                name="calendar-blank-outline"
                size={38}
                color={theme.iconMuted}
              />
              <Text style={styles.emptyTitle}>No attendance records</Text>
              <Text style={styles.emptySub}>
                No staff check-ins were recorded for this date.
              </Text>
            </View>
          }
        />
      )}

      {/* STAFF SELECTION MODAL */}
      <Modal
        visible={workerModalVisible}
        transparent
        animationType="slide"
        onRequestClose={() => setWorkerModalVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <View
            style={[
              styles.modalContent,
              { paddingBottom: Math.max(insets.bottom + 12, 24) },
            ]}
          >
            <View style={styles.modalHandle} />

            <View style={styles.modalHeader}>
              <View>
                <Text style={styles.modalTitle}>Staff Directory</Text>
                <Text style={styles.modalSubText}>Select a worker to view monthly logs</Text>
              </View>
              <TouchableOpacity
                onPress={() => setWorkerModalVisible(false)}
                style={styles.closeBtn}
              >
                <MaterialCommunityIcons name="close" size={20} color={theme.textMain} />
              </TouchableOpacity>
            </View>

            <FlatList
              data={availableWorkers}
              keyExtractor={(item) => item._id}
              showsVerticalScrollIndicator={false}
              onEndReached={() => {
                if (hasNextPageWorkers && !isFetchingNextPageWorkers) {
                  fetchNextPageWorkers();
                }
              }}
              onEndReachedThreshold={0.5}
              ListFooterComponent={
                isFetchingNextPageWorkers ? (
                  <ActivityIndicator color={theme.primary} style={{ marginVertical: 14 }} />
                ) : null
              }
              renderItem={({ item }) => (
                <TouchableOpacity
                  style={styles.workerListItem}
                  activeOpacity={0.75}
                  onPress={() => openWorkerHistory(item)}
                >
                  <View style={styles.workerLeftRow}>
                    <View style={styles.modalAvatarBox}>
                      <Text style={styles.modalAvatarText}>{getInitials(item.name)}</Text>
                    </View>
                    <View style={{ flex: 1 }}>
                      <Text style={styles.workerListText} numberOfLines={1}>
                        {item.name}
                      </Text>
                      <Text style={styles.workerListSub} numberOfLines={1}>
                        {item.designation ? `${item.designation} • ` : ''}
                        {item.department || 'N/A'}
                      </Text>
                    </View>
                  </View>
                  <MaterialCommunityIcons name="chevron-right" size={20} color={theme.iconMuted} />
                </TouchableOpacity>
              )}
              ListEmptyComponent={
                <Text style={{ textAlign: 'center', color: theme.textMuted, marginTop: 24 }}>
                  No staff found.
                </Text>
              }
            />
          </View>
        </View>
      </Modal>

      {/* WORKER HISTORY MODAL */}
      <Modal
        visible={historyModalVisible}
        animationType="slide"
        presentationStyle="pageSheet"
        onRequestClose={() => setHistoryModalVisible(false)}
      >
        <View style={styles.historyModalContainer}>
          <View
            style={[
              styles.historyModalHeader,
              { paddingTop: Math.max(insets.top + 10, 20) },
            ]}
          >
            <View style={{ flex: 1, paddingRight: 10 }}>
              <Text style={styles.modalTitle} numberOfLines={1}>
                {selectedWorker?.name}'s Record
              </Text>
              <Text style={styles.modalSubText}>
                {selectedWorker?.designation || selectedWorker?.department || 'Staff'}
              </Text>
            </View>
            <TouchableOpacity
              onPress={() => setHistoryModalVisible(false)}
              style={styles.closeBtn}
            >
              <MaterialCommunityIcons name="close" size={20} color={theme.textMain} />
            </TouchableOpacity>
          </View>

          <View style={styles.historyMonthBar}>
            <TouchableOpacity onPress={handlePrevMonth} style={styles.arrowBtn} activeOpacity={0.75}>
              <MaterialCommunityIcons name="chevron-left" size={20} color={theme.textMain} />
            </TouchableOpacity>
            <Text style={styles.dateText}>
              {historyMonthStr} {historyYear}
            </Text>
            <TouchableOpacity onPress={handleNextMonth} style={styles.arrowBtn} activeOpacity={0.75}>
              <MaterialCommunityIcons name="chevron-right" size={20} color={theme.textMain} />
            </TouchableOpacity>
          </View>

          {historyLoading && !historyRefetching ? (
            <SkeletonList
              count={5}
              containerStyle={{ paddingTop: 16, paddingHorizontal: 18 }}
            />
          ) : (
            <FlatList
              data={historyRecords}
              keyExtractor={(item) => item._id}
              renderItem={renderHistoryItem}
              contentContainerStyle={{ padding: 18, paddingBottom: 40 }}
              refreshControl={
                <RefreshControl
                  refreshing={historyRefetching}
                  onRefresh={historyRefetch}
                  tintColor={theme.primary}
                />
              }
              onEndReached={handleLoadMoreHistory}
              onEndReachedThreshold={0.5}
              ListFooterComponent={
                isFetchingNextPageHistory ? (
                  <ActivityIndicator color={theme.primary} style={{ marginVertical: 20 }} />
                ) : null
              }
              ListEmptyComponent={
                <View style={styles.emptyCard}>
                  <MaterialCommunityIcons
                    name="calendar-remove-outline"
                    size={36}
                    color={theme.iconMuted}
                  />
                  <Text style={styles.emptyTitle}>No monthly records</Text>
                  <Text style={styles.emptySub}>
                    No attendance logs found for {historyMonthStr} {historyYear}.
                  </Text>
                </View>
              }
            />
          )}
        </View>
      </Modal>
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
      paddingTop: 2,
      paddingBottom: 10,
    },
    dateSelector: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      paddingHorizontal: 18,
      paddingVertical: 6,
    },
    arrowBtn: {
      width: 34,
      height: 34,
      backgroundColor: theme.background,
      borderRadius: 10,
      borderWidth: 1,
      borderColor: theme.border,
      alignItems: 'center',
      justifyContent: 'center',
    },
    dateCenter: {
      alignItems: 'center',
    },
    dateText: { fontSize: 15.5, fontWeight: '800', color: theme.primary },
    dayText: { fontSize: 11.5, color: theme.textMuted, marginTop: 1, fontWeight: '600' },

    filterWrapper: {
      paddingHorizontal: 18,
      paddingTop: 6,
    },
    dropdownBtn: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      backgroundColor: theme.background,
      borderWidth: 1,
      borderColor: theme.border,
      borderRadius: 12,
      paddingHorizontal: 14,
      height: 42,
    },
    dropdownBtnText: { fontSize: 13.5, color: theme.textMain, fontWeight: '600' },

    listContainer: { paddingHorizontal: 18, paddingBottom: 40 },

    card: {
      ...cardElevation,
      borderRadius: 16,
      padding: 15,
      marginBottom: 12,
    },
    cardHeader: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      marginBottom: 12,
    },
    workerLeftRow: {
      flexDirection: 'row',
      alignItems: 'center',
      flex: 1,
      paddingRight: 8,
    },
    avatarBox: {
      width: 42,
      height: 42,
      borderRadius: 13,
      backgroundColor: theme.primaryLight,
      alignItems: 'center',
      justifyContent: 'center',
      marginRight: 11,
    },
    avatarText: {
      fontSize: 14.5,
      fontWeight: '800',
      color: theme.primary,
    },
    name: { fontSize: 15.5, fontWeight: '700', color: theme.textMain, marginBottom: 2 },
    dept: { fontSize: 12.5, color: theme.textMuted, fontWeight: '500' },
    recordDateText: { fontSize: 14, fontWeight: '700', color: theme.textMain },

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
    statusText: { fontSize: 10.5, fontWeight: '800', textTransform: 'uppercase' },

    timeRow: {
      flexDirection: 'row',
      alignItems: 'center',
      backgroundColor: theme.background,
      paddingVertical: 9,
      paddingHorizontal: 12,
      borderRadius: 10,
      borderWidth: 1,
      borderColor: theme.border,
    },
    timeBlock: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 5,
    },
    timeLabel: {
      fontSize: 12,
      color: theme.textMuted,
      fontWeight: '600',
    },
    timeText: { fontSize: 12.5, color: theme.textMain, fontWeight: '700' },
    timeDivider: {
      width: 1,
      height: 14,
      backgroundColor: theme.border,
      marginHorizontal: 14,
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

    modalOverlay: {
      flex: 1,
      backgroundColor: 'rgba(0, 0, 0, 0.55)',
      justifyContent: 'flex-end',
    },
    modalContent: {
      backgroundColor: theme.surface,
      borderTopLeftRadius: 24,
      borderTopRightRadius: 24,
      paddingHorizontal: 20,
      paddingTop: 12,
      maxHeight: '78%',
      minHeight: '45%',
      borderTopWidth: 1,
      borderColor: theme.cardBorder,
    },
    modalHandle: {
      width: 40,
      height: 4,
      borderRadius: 2,
      backgroundColor: theme.border,
      alignSelf: 'center',
      marginBottom: 14,
    },
    modalHeader: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      marginBottom: 14,
    },
    modalTitle: { fontSize: 18.5, fontWeight: '800', color: theme.textMain },
    modalSubText: { fontSize: 12.5, color: theme.textMuted, marginTop: 2, fontWeight: '500' },
    closeBtn: {
      width: 32,
      height: 32,
      backgroundColor: theme.background,
      borderRadius: 16,
      borderWidth: 1,
      borderColor: theme.border,
      alignItems: 'center',
      justifyContent: 'center',
    },

    workerListItem: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      paddingVertical: 12,
      paddingHorizontal: 4,
      borderBottomWidth: 1,
      borderBottomColor: theme.border,
    },
    modalAvatarBox: {
      width: 38,
      height: 38,
      borderRadius: 11,
      backgroundColor: theme.primaryLight,
      alignItems: 'center',
      justifyContent: 'center',
      marginRight: 11,
    },
    modalAvatarText: {
      fontSize: 13.5,
      fontWeight: '800',
      color: theme.primary,
    },
    workerListText: { fontSize: 15, color: theme.textMain, fontWeight: '700' },
    workerListSub: { fontSize: 12, color: theme.textMuted, marginTop: 2 },

    historyModalContainer: { flex: 1, backgroundColor: theme.background },
    historyModalHeader: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      paddingHorizontal: 18,
      paddingBottom: 14,
      backgroundColor: theme.surface,
      borderBottomWidth: 1,
      borderBottomColor: theme.cardBorder,
    },
    historyMonthBar: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      paddingHorizontal: 18,
      paddingVertical: 12,
      backgroundColor: theme.surface,
      borderBottomWidth: 1,
      borderBottomColor: theme.cardBorder,
    },
  });
};

export default AttendanceReportScreen;