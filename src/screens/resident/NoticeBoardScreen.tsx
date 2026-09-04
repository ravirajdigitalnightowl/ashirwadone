// import React, { useContext, useState, useMemo } from 'react';
// import { 
//   View, Text, SafeAreaView, FlatList, TouchableOpacity, StyleSheet, 
//   Platform, ActivityIndicator, RefreshControl, Image, Modal, ScrollView 
// } from 'react-native';
// import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
// import Animated, { FadeInDown } from 'react-native-reanimated';
// import { ThemeContext } from '../../context/ThemeContext';

// // 🔥 Custom Hook use kar rahe hain taaki filters pass kiye ja sakein
// import { useAllPosts } from '../../hooks/useResident';

// const NoticeBoardScreen = ({ navigation }: any) => {
//   const { theme } = useContext(ThemeContext);
//   const styles = useMemo(() => getStyles(theme), [theme]);
  
//   // ==========================================
//   // FILTERS STATE
//   // ==========================================
//   const [activeType, setActiveType] = useState('All');
//   const [isMonthView, setIsMonthView] = useState(false);
//   const [selectedMonth, setSelectedMonth] = useState<string | undefined>(undefined);
//   const [selectedYear, setSelectedYear] = useState(new Date().getFullYear().toString());

//   // Modal State
//   const [selectedPost, setSelectedPost] = useState<any>(null);
//   const [modalVisible, setModalVisible] = useState(false);

//   // ==========================================
//   // FETCH DATA
//   // ==========================================
//   const { 
//     data, isLoading, refetch, isRefetching, 
//     fetchNextPage, hasNextPage, isFetchingNextPage 
//   } = useAllPosts(activeType, selectedMonth, selectedYear);

//   const posts = data?.pages?.flatMap(page => page?.data?.posts || []) || [];

//   // ==========================================
//   // HELPERS
//   // ==========================================
//   const getTypeColor = (type: string) => {
//     if (type === 'Alert') return '#EF4444';
//     if (type === 'Event') return '#8B5CF6';
//     return theme.primary;
//   };

//   const getTypeIcon = (type: string) => {
//     if (type === 'Alert') return 'alert-decagram';
//     if (type === 'Event') return 'party-popper';
//     return 'bullhorn';
//   };

//   const openPost = (post: any) => { 
//     setSelectedPost(post); 
//     setModalVisible(true); 
//   };

//   const monthFilters = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];

//   // ==========================================
//   // RENDER CARD
//   // ==========================================
//   const renderItem = ({ item, index }: any) => (
//     <Animated.View entering={FadeInDown.delay(index * 100).duration(400)}>
//       <TouchableOpacity style={styles.card} activeOpacity={0.8} onPress={() => openPost(item)}>
//         {item.mediaUrl ? (
//           <Image source={{ uri: item.mediaUrl }} style={styles.cardImage} resizeMode="cover" />
//         ) : null}
        
//         <View style={styles.cardContent}>
//           <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 8 }}>
//             <View style={[styles.badge, { backgroundColor: getTypeColor(item.type) + '15', borderColor: getTypeColor(item.type) + '40' }]}>
//               <MaterialCommunityIcons name={getTypeIcon(item.type)} size={12} color={getTypeColor(item.type)} style={{ marginRight: 4 }} />
//               <Text style={[styles.badgeText, { color: getTypeColor(item.type) }]}>{item.type}</Text>
//             </View>
            
//             <View style={styles.dateContainer}>
//               <MaterialCommunityIcons name="calendar-clock" size={14} color={theme.textMuted} />
//               <Text style={styles.date}>{new Date(item.createdAt).toLocaleDateString([], { day: 'numeric', month: 'short' })}</Text>
//             </View>
//           </View>

//           <Text style={styles.title} numberOfLines={2}>{item.title}</Text>
//           <Text style={styles.description} numberOfLines={2}>{item.description}</Text>
//         </View>
//       </TouchableOpacity>
//     </Animated.View>
//   );

