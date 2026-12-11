import React, { useContext, useState } from 'react';
import { View, Text, SafeAreaView, FlatList, TouchableOpacity, StyleSheet, Platform, ActivityIndicator, RefreshControl, Image, Modal, TextInput, Alert, ScrollView } from 'react-native';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import { launchImageLibrary } from 'react-native-image-picker';
import { ThemeContext } from '../../context/ThemeContext';
import { useInfiniteQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import api from '../../services/api';

const AdminPostsListScreen = ({ navigation }: any) => {
  const { theme } = useContext(ThemeContext);
  const styles = getStyles(theme);
  const queryClient = useQueryClient();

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

  // Filter States
  const [activeFilter, setActiveFilter] = useState('All'); 
  const [isMonthView, setIsMonthView] = useState(false);
  const [dateFilter, setDateFilter] = useState('All Time');
  const [selectedYear, setSelectedYear] = useState(new Date().getFullYear().toString());

  const { data, isLoading, refetch, isRefetching, fetchNextPage, hasNextPage, isFetchingNextPage } = useInfiniteQuery({
    queryKey: ['adminPosts', activeFilter, isMonthView ? dateFilter : undefined, isMonthView ? selectedYear : undefined],
    queryFn: async ({ pageParam = 1 }) => {
      let url = `/admin/posts?page=${pageParam}&limit=10`;
      if (activeFilter !== 'All') url += `&type=${activeFilter}`;
      if (isMonthView && dateFilter !== 'All Time') url += `&month=${dateFilter}&year=${selectedYear}`;

      const res = await api.get(url);
      return res.data;
    },
    getNextPageParam: (lastPage, allPages) => lastPage.hasMore ? allPages.length + 1 : undefined,
    initialPageParam: 1,
  });

  const posts = data?.pages?.flatMap(page => page?.data?.posts || []) || [];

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
      Alert.alert('Success', editingPost ? 'Post updated successfully!' : 'Post created successfully!');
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
    launchImageLibrary({ mediaType: 'photo' }, (response) => {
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

  const renderItem = ({ item }: any) => {
    const typeColor = item.type === 'Alert' ? '#EF4444' : item.type === 'Event' ? '#8B5CF6' : theme.primary;
    const isDeletingThis = deletingId === item._id;

    return (
      <View style={styles.card}>
        {item.mediaUrl && <Image source={{ uri: item.mediaUrl }} style={styles.cardImage} />}
        <View style={styles.cardContent}>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 6 }}>
            <Text style={styles.title} numberOfLines={2}>{item.title}</Text>

            {/* Edit & Delete Buttons */}
            <View style={{ flexDirection: 'row', alignItems: 'center', marginLeft: 8 }}>
              <TouchableOpacity
                onPress={() => openEditModal(item)}
                style={styles.iconActionBtn}
                disabled={isDeletingThis}
              >
                <MaterialCommunityIcons name="pencil-outline" size={20} color={theme.primary} />
              </TouchableOpacity>

              <TouchableOpacity
                onPress={() => handleDelete(item._id)}
                style={[styles.iconActionBtn, { marginLeft: 6 }]}
                disabled={isDeletingThis}
              >
                {isDeletingThis ? (
                  <ActivityIndicator size="small" color="#EF4444" />
                ) : (
                  <MaterialCommunityIcons name="trash-can-outline" size={20} color="#EF4444" />
                )}
              </TouchableOpacity>
            </View>
          </View>

          <Text style={styles.description} numberOfLines={3}>{item.description}</Text>
          
          <View style={styles.cardFooter}>
            <View style={[styles.typeBadge, { backgroundColor: typeColor + '20' }]}>
              <Text style={[styles.typeText, { color: typeColor }]}>{item.type}</Text>
            </View>
            <Text style={styles.dateText}>
              {new Date(item.createdAt).toLocaleDateString([], { month: 'short', day: 'numeric', year: 'numeric' })}
            </Text>
          </View>
        </View>
      </View>
    );
  };

  const monthFilters = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
  const previewUri = photo ? photo.uri : (!removeMedia ? existingMediaUrl : null);

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <MaterialCommunityIcons name="arrow-left" size={28} color={theme.textMain} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Notice Board</Text>
      </View>

      <View style={{ paddingHorizontal: 20, paddingTop: 15, paddingBottom: 5, backgroundColor: theme.surface }}>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ alignItems: 'center' }}>
          {isMonthView ? (
            <>
              <TouchableOpacity style={styles.backIconBtn} onPress={() => { setIsMonthView(false); setDateFilter('All Time'); }}>
                <MaterialCommunityIcons name="arrow-left" size={18} color={theme.textMain} />
              </TouchableOpacity>
              <TouchableOpacity onPress={() => setSelectedYear(String(Number(selectedYear) - 1))} style={{ marginRight: 10 }}>
                <MaterialCommunityIcons name="chevron-left" size={20} color={theme.textMain} />
              </TouchableOpacity>
              <Text style={{ fontSize: 14, fontWeight: '800', color: theme.primary, marginRight: 10 }}>{selectedYear}</Text>
              <TouchableOpacity onPress={() => setSelectedYear(String(Number(selectedYear) + 1))} style={{ marginRight: 10 }}>
                <MaterialCommunityIcons name="chevron-right" size={20} color={theme.textMain} />
              </TouchableOpacity>
              {monthFilters.map((month) => (
                <TouchableOpacity 
                  key={month}
                  style={[styles.timeChip, dateFilter === month && { backgroundColor: theme.primary + '20', borderColor: theme.primary }]}
                  onPress={() => setDateFilter(month)}
                >
                  <Text style={[styles.timeChipText, dateFilter === month && { color: theme.primary }]}>{month}</Text>
                </TouchableOpacity>
              ))}
            </>
          ) : (
            <>
              {['All Time', 'By Month'].map((range) => (
                <TouchableOpacity 
                  key={range}
                  style={[styles.timeChip, (range === 'All Time' && !isMonthView) && { backgroundColor: theme.primary + '20', borderColor: theme.primary }]}
                  onPress={() => { 
                    if (range === 'By Month') {
                      setIsMonthView(true);
                      setDateFilter(monthFilters[new Date().getMonth()]);
                    } else {
                      setIsMonthView(false);
                      setDateFilter('All Time');
                    }
                  }}
                >
                  <Text style={[styles.timeChipText, (range === 'All Time' && !isMonthView) && { color: theme.primary }]}>
                    {range}
                  </Text>
                </TouchableOpacity>
              ))}
            </>
          )}
        </ScrollView>
      </View>

      <View style={styles.filterWrapper}>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.filterScroll}>
          {['All', 'General', 'Event', 'Alert'].map((filter) => (
            <TouchableOpacity 
              key={filter}
              style={[styles.filterChip, activeFilter === filter && { backgroundColor: theme.primary, borderColor: theme.primary }]}
              onPress={() => setActiveFilter(filter)}
            >
              <Text style={[styles.filterChipText, activeFilter === filter && { color: '#FFF' }]}>{filter}</Text>
            </TouchableOpacity>
          ))}
        </ScrollView>
      </View>

      {isLoading && !isRefetching ? (
        <ActivityIndicator size="large" color={theme.primary} style={{ marginTop: 40 }} />
      ) : (
        <FlatList
          data={posts}
          keyExtractor={(item) => item._id}
          renderItem={renderItem}
          contentContainerStyle={{ padding: 20, paddingBottom: 100 }}
          refreshControl={<RefreshControl refreshing={isRefetching} onRefresh={refetch} tintColor={theme.primary} />}
          onEndReached={handleLoadMore}
          onEndReachedThreshold={0.5}
          ListFooterComponent={isFetchingNextPage ? <ActivityIndicator color={theme.primary} style={{ marginVertical: 20 }} /> : null}
          ListEmptyComponent={
            <View style={{ alignItems: 'center', marginTop: 50 }}>
              <MaterialCommunityIcons name="clipboard-text-outline" size={50} color={theme.border} />
              <Text style={{ color: theme.textMuted, marginTop: 10 }}>No announcements found.</Text>
            </View>
          }
        />
      )}

      <TouchableOpacity style={styles.fab} onPress={openCreateModal} activeOpacity={0.8}>
        <MaterialCommunityIcons name="plus" size={30} color="#FFF" />
      </TouchableOpacity>

      <Modal visible={modalVisible} transparent={true} animationType="slide" onRequestClose={closeModal}>
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>
                {editingPost ? 'Edit Announcement' : 'Create Announcement'}
              </Text>
              <TouchableOpacity onPress={closeModal}>
                <MaterialCommunityIcons name="close" size={24} color={theme.textMain} />
              </TouchableOpacity>
            </View>
            
            <View style={styles.chipContainer}>
              {['General', 'Event', 'Alert'].map((t) => (
                <TouchableOpacity key={t} style={[styles.chip, type === t && { backgroundColor: theme.primary, borderColor: theme.primary }]} onPress={() => setType(t)}>
                  <Text style={[styles.chipText, type === t && { color: '#FFF' }]}>{t}</Text>
                </TouchableOpacity>
              ))}
            </View>

            <TextInput style={styles.input} placeholder="Title" placeholderTextColor={theme.textMuted} value={title} onChangeText={setTitle} />
            <TextInput style={[styles.input, { minHeight: 80 }]} multiline textAlignVertical="top" placeholder="Description" placeholderTextColor={theme.textMuted} value={desc} onChangeText={setDesc} />
            
            {type === 'Alert' && (
              <View style={{ marginBottom: 16 }}>
                <Text style={{ fontSize: 12, color: theme.textMuted, marginBottom: 4, marginLeft: 4, fontWeight: '600' }}>Valid for (Days)</Text>
                <TextInput 
                  style={[styles.input, { marginBottom: 0 }]} 
                  placeholder="e.g. 7" 
                  placeholderTextColor={theme.textMuted} 
                  keyboardType="number-pad" 
                  value={expiryDays} 
                  onChangeText={setExpiryDays} 
                />
              </View>
            )}

            <View style={{ position: 'relative', marginBottom: 16 }}>
              <TouchableOpacity style={[styles.mediaBtn, { marginBottom: 0 }]} onPress={pickImage}>
                {previewUri ? (
                  <Image source={{ uri: previewUri }} style={styles.preview} />
                ) : (
                  <Text style={styles.mediaBtnText}>Attach Flyer/Image (Optional)</Text>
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
                  <MaterialCommunityIcons name="close-circle" size={24} color="#EF4444" />
                </TouchableOpacity>
              )}
            </View>

            <TouchableOpacity 
              style={[styles.submitBtn, savePostMutation.isPending && { opacity: 0.7 }]} 
              onPress={handleSave}
              disabled={savePostMutation.isPending}
            >
              {savePostMutation.isPending ? (
                <ActivityIndicator color="#FFF" />
              ) : (
                <Text style={styles.submitBtnText}>
                  {editingPost ? 'UPDATE POST' : 'PUBLISH POST'}
                </Text>
              )}
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
};

