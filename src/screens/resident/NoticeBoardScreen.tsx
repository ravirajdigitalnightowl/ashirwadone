import React, { useContext, useState, useMemo } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator,
  RefreshControl,
  Image,
  ScrollView,
  StatusBar,
} from 'react-native';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { ThemeContext } from '../../context/ThemeContext';
import { ThemeColors, getCardElevation } from '../../theme/colors';
import { CollapsibleHeader, useCollapsibleHeader } from '../../components/CollapsibleHeader';
import { SkeletonList } from '../../components/SkeletonCard';

import { useAllPosts } from '../../hooks/useResident';

const POST_TYPES = ['All', 'Event', 'Alert', 'General'];
const MONTH_FILTERS = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
];

const NoticeBoardScreen = ({ navigation }: any) => {
  const { theme, isDarkMode } = useContext(ThemeContext);
  const styles = useMemo(() => getStyles(theme), [theme]);

  // Sticky Type Chips Row (46px) + Date Filter Row (40px) = 86px
  const { translateY, scrollHandler, contentTopPadding } = useCollapsibleHeader({
    subHeaderHeight: 86,
    hideSubHeader: false,
  });

  // ==========================================
  // FILTERS STATE
  // ==========================================
  const [activeType, setActiveType] = useState('All');
  const [isMonthView, setIsMonthView] = useState(false);
  const [selectedMonth, setSelectedMonth] = useState<string | undefined>(undefined);
  const [selectedYear, setSelectedYear] = useState(new Date().getFullYear().toString());

  // ==========================================
  // FETCH DATA
  // ==========================================
  const {
    data,
    isLoading,
    refetch,
    isRefetching,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
  } = useAllPosts(activeType, selectedMonth, selectedYear);

  const posts = data?.pages?.flatMap((page) => page?.data?.posts || []) || [];

  // ==========================================
  // HELPERS
  // ==========================================
  const getTypeStyle = (type: string) => {
    if (type === 'Alert') {
      return {
        color: theme.semantic.danger,
        bg: theme.semantic.dangerLight,
        icon: 'alert-decagram',
      };
    }
    if (type === 'Event') {
      return {
        color: theme.semantic.info,
        bg: theme.semantic.infoLight,
        icon: 'party-popper',
      };
    }
    return {
      color: theme.primary,
      bg: theme.primaryLight,
      icon: 'bullhorn-outline',
    };
  };

  const openPost = (post: any) => {
    navigation.navigate('PostDetailScreen', { post });
  };

  const currentMonthName = MONTH_FILTERS[new Date().getMonth()];
  const currentYearStr = new Date().getFullYear().toString();

  // ==========================================
  // RENDER CARD
  // ==========================================
  const renderItem = ({ item, index }: { item: any; index: number }) => {
    const typeMeta = getTypeStyle(item.type);

    return (
      <Animated.View entering={FadeInDown.delay(Math.min(index * 50, 300)).duration(320)}>
        <TouchableOpacity
          style={styles.card}
          activeOpacity={0.8}
          onPress={() => openPost(item)}
        >
          {item.mediaUrl ? (
            <Image source={{ uri: item.mediaUrl }} style={styles.cardImage} resizeMode="cover" />
          ) : null}

          <View style={styles.cardContent}>
            <View style={styles.cardMetaRow}>
              <View style={[styles.badge, { backgroundColor: typeMeta.bg }]}>
                <MaterialCommunityIcons
                  name={typeMeta.icon}
                  size={12}
                  color={typeMeta.color}
                  style={{ marginRight: 4 }}
                />
                <Text style={[styles.badgeText, { color: typeMeta.color }]}>{item.type}</Text>
              </View>

              <View style={styles.dateContainer}>
                <MaterialCommunityIcons name="calendar-clock" size={13} color={theme.iconMuted} />
                <Text style={styles.date}>
                  {new Date(item.createdAt).toLocaleDateString([], {
                    day: 'numeric',
                    month: 'short',
                    year: 'numeric',
                  })}
                </Text>
              </View>
            </View>

            <Text style={styles.title} numberOfLines={2}>
              {item.title}
            </Text>
            <Text style={styles.description} numberOfLines={2}>
              {item.description}
            </Text>

            <View style={styles.readMoreRow}>
              <Text style={styles.readMoreText}>Read full notice</Text>
              <MaterialCommunityIcons name="arrow-right" size={14} color={theme.primary} />
            </View>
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
        title="Notice Board"
        subtitle="Community updates & alerts"
        onBack={() => navigation.goBack()}
        translateY={translateY}
        rightElement={
          posts.length > 0 ? (
            <View style={styles.countBadge}>
              <Text style={styles.countBadgeText}>{posts.length}</Text>
            </View>
          ) : null
        }
        subHeader={
          <View style={styles.subHeaderWrapper}>
            {/* Row 1: Category Filters */}
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.typeFilterScroll}
            >
              {POST_TYPES.map((type) => {
                const isSelected = activeType === type;
                return (
                  <TouchableOpacity
                    key={type}
                    style={[
                      styles.typeChip,
                      isSelected && {
                        backgroundColor: theme.primary,
                        borderColor: theme.primary,
                      },
                    ]}
                    onPress={() => setActiveType(type)}
                  >
                    <Text
                      style={[
                        styles.typeChipText,
                        isSelected && { color: '#FFFFFF' },
                      ]}
                    >
                      {type}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </ScrollView>

            {/* Row 2: Date Filters */}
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
                      setSelectedMonth(undefined);
                      setSelectedYear(currentYearStr);
                    }}
                    activeOpacity={0.75}
                  >
                    <MaterialCommunityIcons name="close" size={15} color={theme.textMain} />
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
                    const isActive = selectedMonth === month;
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
                        onPress={() => setSelectedMonth(month)}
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
                <>
                  <TouchableOpacity
                    style={[
                      styles.dateChip,
                      !selectedMonth && {
                        backgroundColor: theme.primaryLight,
                        borderColor: theme.primary,
                      },
                    ]}
                    onPress={() => {
                      setSelectedMonth(undefined);
                      setSelectedYear(currentYearStr);
                    }}
                  >
                    <Text
                      style={[
                        styles.dateChipText,
                        !selectedMonth && { color: theme.primary },
                      ]}
                    >
                      All Time
                    </Text>
                  </TouchableOpacity>

                  <TouchableOpacity
                    style={[
                      styles.dateChip,
                      selectedMonth === currentMonthName &&
                        selectedYear === currentYearStr && {
                          backgroundColor: theme.primaryLight,
                          borderColor: theme.primary,
                        },
                    ]}
                    onPress={() => {
                      setSelectedYear(currentYearStr);
                      setSelectedMonth(currentMonthName);
                    }}
                  >
                    <Text
                      style={[
                        styles.dateChipText,
                        selectedMonth === currentMonthName &&
                          selectedYear === currentYearStr && {
                            color: theme.primary,
                          },
                      ]}
                    >
                      This Month
                    </Text>
                  </TouchableOpacity>

                  <TouchableOpacity
                    style={styles.dateChip}
                    onPress={() => {
                      setIsMonthView(true);
                      if (!selectedMonth) setSelectedMonth(currentMonthName);
                    }}
                  >
                    <MaterialCommunityIcons
                      name="calendar-search"
                      size={13}
                      color={theme.iconMuted}
                      style={{ marginRight: 5 }}
                    />
                    <Text style={styles.dateChipText}>Select Month</Text>
                  </TouchableOpacity>
                </>
              )}
            </ScrollView>
          </View>
        }
      />

      {/* ========================================== */}
      {/* POSTS LIST */}
      {/* ========================================== */}
      {isLoading && !isRefetching ? (
        <SkeletonList
          count={4}
          containerStyle={{ paddingTop: contentTopPadding, paddingHorizontal: 18 }}
        />
      ) : (
        <Animated.FlatList
          data={posts}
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
          onEndReached={() => hasNextPage && !isFetchingNextPage && fetchNextPage()}
          onEndReachedThreshold={0.5}
          ListFooterComponent={
            isFetchingNextPage ? (
              <ActivityIndicator color={theme.primary} style={{ marginVertical: 20 }} />
            ) : null
          }
          ListEmptyComponent={
            <View style={styles.emptyCard}>
              <MaterialCommunityIcons
                name="bullhorn-variant-outline"
                size={38}
                color={theme.iconMuted}
              />
              <Text style={styles.emptyTitle}>No notices found</Text>
              <Text style={styles.emptySub}>
                No announcements match the selected category or month filter.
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

    // Filters
    subHeaderWrapper: {
      paddingTop: 4,
      paddingBottom: 10,
    },
    typeFilterScroll: {
      paddingHorizontal: 18,
      alignItems: 'center',
      height: 36,
    },
    typeChip: {
      backgroundColor: theme.background,
      borderWidth: 1,
      borderColor: theme.border,
      paddingVertical: 6,
      paddingHorizontal: 15,
      borderRadius: 20,
      marginRight: 8,
    },
    typeChipText: {
      fontSize: 12.5,
      fontWeight: '700',
      color: theme.textMuted,
    },

    dateFilterScroll: {
      paddingHorizontal: 18,
      paddingTop: 8,
      alignItems: 'center',
    },
    dateChip: {
      flexDirection: 'row',
      alignItems: 'center',
      backgroundColor: theme.background,
      borderWidth: 1,
      borderColor: theme.border,
      paddingVertical: 5.5,
      paddingHorizontal: 12,
      borderRadius: 9,
      marginRight: 8,
    },
    dateChipText: {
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
      paddingBottom: 40,
    },
    card: {
      ...cardElevation,
      borderRadius: 16,
      marginBottom: 14,
      overflow: 'hidden',
    },
    cardImage: {
      width: '100%',
      height: 165,
    },
    cardContent: {
      padding: 15,
    },
    cardMetaRow: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      marginBottom: 8,
    },
    badge: {
      flexDirection: 'row',
      alignItems: 'center',
      paddingHorizontal: 9,
      paddingVertical: 4,
      borderRadius: 7,
    },
    badgeText: {
      fontSize: 10.5,
      fontWeight: '800',
      textTransform: 'uppercase',
      letterSpacing: 0.4,
    },
    dateContainer: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 4,
    },
    date: {
      fontSize: 12,
      color: theme.textMuted,
      fontWeight: '600',
    },
    title: {
      fontSize: 16.5,
      fontWeight: '800',
      color: theme.textMain,
      marginBottom: 5,
      lineHeight: 22,
    },
    description: {
      fontSize: 13.5,
      color: theme.textMuted,
      lineHeight: 20,
    },
    readMoreRow: {
      flexDirection: 'row',
      alignItems: 'center',
      marginTop: 10,
      paddingTop: 9,
      borderTopWidth: 1,
      borderTopColor: theme.border,
      gap: 4,
    },
    readMoreText: {
      fontSize: 12,
      fontWeight: '700',
      color: theme.primary,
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

export default NoticeBoardScreen;