//   return (
//     <SafeAreaView style={styles.container}>
//       {/* HEADER */}
//       <View style={styles.header}>
//         <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
//           <MaterialCommunityIcons name="arrow-left" size={26} color={theme.textMain} />
//         </TouchableOpacity>
//         <View>
//           <Text style={styles.headerTitle}>Notice Board</Text>
//           <Text style={styles.headerSub}>Community Updates & Alerts</Text>
//         </View>
//       </View>

//       {/* ========================================== */}
//       {/* FILTER SECTION */}
//       {/* ========================================== */}
//       <View style={styles.filterWrapper}>
//         {/* Category Filters */}
//         <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.filterScroll}>
//           {['All', 'Event', 'Alert', 'General'].map((type) => (
//             <TouchableOpacity 
//               key={type}
//               style={[styles.typeChip, activeType === type && { backgroundColor: theme.primary, borderColor: theme.primary }]}
//               onPress={() => setActiveType(type)}
//             >
//               <Text style={[styles.typeChipText, activeType === type && { color: '#FFF' }]}>{type}</Text>
//             </TouchableOpacity>
//           ))}
//         </ScrollView>

//         {/* Date Filters */}
//         <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={[styles.filterScroll, { paddingTop: 0, paddingBottom: 12 }]}>
//           {isMonthView ? (
//             <>
//               <TouchableOpacity style={styles.backIconBtn} onPress={() => { setIsMonthView(false); setSelectedMonth(undefined); }}>
//                 <MaterialCommunityIcons name="close" size={16} color={theme.textMain} />
//               </TouchableOpacity>
              
//               <TouchableOpacity onPress={() => setSelectedYear(String(Number(selectedYear) - 1))} style={{ marginRight: 10, justifyContent: 'center' }}>
//                 <MaterialCommunityIcons name="chevron-left" size={22} color={theme.textMain} />
//               </TouchableOpacity>
//               <Text style={{ fontSize: 15, fontWeight: '800', color: theme.primary, marginRight: 10, alignSelf: 'center' }}>{selectedYear}</Text>
//               <TouchableOpacity onPress={() => setSelectedYear(String(Number(selectedYear) + 1))} style={{ marginRight: 16, justifyContent: 'center' }}>
//                 <MaterialCommunityIcons name="chevron-right" size={22} color={theme.textMain} />
//               </TouchableOpacity>

//               {monthFilters.map((month) => (
//                 <TouchableOpacity 
//                   key={month}
//                   style={[styles.dateChip, selectedMonth === month && { backgroundColor: theme.primary + '15', borderColor: theme.primary }]}
//                   onPress={() => setSelectedMonth(month)}
//                 >
//                   <Text style={[styles.dateChipText, selectedMonth === month && { color: theme.primary }]}>{month}</Text>
//                 </TouchableOpacity>
//               ))}
//             </>
//           ) : (
//             <>
//               <TouchableOpacity 
//                 style={[styles.dateChip, !selectedMonth && { backgroundColor: theme.primary + '15', borderColor: theme.primary }]}
//                 onPress={() => setSelectedMonth(undefined)}
//               >
//                 <Text style={[styles.dateChipText, !selectedMonth && { color: theme.primary }]}>All Time</Text>
//               </TouchableOpacity>
//               <TouchableOpacity 
//                 style={[styles.dateChip, selectedMonth === monthFilters[new Date().getMonth()] && { backgroundColor: theme.primary + '15', borderColor: theme.primary }]}
//                 onPress={() => setSelectedMonth(monthFilters[new Date().getMonth()])}
//               >
//                 <Text style={[styles.dateChipText, selectedMonth === monthFilters[new Date().getMonth()] && { color: theme.primary }]}>This Month</Text>
//               </TouchableOpacity>
//               <TouchableOpacity 
//                 style={styles.dateChip}
//                 onPress={() => setIsMonthView(true)}
//               >
//                 <MaterialCommunityIcons name="calendar-search" size={14} color={theme.textMuted} style={{ marginRight: 6 }} />
//                 <Text style={styles.dateChipText}>Select Month</Text>
//               </TouchableOpacity>
//             </>
//           )}
//         </ScrollView>
//       </View>