const getStyles = (theme: any) => StyleSheet.create({
  container: { flex: 1, backgroundColor: theme.background },
  header: { padding: 24, paddingTop: Platform.OS === 'ios' ? 20 : 40, flexDirection: 'row', alignItems: 'center', backgroundColor: theme.surface, borderBottomWidth: 1, borderBottomColor: theme.border },
  headerTitle: { fontSize: 22, fontWeight: '800', color: theme.textMain, marginLeft: 16 },
  timeChip: { paddingVertical: 6, paddingHorizontal: 12, borderRadius: 8, marginRight: 10, backgroundColor: 'transparent', borderWidth: 1, borderColor: theme.border },
  timeChipText: { fontSize: 12, fontWeight: '700', color: theme.textMuted },
  backIconBtn: { width: 32, height: 32, borderRadius: 16, backgroundColor: theme.surface, justifyContent: 'center', alignItems: 'center', marginRight: 10, borderWidth: 1, borderColor: theme.border },
  filterWrapper: { backgroundColor: theme.surface, borderBottomWidth: 1, borderBottomColor: theme.border },
  filterScroll: { flexDirection: 'row', paddingHorizontal: 20, paddingVertical: 12 },
  filterChip: { backgroundColor: theme.background, borderWidth: 1, borderColor: theme.border, paddingVertical: 8, paddingHorizontal: 16, borderRadius: 20, marginRight: 10 },
  filterChipText: { fontSize: 13, fontWeight: '700', color: theme.textMuted },
  card: { backgroundColor: theme.surface, borderRadius: 16, marginBottom: 16, overflow: 'hidden', elevation: 2, borderWidth: 1, borderColor: theme.border },
  cardImage: { width: '100%', height: 180 },
  cardContent: { padding: 16 },
  title: { flex: 1, fontSize: 18, fontWeight: 'bold', color: theme.textMain },
  iconActionBtn: { padding: 6, borderRadius: 8, backgroundColor: theme.background, borderWidth: 1, borderColor: theme.border },
  description: { fontSize: 14, color: theme.textMuted, lineHeight: 22, marginBottom: 12 },
  cardFooter: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: 4 },
  dateText: { fontSize: 12, color: theme.textMuted, fontWeight: '500' },
  typeBadge: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: 6 },
  typeText: { fontSize: 11, fontWeight: 'bold', textTransform: 'uppercase' },
  fab: { position: 'absolute', bottom: 30, right: 24, backgroundColor: theme.primary, width: 60, height: 60, borderRadius: 30, justifyContent: 'center', alignItems: 'center', elevation: 8, shadowColor: theme.primary, shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.3, shadowRadius: 5 },
  modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'flex-end' },
  modalContent: { backgroundColor: theme.surface, borderTopLeftRadius: 24, borderTopRightRadius: 24, padding: 24, maxHeight: '90%' },
  modalHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 },
  modalTitle: { fontSize: 18, fontWeight: 'bold', color: theme.textMain },
  chipContainer: { flexDirection: 'row', marginBottom: 16 },
  chip: { backgroundColor: theme.surface, borderWidth: 1, borderColor: theme.border, paddingVertical: 8, paddingHorizontal: 16, borderRadius: 20, marginRight: 10 },
  chipText: { fontSize: 14, fontWeight: '600', color: theme.textMuted },
  input: { backgroundColor: theme.background, borderRadius: 12, borderWidth: 1, borderColor: theme.border, paddingHorizontal: 16, paddingVertical: 12, fontSize: 16, color: theme.textMain, marginBottom: 16 },
  mediaBtn: { backgroundColor: theme.background, borderRadius: 12, borderWidth: 1, borderColor: theme.border, height: 120, justifyContent: 'center', alignItems: 'center', marginBottom: 16, overflow: 'hidden', borderStyle: 'dashed' },
  preview: { width: '100%', height: '100%' },
  removeImageBtn: { position: 'absolute', top: 8, right: 8, backgroundColor: '#FFF', borderRadius: 12 },
  mediaBtnText: { color: theme.primary, fontWeight: 'bold' },
  submitBtn: { backgroundColor: theme.primary, padding: 18, borderRadius: 12, alignItems: 'center' },
  submitBtnText: { color: '#FFF', fontWeight: 'bold', fontSize: 16 }
});

export default AdminPostsListScreen;