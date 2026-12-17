import React, { useContext, useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Platform,
  ActivityIndicator,
  RefreshControl,
  Image,
  Modal,
  TextInput,
  Alert,
  ScrollView,
  KeyboardAvoidingView,
  StatusBar,
} from 'react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import { launchImageLibrary } from 'react-native-image-picker';
import { ThemeContext } from '../../context/ThemeContext';
import { ThemeColors, getCardElevation } from '../../theme/colors';
import { CollapsibleHeader, useCollapsibleHeader } from '../../components/CollapsibleHeader';
import { SkeletonList } from '../../components/SkeletonCard';
import { useInfiniteQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import api from '../../services/api';

const MONTH_FILTERS = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
];

const POST_TYPES = ['All', 'General', 'Event', 'Alert'];

const AdminPostsListScreen = ({ navigation }: any) => {
  const { theme, isDarkMode } = useContext(ThemeContext);
  const styles = getStyles(theme);
  const queryClient = useQueryClient();
  const insets = useSafeAreaInsets();

  // Sticky Date Row (38px) + Type Chips Row (48px) = 86px
  const { translateY, scrollHandler, contentTopPadding } = useCollapsibleHeader({
    subHeaderHeight: 86,
    hideSubHeader: false,
  });

  // Modal & Form States (Create + Edit dono ke liye)
  const [modalVisible, setModalVisible] = useState(false);
  const [editingPost, setEditingPost] = useState<any>(null);
  const [type, setType] = useState('General');
  const [title, setTitle] = useState('');
  const [desc, setDesc] = useState('');
  const [photo, setPhoto] = useState<any>(null);
  const [existingMediaUrl, setExistingMediaUrl] = useState<string | null>(null);
  const [removeMedia, setRemoveMedia] = useState(false);
  const [expiryDays, setExpiryDays] = useState('7');
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [focusedField, setFocusedField] = useState<string | null>(null);

  // Filter States
  const [activeFilter, setActiveFilter] = useState('All');
  const [isMonthView, setIsMonthView] = useState(false);
  const [dateFilter, setDateFilter] = useState('All Time');
  const [selectedYear, setSelectedYear] = useState(new Date().getFullYear().toString());

  const {
    data,
    isLoading,
    refetch,
    isRefetching,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
  } = useInfiniteQuery({
    queryKey: [
      'adminPosts',
      activeFilter,
      isMonthView ? dateFilter : undefined,
      isMonthView ? selectedYear : undefined,
    ],
    queryFn: async ({ pageParam = 1 }) => {
      let url = `/admin/posts?page=${pageParam}&limit=10`;
      if (activeFilter !== 'All') url += `&type=${activeFilter}`;
      if (isMonthView && dateFilter !== 'All Time') {
        url += `&month=${dateFilter}&year=${selectedYear}`;
      }

      const res = await api.get(url);
      return res.data;
    },
    getNextPageParam: (lastPage, allPages) =>
      lastPage.hasMore ? allPages.length + 1 : undefined,
    initialPageParam: 1,
  });

  const posts = data?.pages?.flatMap((page) => page?.data?.posts || []) || [];

  // Create / Update Mutation
  const savePostMutation = useMutation({
    mutationFn: async ({ postId, formData }: { postId?: string; formData: FormData }) => {
      if (postId) {
        return api.patch(`/admin/posts/${postId}`, formData, {
          headers: { 'Content-Type': 'multipart/form-data' },
        });
      }
      return api.post('/admin/posts', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
    },
    onSuccess: () => {
      Alert.alert(
        'Success',
        editingPost ? 'Post updated successfully!' : 'Post created successfully!'
      );
      closeModal();
      queryClient.invalidateQueries({ queryKey: ['adminPosts'] });
      queryClient.invalidateQueries({ queryKey: ['residentPosts'] });
    },
    onError: () => {
      Alert.alert('Error', editingPost ? 'Failed to update post.' : 'Failed to create post.');
    },
  });

  // Delete Mutation
  const deletePostMutation = useMutation({
    mutationFn: async (postId: string) => {
      setDeletingId(postId);
      return api.delete(`/admin/posts/${postId}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['adminPosts'] });
      queryClient.invalidateQueries({ queryKey: ['residentPosts'] });
    },
    onError: () => {
      Alert.alert('Error', 'Failed to delete post.');
    },
    onSettled: () => {
      setDeletingId(null);
    },
  });

  const handleLoadMore = () => {
    if (hasNextPage && !isFetchingNextPage) fetchNextPage();
  };

  const pickImage = () => {
    launchImageLibrary({ mediaType: 'photo', quality: 0.8 }, (response) => {
      if (response.assets && response.assets.length > 0) {
        setPhoto(response.assets[0]);
        setRemoveMedia(false);
      }
    });
  };

  const openCreateModal = () => {
    setEditingPost(null);
    setType('General');
    setTitle('');
    setDesc('');
    setPhoto(null);
    setExistingMediaUrl(null);
    setRemoveMedia(false);
    setExpiryDays('7');
    setModalVisible(true);
  };

  const openEditModal = (post: any) => {
    setEditingPost(post);
    setType(post.type || 'General');
    setTitle(post.title || '');
    setDesc(post.description || '');
    setPhoto(null);
    setExistingMediaUrl(post.mediaUrl || null);
    setRemoveMedia(false);

    if (post.type === 'Alert' && post.expiryDate) {
      const diffMs = new Date(post.expiryDate).getTime() - Date.now();
      const remainingDays = Math.max(1, Math.ceil(diffMs / (1000 * 60 * 60 * 24)));
      setExpiryDays(String(remainingDays));
    } else {
      setExpiryDays('7');
    }

    setModalVisible(true);
  };

  const closeModal = () => {
    setModalVisible(false);
    setEditingPost(null);
    setTitle('');
    setDesc('');
    setPhoto(null);
    setExistingMediaUrl(null);
    setRemoveMedia(false);
    setExpiryDays('7');
    setFocusedField(null);
  };

  const handleSave = () => {
    if (!title.trim() || !desc.trim()) {
      return Alert.alert('Error', 'Title and Description are required.');
    }
    if (savePostMutation.isPending) return;

    const formData = new FormData();
    formData.append('title', title.trim());
    formData.append('description', desc.trim());
    formData.append('type', type);

    if (type === 'Alert') {
      const parsedDays = parseInt(expiryDays, 10);
      const days = isNaN(parsedDays) ? 7 : parsedDays;
      const expiry = new Date();
      expiry.setDate(expiry.getDate() + days);
      formData.append('expiryDate', expiry.toISOString());
    }

    if (photo) {
      formData.append('media', {
        uri: Platform.OS === 'ios' ? photo.uri.replace('file://', '') : photo.uri,
        name: 'post.jpg',
        type: 'image/jpeg',
      } as any);
    } else if (removeMedia) {
      formData.append('removeMedia', 'true');
    }

    savePostMutation.mutate({ postId: editingPost?._id, formData });
  };

  const handleDelete = (postId: string) => {
    Alert.alert(
      'Delete Post',
      'Are you sure you want to delete this announcement?',
      [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Delete', style: 'destructive', onPress: () => deletePostMutation.mutate(postId) },
      ]
    );
  };

  const getTypeStyle = (postType: string) => {
    if (postType === 'Alert') {
      return {
        color: theme.semantic.danger,
        bg: theme.semantic.dangerLight,
        icon: 'alert-decagram-outline',
      };
    }
    if (postType === 'Event') {
      return {
        color: theme.semantic.info,
        bg: theme.semantic.infoLight,
        icon: 'calendar-star',
      };
    }
    return {
      color: theme.primary,
      bg: theme.primaryLight,
      icon: 'bullhorn-outline',
    };
  };

  const renderItem = ({ item, index }: { item: any; index: number }) => {
    const typeMeta = getTypeStyle(item.type);
    const isDeletingThis = deletingId === item._id;

    return (
      <Animated.View entering={FadeInDown.delay(Math.min(index * 45, 300)).duration(300)}>
        <View style={styles.card}>
          {item.mediaUrl ? (
            <Image source={{ uri: item.mediaUrl }} style={styles.cardImage} resizeMode="cover" />
          ) : null}

          <View style={styles.cardContent}>
            <View style={styles.cardHeaderRow}>
              <Text style={styles.title} numberOfLines={2}>
                {item.title}
              </Text>

              {/* Edit & Delete Buttons */}
              <View style={styles.actionsRow}>
                <TouchableOpacity
                  onPress={() => openEditModal(item)}
                  style={styles.iconActionBtn}
                  disabled={isDeletingThis}
                  activeOpacity={0.75}
                >
                  <MaterialCommunityIcons name="pencil-outline" size={18} color={theme.primary} />
                </TouchableOpacity>

                <TouchableOpacity
                  onPress={() => handleDelete(item._id)}
                  style={[styles.iconActionBtn, styles.deleteActionBtn]}
                  disabled={isDeletingThis}
                  activeOpacity={0.75}
                >
                  {isDeletingThis ? (
                    <ActivityIndicator size="small" color={theme.semantic.danger} />
                  ) : (
                    <MaterialCommunityIcons
                      name="trash-can-outline"
                      size={18}
                      color={theme.semantic.danger}
                    />
                  )}
                </TouchableOpacity>
              </View>
            </View>

            <Text style={styles.description} numberOfLines={3}>
              {item.description}
            </Text>

            <View style={styles.cardFooter}>
              <View style={[styles.typeBadge, { backgroundColor: typeMeta.bg }]}>
                <MaterialCommunityIcons
                  name={typeMeta.icon}
                  size={12}
                  color={typeMeta.color}
                  style={{ marginRight: 4 }}
                />
                <Text style={[styles.typeText, { color: typeMeta.color }]}>{item.type}</Text>
              </View>

              <View style={styles.dateRow}>
                <MaterialCommunityIcons name="calendar-outline" size={13} color={theme.iconMuted} />
                <Text style={styles.dateText}>
                  {new Date(item.createdAt).toLocaleDateString([], {
                    month: 'short',
                    day: 'numeric',
                    year: 'numeric',
                  })}
                </Text>
              </View>
            </View>
          </View>
        </View>
      </Animated.View>
    );
  };

  const previewUri = photo ? photo.uri : !removeMedia ? existingMediaUrl : null;

  return (
    <View style={styles.container}>
      <StatusBar
        barStyle={isDarkMode ? 'light-content' : 'dark-content'}
        backgroundColor={theme.surface}
      />

      <CollapsibleHeader
        title="Notice Board"
        subtitle="Manage society announcements"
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
                      setDateFilter('All Time');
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
                ['All Time', 'By Month'].map((range) => {
                  const isActive = range === 'All Time' && !isMonthView;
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
                          setIsMonthView(false);
                          setDateFilter('All Time');
                        }
                      }}
                    >
                      <Text
                        style={[
                          styles.timeChipText,
                          isActive && { color: theme.primary },
                        ]}
                      >
                        {range}
                      </Text>
                    </TouchableOpacity>
                  );
                })
              )}
            </ScrollView>

            {/* Row 2: Type Filter */}
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.filterScroll}
            >
              {POST_TYPES.map((filter) => {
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
          onEndReached={handleLoadMore}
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
              <Text style={styles.emptyTitle}>No announcements found</Text>
              <Text style={styles.emptySub}>
                Tap the "+" button below to publish a notice, event, or alert for residents.
              </Text>
            </View>
          }
        />
      )}

      <TouchableOpacity style={styles.fab} onPress={openCreateModal} activeOpacity={0.85}>
        <MaterialCommunityIcons name="plus" size={28} color="#FFFFFF" />
      </TouchableOpacity>

      {/* Create / Edit Modal */}
      <Modal
        visible={modalVisible}
        transparent
        animationType="slide"
        onRequestClose={closeModal}
      >
        <KeyboardAvoidingView
          behavior={Platform.OS === 'ios' ? 'padding' : undefined}
          style={styles.modalOverlay}
        >
          <View
            style={[
              styles.modalContent,
              { paddingBottom: Math.max(insets.bottom + 12, 24) },
            ]}
          >
            <View style={styles.modalHandle} />

            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>
                {editingPost ? 'Edit Announcement' : 'Create Announcement'}
              </Text>
              <TouchableOpacity onPress={closeModal} style={styles.closeModalBtn}>
                <MaterialCommunityIcons name="close" size={20} color={theme.textMain} />
              </TouchableOpacity>
            </View>

            <ScrollView showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled">
              <Text style={styles.fieldLabel}>Post Category</Text>
              <View style={styles.chipContainer}>
                {['General', 'Event', 'Alert'].map((t) => {
                  const isSelected = type === t;
                  return (
                    <TouchableOpacity
                      key={t}
                      style={[
                        styles.chip,
                        isSelected && {
                          backgroundColor: theme.primary,
                          borderColor: theme.primary,
                        },
                      ]}
                      onPress={() => setType(t)}
                    >
                      <Text style={[styles.chipText, isSelected && { color: '#FFFFFF' }]}>
                        {t}
                      </Text>
                    </TouchableOpacity>
                  );
                })}
              </View>

              <Text style={styles.fieldLabel}>Title</Text>
              <TextInput
                style={[
                  styles.input,
                  focusedField === 'title' && { borderColor: theme.primary, borderWidth: 1.5 },
                ]}
                placeholder="Enter announcement title"
                placeholderTextColor={theme.textMuted}
                value={title}
                onChangeText={setTitle}
                onFocus={() => setFocusedField('title')}
                onBlur={() => setFocusedField(null)}
              />

              <Text style={styles.fieldLabel}>Description</Text>
              <TextInput
                style={[
                  styles.input,
                  { minHeight: 86 },
                  focusedField === 'desc' && { borderColor: theme.primary, borderWidth: 1.5 },
                ]}
                multiline
                textAlignVertical="top"
                placeholder="Write details for residents..."
                placeholderTextColor={theme.textMuted}
                value={desc}
                onChangeText={setDesc}
                onFocus={() => setFocusedField('desc')}
                onBlur={() => setFocusedField(null)}
              />

              {type === 'Alert' && (
                <View style={{ marginBottom: 14 }}>
                  <Text style={styles.fieldLabel}>Valid For (Days)</Text>
                  <TextInput
                    style={[
                      styles.input,
                      { marginBottom: 0 },
                      focusedField === 'expiry' && { borderColor: theme.primary, borderWidth: 1.5 },
                    ]}
                    placeholder="e.g. 7"
                    placeholderTextColor={theme.textMuted}
                    keyboardType="number-pad"
                    value={expiryDays}
                    onChangeText={setExpiryDays}
                    onFocus={() => setFocusedField('expiry')}
                    onBlur={() => setFocusedField(null)}
                  />
                </View>
              )}

              <Text style={styles.fieldLabel}>Attachment (Optional)</Text>
              <View style={{ position: 'relative', marginBottom: 18 }}>
                <TouchableOpacity
                  style={[styles.mediaBtn, previewUri && styles.mediaBtnFilled]}
                  onPress={pickImage}
                  activeOpacity={0.8}
                >
                  {previewUri ? (
                    <Image source={{ uri: previewUri }} style={styles.preview} />
                  ) : (
                    <View style={{ alignItems: 'center' }}>
                      <MaterialCommunityIcons
                        name="image-plus-outline"
                        size={26}
                        color={theme.primary}
                      />
                      <Text style={styles.mediaBtnText}>Attach Flyer / Image</Text>
                    </View>
                  )}
                </TouchableOpacity>

                {previewUri && (
                  <TouchableOpacity
                    style={styles.removeImageBtn}
                    onPress={() => {
                      setPhoto(null);
                      setRemoveMedia(true);
                    }}
                  >
                    <MaterialCommunityIcons
                      name="close-circle"
                      size={24}
                      color={theme.semantic.danger}
                    />
                  </TouchableOpacity>
                )}
              </View>

              <TouchableOpacity
                style={[styles.submitBtn, savePostMutation.isPending && { opacity: 0.7 }]}
                onPress={handleSave}
                disabled={savePostMutation.isPending}
                activeOpacity={0.85}
              >
                {savePostMutation.isPending ? (
                  <ActivityIndicator color="#FFFFFF" />
                ) : (
                  <Text style={styles.submitBtnText}>
                    {editingPost ? 'UPDATE POST' : 'PUBLISH POST'}
                  </Text>
                )}
              </TouchableOpacity>
            </ScrollView>
          </View>
        </KeyboardAvoidingView>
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
      flexDirection: 'row',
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

    listContainer: { paddingHorizontal: 18, paddingBottom: 100 },

    card: {
      ...cardElevation,
      borderRadius: 16,
      marginBottom: 14,
      overflow: 'hidden',
    },
    cardImage: { width: '100%', height: 175 },
    cardContent: { padding: 15 },
    cardHeaderRow: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'flex-start',
      marginBottom: 6,
    },
    title: {
      flex: 1,
      fontSize: 16.5,
      fontWeight: '800',
      color: theme.textMain,
      lineHeight: 22,
    },
    actionsRow: {
      flexDirection: 'row',
      alignItems: 'center',
      marginLeft: 10,
      gap: 6,
    },
    iconActionBtn: {
      width: 32,
      height: 32,
      borderRadius: 9,
      backgroundColor: theme.primaryLight,
      alignItems: 'center',
      justifyContent: 'center',
    },
    deleteActionBtn: {
      backgroundColor: theme.semantic.dangerLight,
    },
    description: {
      fontSize: 13.5,
      color: theme.textMuted,
      lineHeight: 20,
      marginBottom: 12,
    },
    cardFooter: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      paddingTop: 10,
      borderTopWidth: 1,
      borderTopColor: theme.border,
    },
    typeBadge: {
      flexDirection: 'row',
      alignItems: 'center',
      paddingHorizontal: 9,
      paddingVertical: 4,
      borderRadius: 7,
    },
    typeText: {
      fontSize: 11,
      fontWeight: '800',
      textTransform: 'uppercase',
    },
    dateRow: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 4,
    },
    dateText: {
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

    fab: {
      position: 'absolute',
      bottom: 24,
      right: 20,
      backgroundColor: theme.primary,
      width: 58,
      height: 58,
      borderRadius: 29,
      justifyContent: 'center',
      alignItems: 'center',
      elevation: 7,
      shadowColor: theme.primary,
      shadowOffset: { width: 0, height: 6 },
      shadowOpacity: 0.35,
      shadowRadius: 10,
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
      marginBottom: 16,
    },
    modalTitle: { fontSize: 18.5, fontWeight: '800', color: theme.textMain },
    closeModalBtn: {
      width: 32,
      height: 32,
      borderRadius: 16,
      backgroundColor: theme.background,
      alignItems: 'center',
      justifyContent: 'center',
    },

    fieldLabel: {
      fontSize: 11.5,
      fontWeight: '700',
      color: theme.textMuted,
      textTransform: 'uppercase',
      letterSpacing: 0.6,
      marginBottom: 6,
      marginLeft: 2,
    },
    chipContainer: { flexDirection: 'row', marginBottom: 14 },
    chip: {
      backgroundColor: theme.background,
      borderWidth: 1,
      borderColor: theme.border,
      paddingVertical: 7,
      paddingHorizontal: 15,
      borderRadius: 20,
      marginRight: 8,
    },
    chipText: { fontSize: 13, fontWeight: '700', color: theme.textMuted },

    input: {
      backgroundColor: theme.background,
      borderRadius: 12,
      borderWidth: 1,
      borderColor: theme.border,
      paddingHorizontal: 14,
      paddingVertical: 12,
      fontSize: 15,
      color: theme.textMain,
      marginBottom: 14,
    },
    mediaBtn: {
      backgroundColor: theme.background,
      borderRadius: 14,
      borderWidth: 1.5,
      borderColor: theme.border,
      height: 115,
      justifyContent: 'center',
      alignItems: 'center',
      overflow: 'hidden',
      borderStyle: 'dashed',
    },
    mediaBtnFilled: {
      borderStyle: 'solid',
      borderWidth: 1,
      borderColor: theme.cardBorder,
    },
    preview: { width: '100%', height: '100%' },
    removeImageBtn: {
      position: 'absolute',
      top: 8,
      right: 8,
      backgroundColor: theme.surface,
      borderRadius: 12,
    },
    mediaBtnText: {
      color: theme.primary,
      fontWeight: '700',
      fontSize: 13,
      marginTop: 6,
    },
    submitBtn: {
      backgroundColor: theme.primary,
      paddingVertical: 16,
      borderRadius: 14,
      alignItems: 'center',
      shadowColor: theme.primary,
      shadowOffset: { width: 0, height: 4 },
      shadowOpacity: 0.28,
      shadowRadius: 8,
      elevation: 4,
    },
    submitBtnText: {
      color: '#FFFFFF',
      fontWeight: '800',
      fontSize: 15,
      letterSpacing: 0.6,
    },
  });
};

export default AdminPostsListScreen;