//       {/* ========================================== */}
//       {/* POSTS LIST */}
//       {/* ========================================== */}
//       {isLoading && !isRefetching ? (
//         <ActivityIndicator size="large" color={theme.primary} style={{ marginTop: 40 }} />
//       ) : (
//         <FlatList
//           data={posts}
//           keyExtractor={(item) => item._id}
//           renderItem={renderItem}
//           contentContainerStyle={{ padding: 20, paddingBottom: 100 }}
//           showsVerticalScrollIndicator={false}
//           refreshControl={<RefreshControl refreshing={isRefetching} onRefresh={refetch} tintColor={theme.primary} />}
//           onEndReached={() => hasNextPage && !isFetchingNextPage && fetchNextPage()}
//           onEndReachedThreshold={0.5}
//           ListFooterComponent={isFetchingNextPage ? <ActivityIndicator color={theme.primary} style={{ marginVertical: 20 }} /> : null}
//           ListEmptyComponent={
//             <View style={styles.emptyState}>
//                <MaterialCommunityIcons name="post-outline" size={48} color={theme.border} />
//                <Text style={styles.emptyText}>No notices found for this filter.</Text>
//             </View>
//           }
//         />
//       )}

//       {/* ========================================== */}
//       {/* IMMERSIVE DETAIL MODAL */}
//       {/* ========================================== */}
//       <Modal visible={modalVisible} transparent={true} animationType="slide" onRequestClose={() => setModalVisible(false)}>
//         <View style={styles.modalOverlay}>
//           <View style={[styles.modalContent, { height: selectedPost?.mediaUrl ? '85%' : 'auto', maxHeight: '90%' }]}>
            
//             {/* Modal Close Button (Floating) */}
//             <TouchableOpacity onPress={() => setModalVisible(false)} style={styles.modalCloseBtn}>
//               <MaterialCommunityIcons name="close" size={24} color={theme.textMain} />
//             </TouchableOpacity>

//             {selectedPost && (
//               <ScrollView showsVerticalScrollIndicator={false} bounces={false}>
//                 {selectedPost.mediaUrl ? (
//                   <Image source={{ uri: selectedPost.mediaUrl }} style={styles.modalImageHero} resizeMode="cover" />
//                 ) : (
//                   <View style={{ height: 40 }} /> // Spacer if no image
//                 )}
                
//                 <View style={styles.modalBody}>
//                   <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 12 }}>
//                     <View style={[styles.badge, { backgroundColor: getTypeColor(selectedPost.type) + '15', borderColor: getTypeColor(selectedPost.type) + '50' }]}>
//                       <Text style={[styles.badgeText, { color: getTypeColor(selectedPost.type) }]}>{selectedPost.type}</Text>
//                     </View>
//                     <Text style={styles.modalDate}>
//                       {new Date(selectedPost.createdAt).toLocaleDateString([], { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
//                     </Text>
//                   </View>

//                   <Text style={styles.modalTitleText}>{selectedPost.title}</Text>
                  
//                   {/* Event Date Highlight */}
//                   {selectedPost.type === 'Event' && selectedPost.eventDate && (
//                     <View style={styles.eventDateBox}>
//                       <MaterialCommunityIcons name="calendar-star" size={24} color="#8B5CF6" />
//                       <View style={{ marginLeft: 12 }}>
//                         <Text style={{ fontSize: 12, color: '#8B5CF6', fontWeight: 'bold', textTransform: 'uppercase' }}>Event Date</Text>
//                         <Text style={{ fontSize: 16, color: theme.textMain, fontWeight: '700' }}>
//                           {new Date(selectedPost.eventDate).toLocaleDateString([], { weekday: 'short', month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })}
//                         </Text>
//                       </View>
//                     </View>
//                   )}

