// src/screens/resident/MyVisitorsScreen.tsx
import React, { useContext, useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator,
  RefreshControl,
  ScrollView,
  Modal,
  Image,
  Share,
  StatusBar,
} from 'react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import { ThemeContext } from '../../context/ThemeContext';
import { AuthContext } from '../../context/AuthContext';
import { ThemeColors, getCardElevation } from '../../theme/colors';
import { CollapsibleHeader, useCollapsibleHeader } from '../../components/CollapsibleHeader';
import { SkeletonList } from '../../components/SkeletonCard';
import { useMyVisitors } from '../../hooks/useVisitor';

const STANDARD_DATE_FILTERS = ['Today', 'This Week', 'This Month', 'By Month'];
const MONTH_FILTERS = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
];
const STATUS_FILTERS = ['Expected', 'Approved', 'Inside', 'Pending', 'Exited', 'Denied', 'All'];

const MyVisitorsScreen = ({ navigation }: any) => {
  const { theme, isDarkMode } = useContext(ThemeContext);
  const { userData } = useContext(AuthContext);
  const styles = getStyles(theme);
  const insets = useSafeAreaInsets();

  // Sticky Date Row (38px) + Status Chips Row (52px) = 90px
  const { translateY, scrollHandler, contentTopPadding } = useCollapsibleHeader({
    subHeaderHeight: 90,
    hideSubHeader: false,
  });

  const [timeRange, setTimeRange] = useState('Today');
  const [isMonthView, setIsMonthView] = useState(false);
  const [selectedYear, setSelectedYear] = useState(new Date().getFullYear().toString());

  const [activeFilter, setActiveFilter] = useState('Expected');

  const [selectedVisitor, setSelectedVisitor] = useState<any>(null);
  const [modalVisible, setModalVisible] = useState(false);
  const [fullScreenImage, setFullScreenImage] = useState<string | null>(null);

  const {
    data,
    isLoading,
    refetch,
    isRefetching,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
  } = useMyVisitors(
    isMonthView ? undefined : timeRange,
    isMonthView ? timeRange : undefined,
    selectedYear
  );

  const visitors = data?.pages?.flatMap((page) => page?.data?.visitors || []) || [];

  const filteredVisitors = visitors.filter((v: any) => {
    if (activeFilter === 'All') return true;
    if (activeFilter === 'Approved') return v.status === 'Approved';
    if (activeFilter === 'Inside') return v.status === 'Entered';
    if (activeFilter === 'Expected') return v.status === 'Expected';
    if (activeFilter === 'Pending') return v.status === 'Pending';
    if (activeFilter === 'Exited') return v.status === 'Exited';
    if (activeFilter === 'Denied') return v.status === 'Denied';
    return v.status === activeFilter;
  });

  const formatTime = (dateString: string) => {
    if (!dateString) return 'N/A';
    const date = new Date(dateString);
    const shortMonths = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    return `${date.getDate()} ${shortMonths[date.getMonth()]} • ${date.toLocaleTimeString([], {
      hour: '2-digit',
      minute: '2-digit',
    })}`;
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

  const openVisitorDetails = (visitor: any) => {
    setSelectedVisitor(visitor);
    setModalVisible(true);
  };

  const handleShare = async (visitor: any) => {
    try {
      const societyName = userData?.societyId?.name || 'Ashirwad Society';
      const message = `Hello ${visitor.name},\n\nYour Gate Pass for ${societyName} is ready.\n\nPlease show this OTP at the Main Gate for quick entry: *${visitor.passcode}*\n\nWelcome!`;
      await Share.share({ message });
    } catch (error) {
      console.log('Error sharing passcode:', error);
    }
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

    return (
      <Animated.View entering={FadeInDown.delay(Math.min(index * 45, 300)).duration(300)}>
        <TouchableOpacity
          activeOpacity={0.78}
          style={styles.card}
          onPress={() => openVisitorDetails(item)}
        >
          <View style={styles.cardTopRow}>
            <Text style={styles.visitorNameText} numberOfLines={2}>
              {formatDisplayNames(item.name)}
            </Text>

            <View
              style={[
                styles.cardBadge,
                {
                  backgroundColor: statusMeta.bg,
                  borderColor:
                    item.status === 'Exited' ? theme.border : statusMeta.color + '40',
                },
              ]}
            >
              <View style={[styles.statusDot, { backgroundColor: statusMeta.color }]} />
              <Text style={[styles.cardBadgeText, { color: statusMeta.color }]}>
                {displayStatus}
              </Text>
            </View>
          </View>

          <View style={styles.cardBottomRow}>
            <View style={{ flex: 1, paddingRight: 8 }}>
              <Text style={styles.visitorMetaText} numberOfLines={1}>
                {item.visitorType} • {item.vehicleNo || 'No Vehicle'}
              </Text>
              <View style={styles.timeRow}>
                <MaterialCommunityIcons name="clock-outline" size={13} color={theme.iconMuted} />
                <Text style={styles.visitorTimeText}>{formatTime(item.updatedAt)}</Text>
              </View>
            </View>

            {item.status === 'Expected' && item.passcode && (
              <View style={styles.listOtpBox}>
                <View>
                  <Text style={styles.otpMiniLabel}>OTP CODE</Text>
                  <Text style={styles.otpMiniCode}>{item.passcode}</Text>
                </View>
                <TouchableOpacity
                  style={styles.listShareBtn}
                  activeOpacity={0.8}
                  onPress={() => handleShare(item)}
                >
                  <MaterialCommunityIcons name="share-variant" size={18} color="#FFFFFF" />
                </TouchableOpacity>
              </View>
            )}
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
        title="My Visitors"
        subtitle="Manage your guests & deliveries"
        translateY={translateY}
        rightElement={
          filteredVisitors.length > 0 ? (
            <View style={styles.countBadge}>
              <Text style={styles.countBadgeText}>{filteredVisitors.length}</Text>
            </View>
          ) : null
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
                      styles.statusChip,
                      isSelected && {
                        backgroundColor: theme.primary,
                        borderColor: theme.primary,
                      },
                    ]}
                    onPress={() => setActiveFilter(filter)}
                  >
                    <Text
                      style={[
                        styles.statusChipText,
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
              onRefresh={refetch}
              progressViewOffset={contentTopPadding}
              tintColor={theme.primary}
            />
          }
          ListEmptyComponent={
            <View style={styles.emptyCard}>
              <MaterialCommunityIcons
                name="account-group-outline"
                size={38}
                color={theme.iconMuted}
              />
              <Text style={styles.emptyTitle}>No visitors found</Text>
              <Text style={styles.emptySub}>
                No {activeFilter !== 'All' ? activeFilter.toLowerCase() : ''} visitors match this date filter.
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
        onPress={() => navigation.navigate('InviteGuestScreen')}
      >
        <MaterialCommunityIcons name="account-plus" size={22} color="#FFFFFF" />
        <Text style={styles.fabText}>INVITE GUEST</Text>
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
              <Text style={styles.modalTitleText}>Visitor Details</Text>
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

                {selectedVisitor.status === 'Expected' && selectedVisitor.passcode && (
                  <View style={styles.passcodeHighlightBox}>
                    <Text style={styles.passcodeHint}>
                      Share this Passcode with your guest
                    </Text>
                    <Text style={styles.passcodeBigText}>{selectedVisitor.passcode}</Text>

                    <TouchableOpacity
                      style={styles.shareFullBtn}
                      activeOpacity={0.85}
                      onPress={() => handleShare(selectedVisitor)}
                    >
                      <MaterialCommunityIcons
                        name="share-variant"
                        size={19}
                        color="#FFFFFF"
                        style={{ marginRight: 8 }}
                      />
                      <Text style={styles.shareFullBtnText}>SHARE PASSCODE</Text>
                    </TouchableOpacity>
                  </View>
                )}

                <View style={styles.detailsGrid}>
                  {selectedVisitor.purpose ? (
                    <View style={[styles.detailItem, { width: '100%' }]}>
                      <Text style={styles.detailLabel}>Purpose of Visit</Text>
                      <Text style={styles.detailValue}>{selectedVisitor.purpose}</Text>
                    </View>
                  ) : null}

                  <View style={styles.detailItem}>
                    <Text style={styles.detailLabel}>Visitor Type</Text>
                    <Text style={styles.detailValue}>{selectedVisitor.visitorType}</Text>
                  </View>
                  <View style={styles.detailItem}>
                    <Text style={styles.detailLabel}>Phone No.</Text>
                    <Text style={styles.detailValue}>{selectedVisitor.phone || 'N/A'}</Text>
                  </View>
                  <View style={[styles.detailItem, { width: '100%' }]}>
                    <Text style={styles.detailLabel}>Vehicle No.</Text>
                    <Text style={styles.detailValue}>{selectedVisitor.vehicleNo || 'N/A'}</Text>
                  </View>
                </View>

                <View style={styles.logSection}>
                  <Text style={styles.logTitle}>Tracking Logs</Text>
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
    statusChip: {
      backgroundColor: theme.background,
      borderWidth: 1,
      borderColor: theme.border,
      paddingVertical: 6,
      paddingHorizontal: 14,
      borderRadius: 20,
      marginRight: 8,
    },
    statusChipText: {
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
      padding: 15,
      borderRadius: 16,
      marginBottom: 12,
    },
    cardTopRow: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'flex-start',
      marginBottom: 10,
    },
    visitorNameText: {
      flex: 1,
      fontSize: 16.5,
      fontWeight: '800',
      color: theme.textMain,
      marginRight: 10,
      lineHeight: 22,
    },
    cardBadge: {
      flexShrink: 0,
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
    cardBadgeText: {
      fontSize: 10.5,
      fontWeight: '800',
      textTransform: 'uppercase',
    },
    cardBottomRow: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
    },
    visitorMetaText: {
      color: theme.textMuted,
      fontSize: 13,
      fontWeight: '500',
      marginBottom: 4,
    },
    timeRow: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 4,
    },
    visitorTimeText: {
      color: theme.textMuted,
      fontSize: 12,
      fontWeight: '500',
    },

    listOtpBox: {
      flexDirection: 'row',
      alignItems: 'center',
      backgroundColor: theme.primaryLight,
      paddingLeft: 11,
      paddingVertical: 6,
      paddingRight: 6,
      borderRadius: 10,
      borderWidth: 1,
      borderColor: theme.primary,
      borderStyle: 'dashed',
    },
    otpMiniLabel: {
      fontSize: 9.5,
      color: theme.primary,
      fontWeight: '800',
      marginBottom: 1,
      letterSpacing: 0.4,
    },
    otpMiniCode: {
      fontSize: 16.5,
      color: theme.primary,
      fontWeight: '900',
      letterSpacing: 2,
    },
    listShareBtn: {
      backgroundColor: theme.primary,
      padding: 7,
      borderRadius: 8,
      marginLeft: 10,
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
      fontSize: 13,
      fontWeight: '800',
      marginLeft: 7,
      letterSpacing: 0.5,
    },

    // Modal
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
      minHeight: '50%',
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
    modalTitleText: { fontSize: 18.5, fontWeight: '800', color: theme.textMain },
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
      width: 66,
      height: 66,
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

    passcodeHighlightBox: {
      backgroundColor: theme.primaryLight,
      padding: 18,
      borderRadius: 16,
      borderWidth: 1.5,
      borderColor: theme.primary,
      borderStyle: 'dashed',
      alignItems: 'center',
      marginBottom: 18,
    },
    passcodeHint: {
      color: theme.textMuted,
      fontSize: 12.5,
      fontWeight: '600',
      marginBottom: 4,
    },
    passcodeBigText: {
      color: theme.primary,
      fontSize: 34,
      fontWeight: '900',
      letterSpacing: 8,
      marginBottom: 14,
    },
    shareFullBtn: {
      flexDirection: 'row',
      alignItems: 'center',
      backgroundColor: theme.primary,
      paddingVertical: 12,
      paddingHorizontal: 24,
      borderRadius: 12,
      width: '100%',
      justifyContent: 'center',
    },
    shareFullBtnText: {
      color: '#FFFFFF',
      fontSize: 13.5,
      fontWeight: '800',
      letterSpacing: 0.8,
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
    detailValue: {
      fontSize: 14.5,
      color: theme.textMain,
      fontWeight: '700',
    },

    logSection: {
      marginBottom: 16,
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
    logRow: {
      flexDirection: 'row',
      alignItems: 'center',
      marginBottom: 8,
    },
    logText: {
      fontSize: 13.5,
      color: theme.textMuted,
      marginLeft: 9,
      fontWeight: '500',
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
  });
};

export default MyVisitorsScreen;