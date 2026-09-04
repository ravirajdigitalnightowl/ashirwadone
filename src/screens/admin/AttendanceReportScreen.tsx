import React, { useState, useContext } from 'react';
import { 
  View, Text, SafeAreaView, FlatList, TouchableOpacity, StyleSheet, 
  Platform, ActivityIndicator, RefreshControl, Modal 
} from 'react-native';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import { ThemeContext } from '../../context/ThemeContext';
import { ThemeColors } from '../../theme/colors';

import { useAttendanceReport, useWorkers } from '../../hooks/useAdmin'; 

const months = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];

const AttendanceReportScreen = ({ navigation }: any) => {
  const { theme } = useContext(ThemeContext);
  const styles = getStyles(theme);

  // ==========================================
  // 1. DAILY VIEW STATE (Main Screen)
  // ==========================================
  const [currentDate, setCurrentDate] = useState(new Date());
  const formattedDate = currentDate.toISOString().split('T')[0];

  // 🔥 FIX: Extracted Pagination Props for Daily View
  const { 
    data: dailyData, 
    isLoading: dailyLoading, 
    refetch: dailyRefetch, 
    isRefetching: dailyRefetching,
    fetchNextPage: fetchNextPageDaily,
    hasNextPage: hasNextPageDaily,
    isFetchingNextPage: isFetchingNextPageDaily
  } = useAttendanceReport(formattedDate, undefined, undefined, undefined);
  
  const dailyRecords = dailyData?.pages?.flatMap(page => page?.data?.attendance || []) || [];

  const handleLoadMoreDaily = () => {
    if (hasNextPageDaily && !isFetchingNextPageDaily) {
      fetchNextPageDaily();
    }
  };

  // ==========================================
  // 2. STAFF LIST STATE (Dropdown Modal)
  // ==========================================
  const [workerModalVisible, setWorkerModalVisible] = useState(false);
  
  const { data: workersRes, isLoading: loadingWorkers } = useWorkers();
  const availableWorkers = workersRes?.pages?.flatMap(page => page?.data?.workers || []) || [];

  // ==========================================
  // 3. MONTHLY HISTORY STATE (Worker Detail Modal)
  // ==========================================
  const [historyModalVisible, setHistoryModalVisible] = useState(false);
  const [selectedWorker, setSelectedWorker] = useState<any>(null);
  
  const [historyMonthIndex, setHistoryMonthIndex] = useState(new Date().getMonth());
  const [historyYear, setHistoryYear] = useState(new Date().getFullYear());
  const historyMonthStr = months[historyMonthIndex];

  // 🔥 FIX: Extracted Pagination Props for History View
  const { 
    data: historyData, 
    isLoading: historyLoading, 
    refetch: historyRefetch, 
    isRefetching: historyRefetching,
    fetchNextPage: fetchNextPageHistory,
    hasNextPage: hasNextPageHistory,
    isFetchingNextPage: isFetchingNextPageHistory
  } = useAttendanceReport(undefined, historyMonthStr, historyYear.toString(), selectedWorker?._id);

  const historyRecords = historyData?.pages?.flatMap(page => page?.data?.attendance || []) || [];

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
      setHistoryYear(prev => prev - 1);
    } else {
      setHistoryMonthIndex(prev => prev - 1);
    }
  };

  const handleNextMonth = () => {
    if (historyMonthIndex === 11) {
      setHistoryMonthIndex(0);
      setHistoryYear(prev => prev + 1);
    } else {
      setHistoryMonthIndex(prev => prev + 1);
    }
  };

  const openWorkerHistory = (workerObj: any) => {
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
      case 'Present': return { bg: theme.status.resolved + '20', text: theme.status.resolved };
      case 'Late': return { bg: '#F59E0B20', text: '#F59E0B' }; 
      case 'Half-Day': return { bg: '#8B5CF620', text: '#8B5CF6' }; 
      case 'Absent': return { bg: '#EF444420', text: '#EF4444' }; 
      default: return { bg: theme.status.pending + '20', text: theme.status.pending };
    }
  };

  const renderDailyItem = ({ item }: any) => {
    const statusStyle = getStatusStyle(item.status);
    return (
      <TouchableOpacity 
        style={styles.card} 
        activeOpacity={0.7} 
        onPress={() => openWorkerHistory(item.workerId)}
      >
        <View style={styles.cardHeader}>
          <View style={{ flex: 1 }}>
            <Text style={styles.name}>{item.workerId?.name || 'Unknown Worker'}</Text>
            <Text style={styles.dept}>
              {item.workerId?.designation ? `${item.workerId.designation} • ` : ''}{item.workerId?.department || 'N/A'}
            </Text>
          </View>
          <View style={[styles.statusBadge, { backgroundColor: statusStyle.bg }]}>
            <Text style={[styles.statusText, { color: statusStyle.text }]}>{item.status}</Text>
          </View>
        </View>
        <View style={styles.timeRow}>
          <MaterialCommunityIcons name="login" size={16} color={theme.status.resolved} />
          <Text style={styles.timeText}>In: {item.checkInTime ? new Date(item.checkInTime).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'}) : 'N/A'}</Text>
          <MaterialCommunityIcons name="logout" size={16} color={theme.status.pending} style={{ marginLeft: 20 }} />
          <Text style={styles.timeText}>Out: {item.checkOutTime ? new Date(item.checkOutTime).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'}) : 'N/A'}</Text>
        </View>
      </TouchableOpacity>
    );
  };

  const renderHistoryItem = ({ item }: any) => {
    const statusStyle = getStatusStyle(item.status);
    const recordDate = item.date ? new Date(item.date).toLocaleDateString([], { day: 'numeric', month: 'short', year: 'numeric', weekday: 'short' }) : 'Unknown Date';

    return (
      <View style={[styles.card, { padding: 14 }]}>
        <View style={styles.cardHeader}>
          <Text style={styles.recordDateText}>{recordDate}</Text>
          <View style={[styles.statusBadge, { backgroundColor: statusStyle.bg }]}>
            <Text style={[styles.statusText, { color: statusStyle.text }]}>{item.status}</Text>
          </View>
        </View>
        <View style={[styles.timeRow, { backgroundColor: 'transparent', padding: 0, marginTop: 8 }]}>
          <MaterialCommunityIcons name="login" size={16} color={theme.status.resolved} />
          <Text style={styles.timeText}>In: {item.checkInTime ? new Date(item.checkInTime).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'}) : 'N/A'}</Text>
          <MaterialCommunityIcons name="logout" size={16} color={theme.status.pending} style={{ marginLeft: 20 }} />
          <Text style={styles.timeText}>Out: {item.checkOutTime ? new Date(item.checkOutTime).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'}) : 'N/A'}</Text>
        </View>
      </View>
    );
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={{ marginRight: 16 }}>
          <MaterialCommunityIcons name="arrow-left" size={28} color={theme.textMain} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Daily Attendance</Text>
      </View>

      <View style={styles.dateSelector}>
        <TouchableOpacity onPress={handlePrevDay} style={styles.arrowBtn}>
          <MaterialCommunityIcons name="chevron-left" size={24} color={theme.textMain} />
        </TouchableOpacity>
        <View style={{ alignItems: 'center' }}>
          <Text style={styles.dateText}>{isToday ? "Today" : currentDate.toLocaleDateString([], { day: 'numeric', month: 'long', year: 'numeric' })}</Text>
          <Text style={styles.dayText}>{currentDate.toLocaleDateString([], { weekday: 'long' })}</Text>
        </View>
        <TouchableOpacity onPress={handleNextDay} style={styles.arrowBtn}>
          <MaterialCommunityIcons name="chevron-right" size={24} color={theme.textMain} />
        </TouchableOpacity>
      </View>

      <View style={styles.filterWrapper}>
        {loadingWorkers ? (
          <ActivityIndicator size="small" color={theme.primary} style={{ padding: 12 }} />
        ) : (
          <TouchableOpacity 
            style={styles.dropdownBtn} 
            activeOpacity={0.7} 
            onPress={() => setWorkerModalVisible(true)}
          >
            <View style={{ flexDirection: 'row', alignItems: 'center' }}>
              <MaterialCommunityIcons name="format-list-bulleted" size={20} color={theme.primary} style={{ marginRight: 8 }} />
              <Text style={styles.dropdownBtnText}>Select staff from directory</Text>
            </View>
            <MaterialCommunityIcons name="chevron-down" size={22} color={theme.textMuted} />
          </TouchableOpacity>
        )}
      </View>

      {/* DAILY LIST */}
      {dailyLoading && !dailyRefetching ? (
        <ActivityIndicator size="large" color={theme.primary} style={{ marginTop: 40 }} />
      ) : (
        <FlatList
          data={dailyRecords}
          keyExtractor={(item) => item._id}
          renderItem={renderDailyItem}
          contentContainerStyle={{ padding: 20, paddingBottom: 40 }}
          refreshControl={<RefreshControl refreshing={dailyRefetching} onRefresh={dailyRefetch} tintColor={theme.primary} />}
          
          // 🔥 FIX: Added Infinite Scroll for Daily View
          onEndReached={handleLoadMoreDaily}
          onEndReachedThreshold={0.5}
          ListFooterComponent={
            isFetchingNextPageDaily ? <ActivityIndicator color={theme.primary} style={{ marginVertical: 20 }} /> : null
          }

          ListEmptyComponent={
            <View style={{ alignItems: 'center', marginTop: 60 }}>
              <MaterialCommunityIcons name="calendar-blank-outline" size={50} color={theme.border} />
              <Text style={{ textAlign: 'center', color: theme.textMuted, marginTop: 12 }}>No attendance records for this date.</Text>
            </View>
          }
        />
      )}

      {/* STAFF SELECTION MODAL */}
      <Modal visible={workerModalVisible} transparent animationType="slide" onRequestClose={() => setWorkerModalVisible(false)}>
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Staff Directory</Text>
              <TouchableOpacity onPress={() => setWorkerModalVisible(false)} style={styles.closeBtn}>
                <MaterialCommunityIcons name="close" size={24} color={theme.textMain} />
              </TouchableOpacity>
            </View>

            <FlatList
              data={availableWorkers}
              keyExtractor={(item) => item._id}
              showsVerticalScrollIndicator={false}
              renderItem={({ item }) => (
                <TouchableOpacity 
                  style={styles.workerListItem}
                  onPress={() => openWorkerHistory(item)}
                >
                  <View>
                    <Text style={styles.workerListText}>{item.name}</Text>
                    <Text style={{ fontSize: 13, color: theme.textMuted, marginTop: 2 }}>
                      {item.designation ? `${item.designation} • ` : ''}{item.department || 'N/A'}
                    </Text>
                  </View>
                  <MaterialCommunityIcons name="chevron-right" size={22} color={theme.textMuted} />
                </TouchableOpacity>
              )}
              ListEmptyComponent={<Text style={{ textAlign: 'center', color: theme.textMuted, marginTop: 20 }}>No staff found.</Text>}
            />
          </View>
        </View>
      </Modal>

      {/* WORKER HISTORY MODAL */}
      <Modal visible={historyModalVisible} animationType="slide" presentationStyle="pageSheet" onRequestClose={() => setHistoryModalVisible(false)}>
        <View style={styles.historyModalContainer}>
          
          <View style={styles.historyModalHeader}>
            <View>
              <Text style={styles.modalTitle}>{selectedWorker?.name}'s Record</Text>
              <Text style={styles.modalSub}>{selectedWorker?.designation || selectedWorker?.department || 'Staff'}</Text>
            </View>
            <TouchableOpacity onPress={() => setHistoryModalVisible(false)} style={styles.closeBtn}>
              <MaterialCommunityIcons name="close" size={24} color={theme.textMain} />
            </TouchableOpacity>
          </View>

          <View style={[styles.dateSelector, { borderTopWidth: 0, backgroundColor: theme.background }]}>
            <TouchableOpacity onPress={handlePrevMonth} style={styles.arrowBtn}>
              <MaterialCommunityIcons name="chevron-left" size={24} color={theme.textMain} />
            </TouchableOpacity>
            <Text style={styles.dateText}>{historyMonthStr} {historyYear}</Text>
            <TouchableOpacity onPress={handleNextMonth} style={styles.arrowBtn}>
              <MaterialCommunityIcons name="chevron-right" size={24} color={theme.textMain} />
            </TouchableOpacity>
          </View>

          {historyLoading && !historyRefetching ? (
            <ActivityIndicator size="large" color={theme.primary} style={{ marginTop: 40 }} />
          ) : (
            <FlatList
              data={historyRecords}
              keyExtractor={(item) => item._id}
              renderItem={renderHistoryItem}
              contentContainerStyle={{ padding: 20, paddingBottom: 40 }}
              refreshControl={<RefreshControl refreshing={historyRefetching} onRefresh={historyRefetch} tintColor={theme.primary} />}
              
              // 🔥 FIX: Added Infinite Scroll for History View
              onEndReached={handleLoadMoreHistory}
              onEndReachedThreshold={0.5}
              ListFooterComponent={
                isFetchingNextPageHistory ? <ActivityIndicator color={theme.primary} style={{ marginVertical: 20 }} /> : null
              }

              ListEmptyComponent={<Text style={{ textAlign: 'center', color: theme.textMuted, marginTop: 40 }}>No records found for {historyMonthStr}.</Text>}
            />
          )}
        </View>
      </Modal>

    </SafeAreaView>
  );
};

const getStyles = (theme: ThemeColors) => StyleSheet.create({
  container: { flex: 1, backgroundColor: theme.background },
  header: { padding: 24, paddingTop: Platform.OS === 'ios' ? 20 : 40, flexDirection: 'row', alignItems: 'center', backgroundColor: theme.surface, borderBottomWidth: 1, borderBottomColor: theme.border },
  headerTitle: { fontSize: 22, fontWeight: '800', color: theme.textMain },
  
  dateSelector: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: 20, paddingVertical: 14, backgroundColor: theme.surface, borderBottomWidth: 1, borderBottomColor: theme.border },
  arrowBtn: { padding: 8, backgroundColor: theme.background, borderRadius: 8, borderWidth: 1, borderColor: theme.border },
  dateText: { fontSize: 17, fontWeight: '800', color: theme.primary },
  dayText: { fontSize: 13, color: theme.textMuted, marginTop: 2, fontWeight: '500' },

  filterWrapper: { backgroundColor: theme.surface, paddingHorizontal: 20, paddingVertical: 12, borderBottomWidth: 1, borderBottomColor: theme.border },
  dropdownBtn: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', backgroundColor: theme.background, borderWidth: 1, borderColor: theme.border, borderRadius: 12, paddingHorizontal: 16, paddingVertical: 14 },
  dropdownBtnText: { fontSize: 15, color: theme.textMain, fontWeight: '600' },

  card: { backgroundColor: theme.surface, borderRadius: 16, padding: 16, marginBottom: 12, elevation: 1, borderWidth: 1, borderColor: theme.border },
  cardHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 },
  name: { fontSize: 16, fontWeight: '800', color: theme.textMain, marginBottom: 2 },
  dept: { fontSize: 13, color: theme.textMuted, fontWeight: '500' },
  recordDateText: { fontSize: 14, fontWeight: '700', color: theme.textMain },
  
  statusBadge: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: 8 },
  statusText: { fontSize: 11, fontWeight: 'bold', textTransform: 'uppercase' },
  timeRow: { flexDirection: 'row', alignItems: 'center', backgroundColor: theme.background, padding: 12, borderRadius: 10 },
  timeText: { fontSize: 13, color: theme.textMuted, marginLeft: 6, fontWeight: '600' },

  modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'flex-end' },
  modalContent: { backgroundColor: theme.surface, borderTopLeftRadius: 24, borderTopRightRadius: 24, padding: 24, maxHeight: '80%', minHeight: '50%' },
  modalHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 },
  modalTitle: { fontSize: 20, fontWeight: '800', color: theme.textMain },
  workerListItem: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingVertical: 16, paddingHorizontal: 12, borderBottomWidth: 1, borderBottomColor: theme.border },
  workerListText: { fontSize: 16, color: theme.textMain, fontWeight: '600' },

  historyModalContainer: { flex: 1, backgroundColor: theme.background, paddingTop: Platform.OS === 'ios' ? 50 : 20 },
  historyModalHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', padding: 24, backgroundColor: theme.surface, borderBottomWidth: 1, borderBottomColor: theme.border },
  modalSub: { fontSize: 14, color: theme.textMuted, marginTop: 4, fontWeight: '500' },
  closeBtn: { padding: 8, backgroundColor: theme.background, borderRadius: 20, borderWidth: 1, borderColor: theme.border },
});

export default AttendanceReportScreen;