//                   <View style={styles.divider} />
                  
//                   <Text style={styles.modalDesc}>{selectedPost.description}</Text>
                  
//                   {selectedPost.createdBy && (
//                     <Text style={styles.authorText}>Posted by: {selectedPost.createdBy.name}</Text>
//                   )}
//                 </View>
//               </ScrollView>
//             )}
//           </View>
//         </View>
//       </Modal>
//     </SafeAreaView>
//   );
// };

// const getStyles = (theme: any) => StyleSheet.create({
//   container: { flex: 1, backgroundColor: theme.background },
  
//   // Header
//   header: { paddingHorizontal: 24, paddingTop: Platform.OS === 'ios' ? 20 : 40, paddingBottom: 16, flexDirection: 'row', alignItems: 'center', backgroundColor: theme.surface },
//   backBtn: { marginRight: 16, padding: 4 },
//   headerTitle: { fontSize: 24, fontWeight: '800', color: theme.textMain, lineHeight: 30, includeFontPadding: false },
//   headerSub: { fontSize: 13, color: theme.textMuted, fontWeight: '600' },

//   // Filters
//   filterWrapper: { backgroundColor: theme.surface, borderBottomWidth: 1, borderBottomColor: theme.border },
//   filterScroll: { paddingHorizontal: 20, paddingVertical: 12, alignItems: 'center' },
  
//   typeChip: { backgroundColor: theme.background, borderWidth: 1, borderColor: theme.border, paddingVertical: 8, paddingHorizontal: 16, borderRadius: 20, marginRight: 10 },
//   typeChipText: { fontSize: 13, fontWeight: '700', color: theme.textMuted },
  
//   dateChip: { flexDirection: 'row', alignItems: 'center', backgroundColor: 'transparent', borderWidth: 1, borderColor: theme.border, paddingVertical: 6, paddingHorizontal: 12, borderRadius: 8, marginRight: 10 },
//   dateChipText: { fontSize: 12, fontWeight: '700', color: theme.textMuted },
//   backIconBtn: { width: 28, height: 28, borderRadius: 14, backgroundColor: theme.background, justifyContent: 'center', alignItems: 'center', marginRight: 10, borderWidth: 1, borderColor: theme.border },

//   // Cards
//   card: { backgroundColor: theme.surface, borderRadius: 16, marginBottom: 16, overflow: 'hidden', elevation: 2, borderWidth: 1, borderColor: theme.border },
//   cardImage: { width: '100%', height: 160 },
//   cardContent: { padding: 16 },
  
//   badge: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 10, paddingVertical: 4, borderRadius: 8, borderWidth: 1 },
//   badgeText: { fontSize: 11, fontWeight: '800', textTransform: 'uppercase', letterSpacing: 0.5 },
  
//   dateContainer: { flexDirection: 'row', alignItems: 'center' },
//   date: { fontSize: 12, color: theme.textMuted, marginLeft: 4, fontWeight: '600' },
  
//   title: { fontSize: 18, fontWeight: '800', color: theme.textMain, marginBottom: 6, lineHeight: 24 },
//   description: { fontSize: 14, color: theme.textMuted, lineHeight: 20 },
  
//   emptyState: { alignItems: 'center', marginTop: 60 },
//   emptyText: { color: theme.textMuted, marginTop: 12, fontSize: 15, fontWeight: '500' },

//   // Immersive Modal
//   modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.6)', justifyContent: 'flex-end' },
//   modalContent: { backgroundColor: theme.surface, borderTopLeftRadius: 24, borderTopRightRadius: 24, overflow: 'hidden' },
//   modalCloseBtn: { position: 'absolute', top: 16, right: 16, zIndex: 10, backgroundColor: theme.surface, padding: 8, borderRadius: 20, elevation: 4, shadowColor: '#000', shadowOpacity: 0.2, shadowRadius: 4 },
  
