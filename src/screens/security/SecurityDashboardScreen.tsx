import React, { useContext, useState, useEffect } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Platform,
  ActivityIndicator,
  RefreshControl,
  Modal,
  Image,
  ScrollView,
  DeviceEventEmitter,
  TextInput,
  Alert,
  StatusBar,
  KeyboardAvoidingView,
} from 'react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import { ThemeContext } from '../../context/ThemeContext';
import { ThemeColors, getCardElevation } from '../../theme/colors';
import { AuthContext } from '../../context/AuthContext';
import { CollapsibleHeader, useCollapsibleHeader } from '../../components/CollapsibleHeader';
import { SkeletonList } from '../../components/SkeletonCard';
import {
  useActiveVisitors,
  useMarkExit,
  useMarkEntry,
  useVerifyPasscode,
} from '../../hooks/useVisitor';

// Duty Hooks
import { useTodayDutyStatus, useToggleDuty } from '../../hooks/useWorker';

const STANDARD_DATE_FILTERS = ['Today', 'This Week', 'This Month', 'By Month'];
const MONTH_FILTERS = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
];
const STATUS_FILTERS = ['Approved', 'Inside', 'Expected', 'Pending', 'Exited', 'Denied', 'All'];

const SecurityDashboardScreen = ({ navigation }: any) => {
  const { theme, isDarkMode } = useContext(ThemeContext);
  const styles = getStyles(theme);
  const insets = useSafeAreaInsets();

  const { userData, logout } = useContext(AuthContext);

  // Sticky Date Row (38px) + Status Chips Row (52px) = 90px
  const { translateY, scrollHandler, contentTopPadding } = useCollapsibleHeader({
    subHeaderHeight: 90,
    hideSubHeader: false,
  });

  // ATTENDANCE HOOKS
  const { data: dutyData, isLoading: isLoadingDuty } = useTodayDutyStatus();
  const { mutate: toggleDuty, isPending: isTogglingDuty } = useToggleDuty();
  const hasCheckedIn = dutyData?.hasCheckedIn;

  const [timeRange, setTimeRange] = useState('Today');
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
  } = useActiveVisitors(
    isMonthView ? undefined : timeRange,
    isMonthView ? timeRange : undefined,
    selectedYear
  );

  const { mutate: markExit, isPending: isExiting } = useMarkExit();
  const { mutate: markEntry, isPending: isEntering } = useMarkEntry();

  const [activeFilter, setActiveFilter] = useState('Approved');
  const [selectedVisitor, setSelectedVisitor] = useState<any>(null);
  const [modalVisible, setModalVisible] = useState(false);
  const [fullScreenImage, setFullScreenImage] = useState<string | null>(null);

  const [passcodeModalVisible, setPasscodeModalVisible] = useState(false);
  const [passcode, setPasscode] = useState('');

  const { mutate: verifyPasscode, isPending: isVerifying } = useVerifyPasscode(() => {
    setPasscodeModalVisible(false);
    setPasscode('');
  });

  useEffect(() => {
    const listener = DeviceEventEmitter.addListener('REFRESH_VISITORS', () => {
      refetch();
    });
    return () => listener.remove();
  }, [refetch]);

  const visitors = data?.pages?.flatMap((page) => page?.data?.visitors || []) || [];

  const filteredVisitors = visitors.filter((v: any) => {
    if (activeFilter === 'All') return true;
    if (activeFilter === 'Approved') return v.status === 'Approved';
    if (activeFilter === 'Inside') return v.status === 'Entered';
    if (activeFilter === 'Pending') return v.status === 'Pending';
    if (activeFilter === 'Expected') return v.status === 'Expected';
    if (activeFilter === 'Exited') return v.status === 'Exited';
    if (activeFilter === 'Denied') return v.status === 'Denied';
    return true;
  });

  const handleEntry = (id: string) => {
    markEntry(id, {
      onSuccess: () => {
        setModalVisible(false);
      },
    });
  };

  const handleExit = (id: string) => {
    markExit(id, {
      onSuccess: () => {
        setModalVisible(false);
      },
    });
  };

  const handleVerifyPasscode = () => {
    if (passcode.length === 6) {
      verifyPasscode(passcode);
    } else {
      Alert.alert('Invalid', 'Passcode must be exactly 6 digits.');
    }
  };

  const handleLogout = () => {
    Alert.alert('Logout', 'Are you sure you want to log out?', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Logout', style: 'destructive', onPress: () => logout() },
    ]);
  };

  const openVisitorDetails = (visitor: any) => {
    setSelectedVisitor(visitor);
    setModalVisible(true);
  };

  const getStatusStyle = (status: string) => {
    switch (status) {
      case 'Expected':
        return { color: theme.semantic.warning, bg: theme.semantic.warningLight };
      case 'Pending':
        return { color: theme.status.pending, bg: theme.semantic.warningLight };
      case 'Approved':
        return { color: theme.semantic.info, bg: theme.semantic.infoLight };
      case 'Entered':
        return { color: theme.semantic.success, bg: theme.semantic.successLight };
      case 'Denied':
        return { color: theme.semantic.danger, bg: theme.semantic.dangerLight };
      default:
        return { color: theme.textMuted, bg: theme.background };
    }
  };

  const formatTime = (dateString: string) => {
    if (!dateString) return 'N/A';
    const date = new Date(dateString);
    const shortMonths = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

    const day = date.getDate();
    const month = shortMonths[date.getMonth()];
    const time = date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

    return `${day} ${month} • ${time}`;
  };

  const getDisplayTime = (item: any) => {
    if (item.status === 'Exited' && item.exitTime) {
      return `Exited: ${formatTime(item.exitTime)}`;
    } else if (item.status === 'Entered' && item.entryTime) {
      return `Entered: ${formatTime(item.entryTime)}`;
    } else if (item.status === 'Expected') {
      return `Expected: ${formatTime(item.expectedDate || item.createdAt)}`;
    }
    return formatTime(item.createdAt);
  };

  const formatDisplayNames = (nameStr: string) => {
    if (!nameStr) return 'Unknown';
    const nameArr = nameStr.split(',').map((n) => n.trim());
    if (nameArr.length > 2) {
      return `${nameArr.slice(0, 2).join(', ')} & ${nameArr.length - 2} more`;
    }
    return nameStr;
  };

  const renderVisitorCard = ({ item, index }: { item: any; index: number }) => {
    const statusMeta = getStatusStyle(item.status);
    const displayStatus = item.status === 'Entered' ? 'Inside' : item.status;

    const flatLabel = [
      item.tower ? `${item.tower}` : null,
      item.floor ? `${item.floor}` : null,
      `Flat ${item.flatNo}`,
    ]
      .filter(Boolean)
      .join(' - ');

    return (
      <Animated.View entering={FadeInDown.delay(Math.min(index * 45, 300)).duration(300)}>
        <View style={styles.card}>
          <TouchableOpacity
            style={styles.cardContent}
            activeOpacity={0.75}
            onPress={() => openVisitorDetails(item)}
          >
            <TouchableOpacity
              style={styles.thumbnailContainer}
              activeOpacity={0.8}
              onPress={() => item.photoUrl && setFullScreenImage(item.photoUrl)}
            >
              {item.photoUrl ? (
                <Image source={{ uri: item.photoUrl }} style={styles.thumbnail} />
              ) : (
                <MaterialCommunityIcons name="account" size={26} color={theme.primary} />
              )}
            </TouchableOpacity>

            <View style={styles.visitorInfo}>
              <Text style={styles.visitorName} numberOfLines={1}>
                {formatDisplayNames(item.name)}
              </Text>
              <Text style={styles.visitorDetails} numberOfLines={1}>
                {flatLabel}
              </Text>

              <View style={styles.typeRow}>
                <MaterialCommunityIcons
                  name={
                    item.visitorType === 'Delivery'
                      ? 'bike'
                      : item.visitorType === 'Cab'
                      ? 'car'
                      : 'account-clock'
                  }
                  size={13}
                  color={theme.iconMuted}
                />
                <Text style={styles.typeText}>{item.visitorType}</Text>
              </View>
            </View>

            <View style={styles.actionArea}>
              <View
                style={[
                  styles.statusBadge,
                  {
                    backgroundColor: statusMeta.bg,
                    borderColor:
                      item.status === 'Exited' ? theme.border : statusMeta.color + '40',
                  },
                ]}
              >
                <View style={[styles.statusDot, { backgroundColor: statusMeta.color }]} />
                <Text style={[styles.statusText, { color: statusMeta.color }]}>
                  {displayStatus}
                </Text>
              </View>
              <Text style={styles.timeText}>{getDisplayTime(item)}</Text>
            </View>
          </TouchableOpacity>

          {item.status === 'Approved' && (
            <TouchableOpacity
              style={[styles.quickActionBtn, { backgroundColor: theme.semantic.success }]}
              activeOpacity={0.85}
              onPress={() => handleEntry(item._id)}
              disabled={isEntering}
            >
              <MaterialCommunityIcons
                name="login-variant"
                size={16}
                color="#FFFFFF"
                style={{ marginRight: 6 }}
              />
              <Text style={styles.quickActionBtnText}>MARK ENTRY</Text>
            </TouchableOpacity>
          )}

          {item.status === 'Entered' && (
            <TouchableOpacity
              style={[styles.quickActionBtn, { backgroundColor: theme.semantic.danger }]}
              activeOpacity={0.85}
              onPress={() => handleExit(item._id)}
              disabled={isExiting}
            >
              <MaterialCommunityIcons
                name="logout-variant"
                size={16}
                color="#FFFFFF"
                style={{ marginRight: 6 }}
              />
              <Text style={styles.quickActionBtnText}>MARK EXIT</Text>
            </TouchableOpacity>
          )}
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
        title="Gate Dashboard"
        subtitle={`${userData?.name || 'Security'} • Active Duty`}
        translateY={translateY}
        rightElement={
          <TouchableOpacity
            onPress={() => setPasscodeModalVisible(true)}
            activeOpacity={0.8}
            style={styles.otpHeaderBtn}
          >
            <MaterialCommunityIcons name="dialpad" size={16} color={theme.primary} />
            <Text style={styles.otpHeaderText}>OTP</Text>
          </TouchableOpacity>
        }
        subHeader={
          <View style={styles.subHeaderWrapper}>
            {/* Row 1: Date Filter */}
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
                      setTimeRange('Today');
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
                    const isActive = timeRange === month;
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
                        onPress={() => setTimeRange(month)}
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
                    timeRange === range ||
                    (range === 'By Month' && MONTH_FILTERS.includes(timeRange));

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
                          setTimeRange(MONTH_FILTERS[new Date().getMonth()]);
                        } else {
                          setTimeRange(range);
                        }
                      }}
                    >
                      <Text
                        style={[
                          styles.timeChipText,
                          isActive && { color: theme.primary },
                        ]}
                      >
                        {range === 'By Month' && MONTH_FILTERS.includes(timeRange)
                          ? timeRange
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
              contentContainerStyle={styles.filterScroll}
            >
              {STATUS_FILTERS.map((filter) => {
                const isSelected = activeFilter === filter;
                return (
                  <TouchableOpacity
                    key={filter}
                    style={[
                      styles.filterChip,
                      isSelected && {
                        backgroundColor: theme.primary,
                        borderColor: theme.primary,
                      },
                    ]}
                    onPress={() => setActiveFilter(filter)}
                  >
                    <Text
                      style={[
                        styles.filterChipText,
                        isSelected && { color: '#FFFFFF' },
                      ]}
                    >
                      {filter}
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
          count={5}
          containerStyle={{ paddingTop: contentTopPadding, paddingHorizontal: 18 }}
        />
      ) : (
        <Animated.FlatList
          data={filteredVisitors}
          keyExtractor={(item) => item._id}
          renderItem={renderVisitorCard}
          onScroll={scrollHandler}
          scrollEventThrottle={16}
          contentContainerStyle={[styles.listContainer, { paddingTop: contentTopPadding }]}
          showsVerticalScrollIndicator={false}
          refreshControl={
            <RefreshControl
              refreshing={isRefetching}
              onRefresh={() => refetch()}
              progressViewOffset={contentTopPadding}
              tintColor={theme.primary}
            />
          }
          ListEmptyComponent={
            <View style={styles.emptyCard}>
              <MaterialCommunityIcons
                name="clipboard-text-outline"
                size={38}
                color={theme.iconMuted}
              />
              <Text style={styles.emptyTitle}>No visitors found</Text>
              <Text style={styles.emptySub}>
                No {activeFilter !== 'All' ? activeFilter.toLowerCase() : ''} entries for this period.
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

      <TouchableOpacity
        style={styles.fab}
        activeOpacity={0.85}
        onPress={() => navigation.navigate('AddVisitorScreen')}
      >
        <MaterialCommunityIcons name="plus" size={24} color="#FFFFFF" />
        <Text style={styles.fabText}>NEW ENTRY</Text>
      </TouchableOpacity>

      {/* VISITOR DETAILS MODAL */}
      <Modal
        visible={modalVisible}
        transparent
        animationType="slide"
        onRequestClose={() => setModalVisible(false)}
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
              <Text style={styles.modalTitle}>Visitor Details</Text>
              <TouchableOpacity onPress={() => setModalVisible(false)} style={styles.closeBtn}>
                <MaterialCommunityIcons name="close" size={20} color={theme.textMain} />
              </TouchableOpacity>
            </View>

            {selectedVisitor && (
              <ScrollView showsVerticalScrollIndicator={false}>
                <View style={styles.modalTopSection}>
                  <TouchableOpacity
                    style={styles.modalPhotoContainer}
                    activeOpacity={0.8}
                    onPress={() =>
                      selectedVisitor.photoUrl && setFullScreenImage(selectedVisitor.photoUrl)
                    }
                  >
                    {selectedVisitor.photoUrl ? (
                      <Image source={{ uri: selectedVisitor.photoUrl }} style={styles.modalPhoto} />
                    ) : (
                      <MaterialCommunityIcons name="account" size={42} color={theme.primary} />
                    )}
                  </TouchableOpacity>

                  <View style={{ flex: 1, marginLeft: 15 }}>
                    <Text style={styles.modalName}>{selectedVisitor.name}</Text>
                    {(() => {
                      const modalStatus = getStatusStyle(selectedVisitor.status);
                      return (
                        <View
                          style={[
                            styles.modalStatusBadge,
                            { backgroundColor: modalStatus.bg },
                          ]}
                        >
                          <View
                            style={[styles.statusDot, { backgroundColor: modalStatus.color }]}
                          />
                          <Text style={[styles.modalStatusText, { color: modalStatus.color }]}>
                            {selectedVisitor.status === 'Entered'
                              ? 'Inside'
                              : selectedVisitor.status}
                          </Text>
                        </View>
                      );
                    })()}
                  </View>
                </View>

                <View style={styles.detailsGrid}>
                  {selectedVisitor.purpose ? (
                    <View style={[styles.detailItem, { width: '100%' }]}>
                      <Text style={styles.detailLabel}>Purpose of Visit</Text>
                      <Text style={styles.detailValue}>{selectedVisitor.purpose}</Text>
                    </View>
                  ) : null}

                  <View style={styles.detailItem}>
                    <Text style={styles.detailLabel}>Destination</Text>
                    <Text style={styles.detailValue}>
                      {selectedVisitor.tower ? `${selectedVisitor.tower} - ` : ''}
                      {selectedVisitor.floor ? `${selectedVisitor.floor} - ` : ''}Flat{' '}
                      {selectedVisitor.flatNo}
                    </Text>
                  </View>
                  <View style={styles.detailItem}>
                    <Text style={styles.detailLabel}>Visitor Type</Text>
                    <Text style={styles.detailValue}>{selectedVisitor.visitorType}</Text>
                  </View>
                  <View style={styles.detailItem}>
                    <Text style={styles.detailLabel}>Phone No.</Text>
                    <Text style={styles.detailValue}>{selectedVisitor.phone || 'N/A'}</Text>
                  </View>
                  <View style={styles.detailItem}>
                    <Text style={styles.detailLabel}>Vehicle No.</Text>
                    <Text style={styles.detailValue}>{selectedVisitor.vehicleNo || 'N/A'}</Text>
                  </View>
                </View>

                <View style={styles.logSection}>
                  <Text style={styles.logTitle}>Entry Logs</Text>
                  <View style={styles.logRow}>
                    <MaterialCommunityIcons name="login" size={17} color={theme.iconMuted} />
                    <Text style={styles.logText}>
                      Created: {formatTime(selectedVisitor.createdAt)}
                    </Text>
                  </View>
                  {selectedVisitor.entryTime && (
                    <View style={styles.logRow}>
                      <MaterialCommunityIcons
                        name="door-open"
                        size={17}
                        color={theme.semantic.success}
                      />
                      <Text style={styles.logText}>
                        Entered: {formatTime(selectedVisitor.entryTime)}
                      </Text>
                    </View>
                  )}
                  {selectedVisitor.exitTime && (
                    <View style={[styles.logRow, { marginBottom: 0 }]}>
                      <MaterialCommunityIcons
                        name="logout"
                        size={17}
                        color={theme.semantic.danger}
                      />
                      <Text style={styles.logText}>
                        Exited: {formatTime(selectedVisitor.exitTime)}
                      </Text>
                    </View>
                  )}
                </View>

                {selectedVisitor.status === 'Approved' && (
                  <TouchableOpacity
                    style={[styles.modalActionBtn, { backgroundColor: theme.semantic.success }]}
                    activeOpacity={0.85}
                    onPress={() => handleEntry(selectedVisitor._id)}
                    disabled={isEntering}
                  >
                    {isEntering ? (
                      <ActivityIndicator color="#FFFFFF" />
                    ) : (
                      <>
                        <MaterialCommunityIcons
                          name="login-variant"
                          size={20}
                          color="#FFFFFF"
                          style={{ marginRight: 8 }}
                        />
                        <Text style={styles.modalActionBtnText}>ALLOW ENTRY (MARK INSIDE)</Text>
                      </>
                    )}
                  </TouchableOpacity>
                )}

                {selectedVisitor.status === 'Entered' && (
                  <TouchableOpacity
                    style={[styles.modalActionBtn, { backgroundColor: theme.semantic.danger }]}
                    activeOpacity={0.85}
                    onPress={() => handleExit(selectedVisitor._id)}
                    disabled={isExiting}
                  >
                    {isExiting ? (
                      <ActivityIndicator color="#FFFFFF" />
                    ) : (
                      <>
                        <MaterialCommunityIcons
                          name="logout-variant"
                          size={20}
                          color="#FFFFFF"
                          style={{ marginRight: 8 }}
                        />
                        <Text style={styles.modalActionBtnText}>MARK EXIT FROM PREMISES</Text>
                      </>
                    )}
                  </TouchableOpacity>
                )}

                {selectedVisitor.status === 'Expected' && (
                  <TouchableOpacity
                    style={[styles.modalActionBtn, { backgroundColor: theme.primary }]}
                    activeOpacity={0.85}
                    onPress={() => {
                      setModalVisible(false);
                      setPasscodeModalVisible(true);
                    }}
                  >
                    <MaterialCommunityIcons
                      name="dialpad"
                      size={20}
                      color="#FFFFFF"
                      style={{ marginRight: 8 }}
                    />
                    <Text style={styles.modalActionBtnText}>ENTER PASSCODE</Text>
                  </TouchableOpacity>
                )}
              </ScrollView>
            )}
          </View>
        </View>
      </Modal>

      {/* FULLSCREEN IMAGE MODAL */}
      <Modal
        visible={!!fullScreenImage}
        transparent
        animationType="fade"
        onRequestClose={() => setFullScreenImage(null)}
      >
        <View style={styles.fullScreenContainer}>
          <TouchableOpacity
            style={[styles.fullScreenCloseBtn, { top: Math.max(insets.top + 10, 24) }]}
            onPress={() => setFullScreenImage(null)}
          >
            <MaterialCommunityIcons name="close-circle" size={36} color="#FFFFFF" />
          </TouchableOpacity>
          <View style={styles.fullScreenImageWrap}>
            {fullScreenImage && (
              <Image
                source={{ uri: fullScreenImage }}
                style={{ width: '100%', height: '80%' }}
                resizeMode="contain"
              />
            )}
          </View>
        </View>
      </Modal>

      {/* PASSCODE VERIFICATION MODAL */}
      <Modal
        visible={passcodeModalVisible}
        transparent
        animationType="slide"
        onRequestClose={() => {
          setPasscodeModalVisible(false);
          setPasscode('');
        }}
      >
        <KeyboardAvoidingView
          behavior={Platform.OS === 'ios' ? 'padding' : undefined}
          style={styles.modalOverlay}
        >
          <View
            style={[
              styles.modalContent,
              { minHeight: 'auto', paddingBottom: Math.max(insets.bottom + 14, 28) },
            ]}
          >
            <View style={styles.modalHandle} />

            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Verify Gate Passcode</Text>
              <TouchableOpacity
                onPress={() => {
                  setPasscodeModalVisible(false);
                  setPasscode('');
                }}
                style={styles.closeBtn}
              >
                <MaterialCommunityIcons name="close" size={20} color={theme.textMain} />
              </TouchableOpacity>
            </View>

            <Text style={styles.passcodeDesc}>
              Ask the guest for the 6-digit pre-approved OTP generated by the resident.
            </Text>

            <TextInput
              style={styles.passcodeInput}
              placeholder="000000"
              placeholderTextColor={theme.border}
              keyboardType="number-pad"
              maxLength={6}
              value={passcode}
              onChangeText={setPasscode}
              autoFocus
            />

            <TouchableOpacity
              style={[
                styles.verifyBtn,
                (isVerifying || passcode.length !== 6) && { opacity: 0.65 },
              ]}
              activeOpacity={0.85}
              onPress={handleVerifyPasscode}
              disabled={isVerifying || passcode.length !== 6}
            >
              {isVerifying ? (
                <ActivityIndicator color="#FFFFFF" />
              ) : (
                <Text style={styles.verifyBtnText}>VERIFY & ALLOW ENTRY</Text>
              )}
            </TouchableOpacity>
          </View>
        </KeyboardAvoidingView>
      </Modal>

      {/* BLOCKING ATTENDANCE MODAL */}
      <Modal
        visible={!isLoadingDuty && hasCheckedIn !== true}
        transparent
        animationType="fade"
      >
        <View style={styles.modalOverlayBg}>
          <View style={styles.dutyModalCard}>
            <View style={styles.iconCircle}>
              <MaterialCommunityIcons name="clock-alert-outline" size={56} color={theme.primary} />
            </View>
            <Text style={styles.dutyModalTitle}>Duty Not Started</Text>

            <Text style={styles.dutyModalSubtitle}>
              Please mark your attendance to view active visitors and start your shift.
            </Text>

            <View style={styles.shiftInfoBox}>
              <MaterialCommunityIcons
                name="clock-time-four-outline"
                size={16}
                color={theme.primary}
                style={{ marginRight: 6 }}
              />
              <Text style={styles.shiftInfoText}>
                Shift: {userData?.shiftStart || 'N/A'} - {userData?.shiftEnd || 'N/A'}
              </Text>
            </View>

            <TouchableOpacity
              style={styles.startDutyBtn}
              activeOpacity={0.85}
              onPress={() => toggleDuty('CHECK_IN')}
              disabled={isTogglingDuty}
            >
              {isTogglingDuty ? (
                <ActivityIndicator color="#FFFFFF" />
              ) : (
                <>
                  <MaterialCommunityIcons
                    name="login-variant"
                    size={20}
                    color="#FFFFFF"
                    style={{ marginRight: 8 }}
                  />
                  <Text style={styles.startDutyText}>START MY DUTY</Text>
                </>
              )}
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.logoutModalBtn}
              activeOpacity={0.8}
              onPress={handleLogout}
            >
              <MaterialCommunityIcons
                name="logout"
                size={18}
                color={theme.semantic.danger}
                style={{ marginRight: 6 }}
              />
              <Text style={styles.logoutModalText}>Logout</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </View>
  );
};

const getStyles = (theme: ThemeColors) => {
  const cardElevation = getCardElevation(theme);

  return StyleSheet.create({
    container: { flex: 1, backgroundColor: theme.background },

    otpHeaderBtn: {
      flexDirection: 'row',
      alignItems: 'center',
      backgroundColor: theme.primaryLight,
      paddingHorizontal: 11,
      paddingVertical: 6,
      borderRadius: 10,
      gap: 5,
    },
    otpHeaderText: {
      fontSize: 12.5,
      fontWeight: '800',
      color: theme.primary,
    },

    // Filters
    subHeaderWrapper: {
      paddingTop: 4,
      paddingBottom: 10,
    },
    dateFilterScroll: {
      paddingHorizontal: 18,
      alignItems: 'center',
      height: 34,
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

    filterScroll: {
      paddingHorizontal: 18,
      paddingTop: 8,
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

    // List & Cards
    listContainer: {
      paddingHorizontal: 18,
      paddingBottom: 100,
    },
    card: {
      ...cardElevation,
      borderRadius: 16,
      marginBottom: 12,
      overflow: 'hidden',
    },
    cardContent: {
      flexDirection: 'row',
      padding: 14,
    },

    thumbnailContainer: {
      width: 48,
      height: 48,
      borderRadius: 15,
      backgroundColor: theme.primaryLight,
      alignItems: 'center',
      justifyContent: 'center',
      overflow: 'hidden',
      marginRight: 12,
      borderWidth: 1,
      borderColor: theme.primary + '30',
    },
    thumbnail: { width: '100%', height: '100%' },

    visitorInfo: { flex: 1, justifyContent: 'center', paddingRight: 6 },
    visitorName: { fontSize: 16, fontWeight: '700', color: theme.textMain, marginBottom: 2 },
    visitorDetails: { fontSize: 13, color: theme.textMain, fontWeight: '600' },
    typeRow: { flexDirection: 'row', alignItems: 'center', marginTop: 4 },
    typeText: {
      color: theme.textMuted,
      fontSize: 11.5,
      fontWeight: '700',
      marginLeft: 4,
      textTransform: 'uppercase',
    },

    actionArea: { alignItems: 'flex-end', justifyContent: 'space-between' },
    statusBadge: {
      flexDirection: 'row',
      alignItems: 'center',
      paddingHorizontal: 9,
      paddingVertical: 4,
      borderRadius: 8,
      borderWidth: 1,
      gap: 5,
    },
    statusDot: {
      width: 6,
      height: 6,
      borderRadius: 3,
    },
    statusText: {
      fontSize: 10,
      fontWeight: '800',
      textTransform: 'uppercase',
    },
    timeText: {
      fontSize: 10.5,
      color: theme.textMuted,
      fontWeight: '600',
      marginTop: 8,
    },

    quickActionBtn: {
      flexDirection: 'row',
      paddingVertical: 11,
      alignItems: 'center',
      justifyContent: 'center',
    },
    quickActionBtnText: {
      color: '#FFFFFF',
      fontSize: 12.5,
      fontWeight: '800',
      letterSpacing: 0.8,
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

    // FAB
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
      elevation: 7,
      shadowColor: theme.primary,
      shadowOpacity: 0.35,
      shadowOffset: { width: 0, height: 6 },
      shadowRadius: 10,
    },
    fabText: {
      color: '#FFFFFF',
      fontSize: 13.5,
      fontWeight: '800',
      marginLeft: 6,
      letterSpacing: 0.5,
    },

    // Bottom Sheet Modals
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
      minHeight: '55%',
      maxHeight: '90%',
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
      marginBottom: 18,
    },
    modalTitle: { fontSize: 18.5, fontWeight: '800', color: theme.textMain },
    closeBtn: {
      width: 32,
      height: 32,
      backgroundColor: theme.background,
      borderRadius: 16,
      alignItems: 'center',
      justifyContent: 'center',
    },

    modalTopSection: {
      flexDirection: 'row',
      alignItems: 'center',
      marginBottom: 18,
      paddingBottom: 18,
      borderBottomWidth: 1,
      borderBottomColor: theme.border,
    },
    modalPhotoContainer: {
      width: 68,
      height: 68,
      borderRadius: 22,
      backgroundColor: theme.primaryLight,
      alignItems: 'center',
      justifyContent: 'center',
      overflow: 'hidden',
      borderWidth: 1,
      borderColor: theme.primary + '35',
    },
    modalPhoto: { width: '100%', height: '100%' },
    modalName: { fontSize: 19, fontWeight: '800', color: theme.textMain, marginBottom: 6 },
    modalStatusBadge: {
      flexDirection: 'row',
      alignItems: 'center',
      paddingHorizontal: 10,
      paddingVertical: 4,
      borderRadius: 8,
      alignSelf: 'flex-start',
      gap: 5,
    },
    modalStatusText: {
      fontSize: 11,
      fontWeight: '800',
      textTransform: 'uppercase',
    },

    detailsGrid: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      justifyContent: 'space-between',
      marginBottom: 14,
    },
    detailItem: {
      width: '48.5%',
      backgroundColor: theme.background,
      padding: 13,
      borderRadius: 12,
      marginBottom: 10,
      borderWidth: 1,
      borderColor: theme.border,
    },
    detailLabel: {
      fontSize: 11,
      color: theme.textMuted,
      fontWeight: '700',
      textTransform: 'uppercase',
      marginBottom: 3,
      letterSpacing: 0.4,
    },
    detailValue: { fontSize: 14.5, color: theme.textMain, fontWeight: '700' },

    logSection: {
      marginBottom: 18,
      backgroundColor: theme.background,
      padding: 14,
      borderRadius: 12,
      borderWidth: 1,
      borderColor: theme.border,
    },
    logTitle: {
      fontSize: 12,
      fontWeight: '800',
      color: theme.textMain,
      marginBottom: 10,
      textTransform: 'uppercase',
      letterSpacing: 0.5,
    },
    logRow: { flexDirection: 'row', alignItems: 'center', marginBottom: 8 },
    logText: { fontSize: 13.5, color: theme.textMuted, marginLeft: 9, fontWeight: '500' },

    modalActionBtn: {
      flexDirection: 'row',
      paddingVertical: 16,
      borderRadius: 14,
      alignItems: 'center',
      justifyContent: 'center',
      marginBottom: 10,
    },
    modalActionBtnText: {
      color: '#FFFFFF',
      fontSize: 14.5,
      fontWeight: '800',
      letterSpacing: 0.8,
    },

    // Fullscreen Image Modal
    fullScreenContainer: {
      flex: 1,
      backgroundColor: '#000000',
    },
    fullScreenCloseBtn: {
      position: 'absolute',
      right: 20,
      zIndex: 10,
    },
    fullScreenImageWrap: {
      flex: 1,
      justifyContent: 'center',
      alignItems: 'center',
    },

    // Passcode Modal
    passcodeDesc: {
      color: theme.textMuted,
      fontSize: 13.5,
      lineHeight: 20,
      marginBottom: 18,
    },
    passcodeInput: {
      backgroundColor: theme.background,
      borderWidth: 1.5,
      borderColor: theme.primary,
      borderRadius: 14,
      fontSize: 30,
      fontWeight: '800',
      letterSpacing: 10,
      textAlign: 'center',
      paddingVertical: 14,
      color: theme.textMain,
      marginBottom: 20,
    },
    verifyBtn: {
      backgroundColor: theme.primary,
      paddingVertical: 16,
      borderRadius: 14,
      alignItems: 'center',
    },
    verifyBtnText: {
      color: '#FFFFFF',
      fontWeight: '800',
      fontSize: 15,
      letterSpacing: 0.8,
    },

    // Blocking Attendance Modal
    modalOverlayBg: {
      flex: 1,
      backgroundColor: 'rgba(0, 0, 0, 0.82)',
      justifyContent: 'center',
      alignItems: 'center',
      padding: 20,
    },
    dutyModalCard: {
      backgroundColor: theme.surface,
      padding: 26,
      borderRadius: 24,
      alignItems: 'center',
      width: '100%',
      borderWidth: 1,
      borderColor: theme.cardBorder,
      elevation: 10,
      shadowColor: '#000',
      shadowOffset: { width: 0, height: 10 },
      shadowOpacity: 0.3,
      shadowRadius: 20,
    },
    iconCircle: {
      width: 88,
      height: 88,
      borderRadius: 28,
      backgroundColor: theme.primaryLight,
      alignItems: 'center',
      justifyContent: 'center',
      marginBottom: 18,
    },
    dutyModalTitle: { fontSize: 23, fontWeight: '900', color: theme.textMain, marginBottom: 8 },
    dutyModalSubtitle: {
      fontSize: 13.5,
      color: theme.textMuted,
      textAlign: 'center',
      lineHeight: 20,
      marginBottom: 18,
      paddingHorizontal: 8,
    },

    shiftInfoBox: {
      flexDirection: 'row',
      alignItems: 'center',
      backgroundColor: theme.primaryLight,
      paddingHorizontal: 14,
      paddingVertical: 8,
      borderRadius: 12,
      marginBottom: 22,
    },
    shiftInfoText: { fontSize: 13, color: theme.primary, fontWeight: '700' },

    startDutyBtn: {
      flexDirection: 'row',
      backgroundColor: theme.primary,
      width: '100%',
      paddingVertical: 16,
      borderRadius: 14,
      alignItems: 'center',
      justifyContent: 'center',
      elevation: 4,
      shadowColor: theme.primary,
      shadowOffset: { width: 0, height: 4 },
      shadowOpacity: 0.3,
      shadowRadius: 8,
    },
    startDutyText: { color: '#FFFFFF', fontSize: 15, fontWeight: '800', letterSpacing: 0.8 },

    logoutModalBtn: {
      flexDirection: 'row',
      alignItems: 'center',
      marginTop: 18,
      padding: 10,
    },
    logoutModalText: { color: theme.semantic.danger, fontSize: 14.5, fontWeight: '700' },
  });
};

export default SecurityDashboardScreen;