//   modalImageHero: { width: '100%', height: 250, backgroundColor: theme.border },
//   modalBody: { padding: 24 },
//   modalDate: { fontSize: 13, color: theme.textMuted, fontWeight: '600', marginLeft: 12 },
//   modalTitleText: { fontSize: 26, fontWeight: '800', color: theme.textMain, marginBottom: 16, lineHeight: 34 },
  
//   eventDateBox: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#8B5CF615', padding: 16, borderRadius: 12, borderWidth: 1, borderColor: '#8B5CF640', marginBottom: 16 },
  
//   divider: { height: 1, backgroundColor: theme.border, marginBottom: 16 },
//   modalDesc: { fontSize: 16, color: theme.textMuted, lineHeight: 26, fontWeight: '400' },
//   authorText: { marginTop: 24, fontSize: 13, color: theme.textMuted, fontStyle: 'italic', fontWeight: '500' }
// });

// export default NoticeBoardScreen;










import React, { useContext, useState, useMemo } from 'react';
import { 
  View, Text, SafeAreaView, FlatList, TouchableOpacity, StyleSheet, 
  Platform, ActivityIndicator, RefreshControl, Image, ScrollView 
} from 'react-native';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { ThemeContext } from '../../context/ThemeContext';

// 🔥 Custom Hook use kar rahe hain taaki filters pass kiye ja sakein
import { useAllPosts } from '../../hooks/useResident';

const NoticeBoardScreen = ({ navigation }: any) => {
  const { theme } = useContext(ThemeContext);
  const styles = useMemo(() => getStyles(theme), [theme]);
  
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
    data, isLoading, refetch, isRefetching, 
    fetchNextPage, hasNextPage, isFetchingNextPage 
  } = useAllPosts(activeType, selectedMonth, selectedYear);

  const posts = data?.pages?.flatMap(page => page?.data?.posts || []) || [];

  // ==========================================
  // HELPERS
  // ==========================================
  const getTypeColor = (type: string) => {
    if (type === 'Alert') return '#EF4444';
    if (type === 'Event') return '#8B5CF6';
    return theme.primary;
  };

  const getTypeIcon = (type: string) => {
    if (type === 'Alert') return 'alert-decagram';
    if (type === 'Event') return 'party-popper';
    return 'bullhorn';
  };

  // 🔥 FIX: Modal ki jagah naye screen par navigate karenge
  const openPost = (post: any) => { 
    navigation.navigate('PostDetailScreen', { post }); 
  };

  const monthFilters = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];

  // ==========================================
  // RENDER CARD
  // ==========================================
  const renderItem = ({ item, index }: any) => (
    <Animated.View entering={FadeInDown.delay(index * 100).duration(400)}>
      <TouchableOpacity style={styles.card} activeOpacity={0.8} onPress={() => openPost(item)}>
        {item.mediaUrl ? (
          <Image source={{ uri: item.mediaUrl }} style={styles.cardImage} resizeMode="cover" />
        ) : null}
        
        <View style={styles.cardContent}>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 8 }}>
            <View style={[styles.badge, { backgroundColor: getTypeColor(item.type) + '15', borderColor: getTypeColor(item.type) + '40' }]}>
              <MaterialCommunityIcons name={getTypeIcon(item.type)} size={12} color={getTypeColor(item.type)} style={{ marginRight: 4 }} />
              <Text style={[styles.badgeText, { color: getTypeColor(item.type) }]}>{item.type}</Text>
            </View>
            
            <View style={styles.dateContainer}>
              <MaterialCommunityIcons name="calendar-clock" size={14} color={theme.textMuted} />
              <Text style={styles.date}>{new Date(item.createdAt).toLocaleDateString([], { day: 'numeric', month: 'short' })}</Text>
            </View>
          </View>

          <Text style={styles.title} numberOfLines={2}>{item.title}</Text>
          <Text style={styles.description} numberOfLines={2}>{item.description}</Text>
        </View>
      </TouchableOpacity>
    </Animated.View>
  );

  return (
    <SafeAreaView style={styles.container}>
      {/* HEADER */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
          <MaterialCommunityIcons name="arrow-left" size={26} color={theme.textMain} />
        </TouchableOpacity>
        <View>
          <Text style={styles.headerTitle}>Notice Board</Text>
          <Text style={styles.headerSub}>Community Updates & Alerts</Text>
        </View>
      </View>

      {/* ========================================== */}
      {/* FILTER SECTION */}
      {/* ========================================== */}
      <View style={styles.filterWrapper}>
        {/* Category Filters */}
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.filterScroll}>
          {['All', 'Event', 'Alert', 'General'].map((type) => (
            <TouchableOpacity 
              key={type}
              style={[styles.typeChip, activeType === type && { backgroundColor: theme.primary, borderColor: theme.primary }]}
              onPress={() => setActiveType(type)}
            >
              <Text style={[styles.typeChipText, activeType === type && { color: '#FFF' }]}>{type}</Text>
            </TouchableOpacity>
          ))}
        </ScrollView>

        {/* Date Filters */}
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={[styles.filterScroll, { paddingTop: 0, paddingBottom: 12 }]}>
          {isMonthView ? (
            <>
              <TouchableOpacity style={styles.backIconBtn} onPress={() => { setIsMonthView(false); setSelectedMonth(undefined); }}>
                <MaterialCommunityIcons name="close" size={16} color={theme.textMain} />
              </TouchableOpacity>
              
              <TouchableOpacity onPress={() => setSelectedYear(String(Number(selectedYear) - 1))} style={{ marginRight: 10, justifyContent: 'center' }}>
                <MaterialCommunityIcons name="chevron-left" size={22} color={theme.textMain} />
              </TouchableOpacity>
              <Text style={{ fontSize: 15, fontWeight: '800', color: theme.primary, marginRight: 10, alignSelf: 'center' }}>{selectedYear}</Text>
              <TouchableOpacity onPress={() => setSelectedYear(String(Number(selectedYear) + 1))} style={{ marginRight: 16, justifyContent: 'center' }}>
                <MaterialCommunityIcons name="chevron-right" size={22} color={theme.textMain} />
              </TouchableOpacity>

              {monthFilters.map((month) => (
                <TouchableOpacity 
                  key={month}
                  style={[styles.dateChip, selectedMonth === month && { backgroundColor: theme.primary + '15', borderColor: theme.primary }]}
                  onPress={() => setSelectedMonth(month)}
                >
                  <Text style={[styles.dateChipText, selectedMonth === month && { color: theme.primary }]}>{month}</Text>
                </TouchableOpacity>
              ))}
            </>
          ) : (
            <>
              <TouchableOpacity 
                style={[styles.dateChip, !selectedMonth && { backgroundColor: theme.primary + '15', borderColor: theme.primary }]}
                onPress={() => setSelectedMonth(undefined)}
              >
                <Text style={[styles.dateChipText, !selectedMonth && { color: theme.primary }]}>All Time</Text>
              </TouchableOpacity>
              <TouchableOpacity 
                style={[styles.dateChip, selectedMonth === monthFilters[new Date().getMonth()] && { backgroundColor: theme.primary + '15', borderColor: theme.primary }]}
                onPress={() => setSelectedMonth(monthFilters[new Date().getMonth()])}
              >
                <Text style={[styles.dateChipText, selectedMonth === monthFilters[new Date().getMonth()] && { color: theme.primary }]}>This Month</Text>
              </TouchableOpacity>
              <TouchableOpacity 
                style={styles.dateChip}
                onPress={() => setIsMonthView(true)}
              >
                <MaterialCommunityIcons name="calendar-search" size={14} color={theme.textMuted} style={{ marginRight: 6 }} />
                <Text style={styles.dateChipText}>Select Month</Text>
              </TouchableOpacity>
            </>
          )}
        </ScrollView>
      </View>

      {/* ========================================== */}
      {/* POSTS LIST */}
      {/* ========================================== */}
      {isLoading && !isRefetching ? (
        <ActivityIndicator size="large" color={theme.primary} style={{ marginTop: 40 }} />
      ) : (
        <FlatList
          data={posts}
          keyExtractor={(item) => item._id}
          renderItem={renderItem}
          contentContainerStyle={{ padding: 20, paddingBottom: 100 }}
          showsVerticalScrollIndicator={false}
          refreshControl={<RefreshControl refreshing={isRefetching} onRefresh={refetch} tintColor={theme.primary} />}
          onEndReached={() => hasNextPage && !isFetchingNextPage && fetchNextPage()}
          onEndReachedThreshold={0.5}
          ListFooterComponent={isFetchingNextPage ? <ActivityIndicator color={theme.primary} style={{ marginVertical: 20 }} /> : null}
          ListEmptyComponent={
            <View style={styles.emptyState}>
               <MaterialCommunityIcons name="post-outline" size={48} color={theme.border} />
               <Text style={styles.emptyText}>No notices found for this filter.</Text>
            </View>
          }
        />
      )}
    </SafeAreaView>
  );
};

const getStyles = (theme: any) => StyleSheet.create({
  container: { flex: 1, backgroundColor: theme.background },
  
  // Header
  header: { paddingHorizontal: 24, paddingTop: Platform.OS === 'ios' ? 20 : 40, paddingBottom: 16, flexDirection: 'row', alignItems: 'center', backgroundColor: theme.surface },
  backBtn: { marginRight: 16, padding: 4 },
  headerTitle: { fontSize: 24, fontWeight: '800', color: theme.textMain, lineHeight: 30, includeFontPadding: false },
  headerSub: { fontSize: 13, color: theme.textMuted, fontWeight: '600' },

  // Filters
  filterWrapper: { backgroundColor: theme.surface, borderBottomWidth: 1, borderBottomColor: theme.border },
  filterScroll: { paddingHorizontal: 20, paddingVertical: 12, alignItems: 'center' },
  
  typeChip: { backgroundColor: theme.background, borderWidth: 1, borderColor: theme.border, paddingVertical: 8, paddingHorizontal: 16, borderRadius: 20, marginRight: 10 },
  typeChipText: { fontSize: 13, fontWeight: '700', color: theme.textMuted },
  
  dateChip: { flexDirection: 'row', alignItems: 'center', backgroundColor: 'transparent', borderWidth: 1, borderColor: theme.border, paddingVertical: 6, paddingHorizontal: 12, borderRadius: 8, marginRight: 10 },
  dateChipText: { fontSize: 12, fontWeight: '700', color: theme.textMuted },
  backIconBtn: { width: 28, height: 28, borderRadius: 14, backgroundColor: theme.background, justifyContent: 'center', alignItems: 'center', marginRight: 10, borderWidth: 1, borderColor: theme.border },

  // Cards
  card: { backgroundColor: theme.surface, borderRadius: 16, marginBottom: 16, overflow: 'hidden', elevation: 2, borderWidth: 1, borderColor: theme.border },
  cardImage: { width: '100%', height: 160 },
  cardContent: { padding: 16 },
  
  badge: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 10, paddingVertical: 4, borderRadius: 8, borderWidth: 1 },
  badgeText: { fontSize: 11, fontWeight: '800', textTransform: 'uppercase', letterSpacing: 0.5 },
  
  dateContainer: { flexDirection: 'row', alignItems: 'center' },
  date: { fontSize: 12, color: theme.textMuted, marginLeft: 4, fontWeight: '600' },
  
  title: { fontSize: 18, fontWeight: '800', color: theme.textMain, marginBottom: 6, lineHeight: 24 },
  description: { fontSize: 14, color: theme.textMuted, lineHeight: 20 },
  
  emptyState: { alignItems: 'center', marginTop: 60 },
  emptyText: { color: theme.textMuted, marginTop: 12, fontSize: 15, fontWeight: '500' },
});

export default NoticeBoardScreen;