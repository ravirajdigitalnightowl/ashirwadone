// import React, { useMemo, useContext, useEffect, useState, useCallback } from 'react';
// import { View, Text, SafeAreaView, TouchableOpacity, ScrollView, StatusBar, RefreshControl, ActivityIndicator } from 'react-native';
// import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
// import Animated, { FadeInDown, FadeInRight, withRepeat, withTiming, useSharedValue, useAnimatedStyle, withSequence } from 'react-native-reanimated';
// import { ThemeContext } from '../../../context/ThemeContext';
// import { AuthContext } from '../../../context/AuthContext';
// import { getStyles } from './styles';

// // 🔥 BACKEND HOOKS IMPORTS
// import { useMyTickets, useAllPosts } from '../../../hooks/useResident';
// import { useMyVisitors, useRespondToEntry } from '../../../hooks/useVisitor'; 

// // ==========================================
// // SKELETON LOADER COMPONENT
// // ==========================================
// const SkeletonCard = ({ theme, styles }: any) => {
//   const opacity = useSharedValue(0.4);

//   useEffect(() => {
//     opacity.value = withRepeat(
//       withSequence(withTiming(0.8, { duration: 800 }), withTiming(0.4, { duration: 800 })),
//       -1,
//       true
//     );
//   }, []);

//   const animatedStyle = useAnimatedStyle(() => ({ opacity: opacity.value }));

//   return (
//     <Animated.View style={[styles.skeletonCard, animatedStyle, { backgroundColor: theme.border }]}>
//        <View style={[styles.skeletonLine, { width: '40%', backgroundColor: theme.surface }]} />
//        <View style={[styles.skeletonLine, { width: '80%', backgroundColor: theme.surface, marginTop: 12 }]} />
//     </Animated.View>
//   );
// };

// // ==========================================
// // HOME SCREEN COMPONENT
// // ==========================================
// const HomeScreen: React.FC<{ navigation: any }> = ({ navigation }) => {
//   const { theme, isDarkMode } = useContext(ThemeContext);
//   const styles = useMemo(() => getStyles(theme), [theme]);
//   const { userData } = useContext(AuthContext);

//   const { data: ticketsData, isLoading: loadingTickets, refetch: refetchTickets } = useMyTickets('All', 'This Month');
//   const { data: postsData, isLoading: loadingPosts, refetch: refetchPosts } = useAllPosts('All');
//   const { data: visitorsData, isLoading: loadingVisitors, refetch: refetchVisitors } = useMyVisitors('Today');

//   const { mutate: respondToEntry, isPending: isResponding } = useRespondToEntry();

//   // 🔥 NAYA: Loading aur instant UI update ke liye states
//   const [refreshing, setRefreshing] = useState(false);
//   const [loadingAction, setLoadingAction] = useState<'Approved' | 'Denied' | null>(null);
//   const [hiddenVisitorId, setHiddenVisitorId] = useState<string | null>(null);

//   const onRefresh = useCallback(async () => {
//     setRefreshing(true);
//     try {
//       await Promise.all([
//         refetchTickets(),
//         refetchPosts(),
//         refetchVisitors()
//       ]);
//       // Refresh karne par agar hidden state ho toh usey bhi clear kar do
//       setHiddenVisitorId(null);
//     } catch (error) {
//       console.log('Error refreshing home screen:', error);
//     } finally {
//       setRefreshing(false);
//     }
//   }, [refetchTickets, refetchPosts, refetchVisitors]);

//   // 🔥 2. DATA EXTRACTION & FILTERING
//   const recentTickets = ticketsData?.pages?.flatMap(page => page?.data?.tickets || []).slice(0, 2) || [];
  
//   const allPosts = postsData?.pages?.flatMap(page => page?.data?.posts || []) || [];
//   const activeAlert = allPosts.find(p => p.type === 'Alert');
//   const latestCommunityPosts = allPosts.filter(p => p.type !== 'Alert').slice(0, 2);

//   const allTodayVisitors = visitorsData?.pages?.flatMap(page => page?.data?.visitors || []) || [];
  
//   // 🔥 UPDATE: hiddenVisitorId ko ignore karo taaki approve hote hi card gayab ho jaye
//   const activeVisitor = allTodayVisitors.find(v => 
//     (v.status === 'Pending' || v.status === 'Expected') && v._id !== hiddenVisitorId
//   );

//   return (
//     <SafeAreaView style={styles.container}>
//       <StatusBar barStyle={isDarkMode ? "light-content" : "dark-content"} backgroundColor={theme.background} />
      
//       {/* HEADER */}
//       <View style={styles.header}>
//         <View style={styles.headerTextContainer}>
//           <Text style={styles.greeting} numberOfLines={2} adjustsFontSizeToFit>
//             Hello, {userData?.name?.split(' ')[0] || 'Resident'} 👋
//           </Text>
//           <Text style={styles.subtitle}>
//             {userData?.tower ? `Tower ${userData.tower}, ` : ''}Flat {userData?.flatNo || 'Member'}
//           </Text>
//         </View>
//         <TouchableOpacity style={styles.profileBtn} onPress={() => navigation.navigate('ProfileTab')}>
//           <MaterialCommunityIcons name="account-circle-outline" size={32} color={theme.primary} />
//         </TouchableOpacity>
//       </View>

//       <ScrollView 
//         contentContainerStyle={styles.scrollContent} 
//         showsVerticalScrollIndicator={false}
//         refreshControl={
//           <RefreshControl 
//             refreshing={refreshing} 
//             onRefresh={onRefresh} 
//             colors={[theme.primary]} 
//             tintColor={theme.primary} 
//           />
//         }
//       >
        
//         {/* 🔥 THE "RIGHT NOW" SECTION (Priority Logic) */}
//         {activeVisitor ? (
//           <Animated.View entering={FadeInDown.delay(100).duration(500)} style={styles.activeVisitorCard}>
//             <View style={styles.activeVisitorHeader}>
//               <View style={[styles.pulseDot, { backgroundColor: activeVisitor.status === 'Expected' ? theme.status.pending : '#EF4444' }]} />
//               <Text style={styles.activeVisitorTitle}>
//                 {activeVisitor.status === 'Expected' ? 'Guest Expected Today' : 'Visitor at Gate!'}
//               </Text>
//             </View>
//             <Text style={styles.visitorName}>{activeVisitor.name}</Text>
//             <Text style={styles.visitorType}>{activeVisitor.visitorType} • {activeVisitor.vehicleNo || 'No Vehicle'}</Text>
            
//             {activeVisitor.status === 'Pending' ? (
//               <View style={styles.visitorActionRow}>
//                 <TouchableOpacity 
//                   style={[styles.visitorActionBtn, styles.denyBtn]} 
//                   activeOpacity={0.8}
//                   disabled={isResponding}
//                   onPress={() => {
//                     setLoadingAction('Denied');
//                     respondToEntry(
//                       { visitorId: activeVisitor._id, status: 'Denied' },
//                       {
//                         onSuccess: () => {
//                           setHiddenVisitorId(activeVisitor._id); // 🔥 Instantly hide the card
//                           setLoadingAction(null);
//                         },
//                         onError: () => setLoadingAction(null)
//                       }
//                     );
//                   }}
//                 >
//                   {/* 🔥 Loading Indicator for Deny Button */}
//                   {loadingAction === 'Denied' ? (
//                     <ActivityIndicator color="#EF4444" size="small" />
//                   ) : (
//                     <>
//                       <MaterialCommunityIcons name="close-circle-outline" size={20} color="#EF4444" />
//                       <Text style={[styles.visitorActionText, { color: '#EF4444' }]}>DENY</Text>
//                     </>
//                   )}
//                 </TouchableOpacity>
                
//                 <TouchableOpacity 
//                   style={[styles.visitorActionBtn, styles.approveBtn]} 
//                   activeOpacity={0.8}
//                   disabled={isResponding}
//                   onPress={() => {
//                     setLoadingAction('Approved');
//                     respondToEntry(
//                       { visitorId: activeVisitor._id, status: 'Approved' },
//                       {
//                         onSuccess: () => {
//                           setHiddenVisitorId(activeVisitor._id); // 🔥 Instantly hide the card
//                           setLoadingAction(null);
//                         },
//                         onError: () => setLoadingAction(null)
//                       }
//                     );
//                   }}
//                 >
//                   {/* 🔥 Loading Indicator for Approve Button */}
//                   {loadingAction === 'Approved' ? (
//                     <ActivityIndicator color="#FFF" size="small" />
//                   ) : (
//                     <>
//                       <MaterialCommunityIcons name="check-circle-outline" size={20} color="#FFF" />
//                       <Text style={[styles.visitorActionText, { color: '#FFF' }]}>APPROVE</Text>
//                     </>
//                   )}
//                 </TouchableOpacity>
//               </View>
//             ) : activeVisitor.passcode ? (
//               <View style={styles.passcodeBox}>
//                 <Text style={styles.passcodeLabel}>OTP</Text>
//                 <Text style={styles.passcodeText}>{activeVisitor.passcode}</Text>
//               </View>
//             ) : null}

//           </Animated.View>
//         ) : activeAlert ? (
//           <Animated.View entering={FadeInDown.delay(100).duration(500)}>
//             <TouchableOpacity 
//               style={[styles.alertStrip, { backgroundColor: '#EF444415', borderColor: '#EF444440', alignItems: 'flex-start', paddingVertical: 16 }]}
//               activeOpacity={0.8}
//               onPress={() => navigation.navigate('NoticeBoardScreen')}
//             >
//               <MaterialCommunityIcons name="alert-decagram" size={24} color="#EF4444" style={{ marginTop: 2 }} />
//               <View style={{ marginLeft: 12, flex: 1 }}>
//                 <Text style={{ fontSize: 12, fontWeight: '800', color: '#EF4444', textTransform: 'uppercase', marginBottom: 4, letterSpacing: 0.5 }}>
//                   Society Alert
//                 </Text>
//                 <Text style={{ fontSize: 15, color: theme.textMain, fontWeight: '700', lineHeight: 22 }} numberOfLines={2}>
//                   {activeAlert.title}
//                 </Text>
//               </View>
//             </TouchableOpacity>
//           </Animated.View>
//         ) : (
//           <Animated.View entering={FadeInDown.delay(100).duration(500)} style={styles.alertStrip}>
//             <MaterialCommunityIcons name="shield-check" size={20} color="#10B981" />
//             <Text style={styles.alertText}>Community is secure. No active alerts.</Text>
//           </Animated.View>
//         )}

//         <Text style={styles.sectionTitle}>Quick Actions</Text>
//         <View style={styles.gridContainer}>
//           <TouchableOpacity 
//             style={[styles.actionCard, { width: '100%', marginBottom: 12, flexDirection: 'row', alignItems: 'center', justifyContent: 'flex-start' }]} 
//             activeOpacity={0.7} 
//             onPress={() => navigation.navigate('InviteGuestScreen')}
//           >
//             <View style={[styles.iconWrapper, { backgroundColor: '#10B98115', marginRight: 16, marginBottom: 0 }]}>
//               <MaterialCommunityIcons name="account-plus" size={28} color="#10B981" />
//             </View>
//             <View>
//               <Text style={[styles.actionTitle, { textAlign: 'left', fontSize: 16 }]}>Pre-Approve Guest</Text>
//               <Text style={{ fontSize: 12, color: theme.textMuted, marginTop: 2 }}>Generate gate pass instantly</Text>
//             </View>
//           </TouchableOpacity>

//           <View style={{ flexDirection: 'row', justifyContent: 'space-between', width: '100%' }}>
//             <TouchableOpacity 
//               style={[styles.actionCard, { width: '48%' }]} 
//               activeOpacity={0.7} 
//               onPress={() => navigation.navigate('NoticeBoardScreen')}
//             >
//               <View style={[styles.iconWrapper, { backgroundColor: '#4F46E515' }]}>
//                 <MaterialCommunityIcons name="bullhorn" size={28} color="#4F46E5" />
//               </View>
//               <Text style={styles.actionTitle}>Notice Board</Text>
//             </TouchableOpacity>

//             <TouchableOpacity 
//               style={[styles.actionCard, { width: '48%' }]} 
//               activeOpacity={0.7} 
//               onPress={() => navigation.navigate('CreateComplaint')}
//             >
//               <View style={[styles.iconWrapper, { backgroundColor: '#F59E0B15' }]}>
//                 <MaterialCommunityIcons name="tools" size={28} color="#F59E0B" />
//               </View>
//               <Text style={styles.actionTitle}>Raise Complaint</Text>
//             </TouchableOpacity>
//           </View>
//         </View>

//         {latestCommunityPosts.length > 0 && (
//           <View style={{ marginBottom: 24 }}>
//             <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
//               <Text style={[styles.sectionTitle, { marginBottom: 0 }]}>Community Updates</Text>
//               <TouchableOpacity onPress={() => navigation.navigate('NoticeBoardScreen')}>
//                 <Text style={{ fontSize: 13, color: theme.primary, fontWeight: 'bold' }}>View All</Text>
//               </TouchableOpacity>
//             </View>
            
//             <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ paddingRight: 20 }}>
//               {latestCommunityPosts.map((post: any, index: number) => (
//                 <TouchableOpacity 
//                   key={post._id} 
//                   activeOpacity={0.9} 
//                   onPress={() => navigation.navigate('PostDetailScreen', { post })}
//                 >
//                   <Animated.View entering={FadeInRight.delay(index * 150).duration(400)} style={styles.noticeSnippetCard}>
//                     <View style={[styles.noticeBadge, { backgroundColor: theme.primary + '20' }]}>
//                       <Text style={[styles.noticeBadgeText, { color: theme.primary }]}>{post.type}</Text>
//                     </View>
//                     <Text style={styles.noticeSnippetTitle} numberOfLines={1}>{post.title}</Text>
//                     <Text style={styles.noticeSnippetDesc} numberOfLines={2}>{post.description}</Text>
//                   </Animated.View>
//                 </TouchableOpacity>
//               ))}
//             </ScrollView>
//           </View>
//         )}

//         <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
//           <Text style={[styles.sectionTitle, { marginBottom: 0 }]}>Recent Complaints</Text>
//           <TouchableOpacity onPress={() => navigation.navigate('MyComplaintsScreen')}>
//             <Text style={{ fontSize: 13, color: theme.primary, fontWeight: 'bold' }}>View All</Text>
//           </TouchableOpacity>
//         </View>
        
//         {loadingTickets ? (
//           <SkeletonCard theme={theme} styles={styles} />
//         ) : recentTickets.length > 0 ? (
//           recentTickets.map((ticket: any, index: number) => (
//             <TouchableOpacity key={ticket._id} style={styles.ticketSnippet} onPress={() => navigation.navigate('ComplaintDetail', { ticketId: ticket._id })}>
//               <View style={{ flex: 1 }}>
//                 <Text style={styles.ticketSnippetTitle}>{ticket.title}</Text>
//                 <Text style={{ fontSize: 12, color: theme.textMuted }}>{ticket.category}</Text>
//               </View>
//               <View style={[styles.statusBadge, { backgroundColor: ticket.status === 'Resolved' ? theme.status.resolved : ticket.status === 'Pending' ? theme.status.pending : theme.status.inProgress }]}>
//                 <Text style={{ color: '#FFF', fontSize: 10, fontWeight: 'bold' }}>{ticket.status}</Text>
//               </View>
//             </TouchableOpacity>
//           ))
//         ) : (
//           <View style={styles.emptyStateCard}>
//              <MaterialCommunityIcons name="clipboard-check-outline" size={32} color={theme.textMuted} />
//              <Text style={styles.emptyStateText}>No active complaints!</Text>
//           </View>
//         )}

//       </ScrollView>
//     </SafeAreaView>
//   );
// };

// export default HomeScreen;












import React, { useMemo, useContext, useEffect, useState, useCallback } from 'react';
import { View, Text, SafeAreaView, TouchableOpacity, ScrollView, StatusBar, RefreshControl, ActivityIndicator } from 'react-native';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import Animated, { FadeInDown, FadeInRight, withRepeat, withTiming, useSharedValue, useAnimatedStyle, withSequence } from 'react-native-reanimated';
import { ThemeContext } from '../../../context/ThemeContext';
import { AuthContext } from '../../../context/AuthContext';
import { getStyles } from './styles';

// 🔥 BACKEND HOOKS IMPORTS
import { useMyTickets, useAllPosts } from '../../../hooks/useResident';
import { useMyVisitors, useRespondToEntry } from '../../../hooks/useVisitor'; 

// ==========================================
// SKELETON LOADER COMPONENT
// ==========================================
const SkeletonCard = ({ theme, styles }: any) => {
  const opacity = useSharedValue(0.4);

  useEffect(() => {
    opacity.value = withRepeat(
      withSequence(withTiming(0.8, { duration: 800 }), withTiming(0.4, { duration: 800 })),
      -1,
      true
    );
  }, []);

  const animatedStyle = useAnimatedStyle(() => ({ opacity: opacity.value }));

  return (
    <Animated.View style={[styles.skeletonCard, animatedStyle, { backgroundColor: theme.border }]}>
       <View style={[styles.skeletonLine, { width: '40%', backgroundColor: theme.surface }]} />
       <View style={[styles.skeletonLine, { width: '80%', backgroundColor: theme.surface, marginTop: 12 }]} />
    </Animated.View>
  );
};

// ==========================================
// HOME SCREEN COMPONENT
// ==========================================
const HomeScreen: React.FC<{ navigation: any }> = ({ navigation }) => {
  const { theme, isDarkMode } = useContext(ThemeContext);
  const styles = useMemo(() => getStyles(theme), [theme]);
  const { userData } = useContext(AuthContext);

  const { data: ticketsData, isLoading: loadingTickets, refetch: refetchTickets } = useMyTickets('All', 'This Month');
  const { data: postsData, isLoading: loadingPosts, refetch: refetchPosts } = useAllPosts('All');
  const { data: visitorsData, isLoading: loadingVisitors, refetch: refetchVisitors } = useMyVisitors('Today');

  const { mutate: respondToEntry, isPending: isResponding } = useRespondToEntry();

  // 🔥 NAYA: Loading aur instant UI update ke liye states
  const [refreshing, setRefreshing] = useState(false);
  const [loadingAction, setLoadingAction] = useState<'Approved' | 'Denied' | null>(null);
  const [hiddenVisitorId, setHiddenVisitorId] = useState<string | null>(null);

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    try {
      await Promise.all([
        refetchTickets(),
        refetchPosts(),
        refetchVisitors()
      ]);
      // Refresh karne par agar hidden state ho toh usey bhi clear kar do
      setHiddenVisitorId(null);
    } catch (error) {
      console.log('Error refreshing home screen:', error);
    } finally {
      setRefreshing(false);
    }
  }, [refetchTickets, refetchPosts, refetchVisitors]);

  // 🔥 2. DATA EXTRACTION & FILTERING
  const recentTickets = ticketsData?.pages?.flatMap(page => page?.data?.tickets || []).slice(0, 2) || [];
  
  const allPosts = postsData?.pages?.flatMap(page => page?.data?.posts || []) || [];
  
  // 🔥 FIX: Sirf wahi Alert dikhega jiska expiryDate valid hai aur abhi expire nahi hua hai
  const activeAlert = allPosts.find(
    p => p.type === 'Alert' && p.expiryDate && new Date(p.expiryDate) > new Date()
  );
  
  const latestCommunityPosts = allPosts.filter(p => p.type !== 'Alert').slice(0, 2);

  const allTodayVisitors = visitorsData?.pages?.flatMap(page => page?.data?.visitors || []) || [];
  
  // 🔥 UPDATE: hiddenVisitorId ko ignore karo taaki approve hote hi card gayab ho jaye
  const activeVisitor = allTodayVisitors.find(v => 
    (v.status === 'Pending' || v.status === 'Expected') && v._id !== hiddenVisitorId
  );

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle={isDarkMode ? "light-content" : "dark-content"} backgroundColor={theme.background} />
      
      {/* HEADER */}
      <View style={styles.header}>
        <View style={styles.headerTextContainer}>
          <Text style={styles.greeting} numberOfLines={2} adjustsFontSizeToFit>
            Hello, {userData?.name?.split(' ')[0] || 'Resident'} 👋
          </Text>
          <Text style={styles.subtitle}>
            {userData?.tower ? `Tower ${userData.tower}, ` : ''}Flat {userData?.flatNo || 'Member'}
          </Text>
        </View>
        <TouchableOpacity style={styles.profileBtn} onPress={() => navigation.navigate('ProfileTab')}>
          <MaterialCommunityIcons name="account-circle-outline" size={32} color={theme.primary} />
        </TouchableOpacity>
      </View>

      <ScrollView 
        contentContainerStyle={styles.scrollContent} 
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl 
            refreshing={refreshing} 
            onRefresh={onRefresh} 
            colors={[theme.primary]} 
            tintColor={theme.primary} 
          />
        }
      >
        
        {/* 🔥 THE "RIGHT NOW" SECTION (Priority Logic) */}
        {activeVisitor ? (
          <Animated.View entering={FadeInDown.delay(100).duration(500)} style={styles.activeVisitorCard}>
            <View style={styles.activeVisitorHeader}>
              <View style={[styles.pulseDot, { backgroundColor: activeVisitor.status === 'Expected' ? theme.status.pending : '#EF4444' }]} />
              <Text style={styles.activeVisitorTitle}>
                {activeVisitor.status === 'Expected' ? 'Guest Expected Today' : 'Visitor at Gate!'}
              </Text>
            </View>
            <Text style={styles.visitorName}>{activeVisitor.name}</Text>
            <Text style={styles.visitorType}>{activeVisitor.visitorType} • {activeVisitor.vehicleNo || 'No Vehicle'}</Text>
            
            {activeVisitor.status === 'Pending' ? (
              <View style={styles.visitorActionRow}>
                <TouchableOpacity 
                  style={[styles.visitorActionBtn, styles.denyBtn]} 
                  activeOpacity={0.8}
                  disabled={isResponding}
                  onPress={() => {
                    setLoadingAction('Denied');
                    respondToEntry(
                      { visitorId: activeVisitor._id, status: 'Denied' },
                      {
                        onSuccess: () => {
                          setHiddenVisitorId(activeVisitor._id); // 🔥 Instantly hide the card
                          setLoadingAction(null);
                        },
                        onError: () => setLoadingAction(null)
                      }
                    );
                  }}
                >
                  {/* 🔥 Loading Indicator for Deny Button */}
                  {loadingAction === 'Denied' ? (
                    <ActivityIndicator color="#EF4444" size="small" />
                  ) : (
                    <>
                      <MaterialCommunityIcons name="close-circle-outline" size={20} color="#EF4444" />
                      <Text style={[styles.visitorActionText, { color: '#EF4444' }]}>DENY</Text>
                    </>
                  )}
                </TouchableOpacity>
                
                <TouchableOpacity 
                  style={[styles.visitorActionBtn, styles.approveBtn]} 
                  activeOpacity={0.8}
                  disabled={isResponding}
                  onPress={() => {
                    setLoadingAction('Approved');
                    respondToEntry(
                      { visitorId: activeVisitor._id, status: 'Approved' },
                      {
                        onSuccess: () => {
                          setHiddenVisitorId(activeVisitor._id); // 🔥 Instantly hide the card
                          setLoadingAction(null);
                        },
                        onError: () => setLoadingAction(null)
                      }
                    );
                  }}
                >
                  {/* 🔥 Loading Indicator for Approve Button */}
                  {loadingAction === 'Approved' ? (
                    <ActivityIndicator color="#FFF" size="small" />
                  ) : (
                    <>
                      <MaterialCommunityIcons name="check-circle-outline" size={20} color="#FFF" />
                      <Text style={[styles.visitorActionText, { color: '#FFF' }]}>APPROVE</Text>
                    </>
                  )}
                </TouchableOpacity>
              </View>
            ) : activeVisitor.passcode ? (
              <View style={styles.passcodeBox}>
                <Text style={styles.passcodeLabel}>OTP</Text>
                <Text style={styles.passcodeText}>{activeVisitor.passcode}</Text>
              </View>
            ) : null}

          </Animated.View>
        ) : activeAlert ? (
          <Animated.View entering={FadeInDown.delay(100).duration(500)}>
            <TouchableOpacity 
              style={[styles.alertStrip, { backgroundColor: '#EF444415', borderColor: '#EF444440', alignItems: 'flex-start', paddingVertical: 16 }]}
              activeOpacity={0.8}
              onPress={() => navigation.navigate('NoticeBoardScreen')}
            >
              <MaterialCommunityIcons name="alert-decagram" size={24} color="#EF4444" style={{ marginTop: 2 }} />
              <View style={{ marginLeft: 12, flex: 1 }}>
                <Text style={{ fontSize: 12, fontWeight: '800', color: '#EF4444', textTransform: 'uppercase', marginBottom: 4, letterSpacing: 0.5 }}>
                  Society Alert
                </Text>
                <Text style={{ fontSize: 15, color: theme.textMain, fontWeight: '700', lineHeight: 22 }} numberOfLines={2}>
                  {activeAlert.title}
                </Text>
              </View>
            </TouchableOpacity>
          </Animated.View>
        ) : (
          <Animated.View entering={FadeInDown.delay(100).duration(500)} style={styles.alertStrip}>
            <MaterialCommunityIcons name="shield-check" size={20} color="#10B981" />
            <Text style={styles.alertText}>Community is secure. No active alerts.</Text>
          </Animated.View>
        )}

        <Text style={styles.sectionTitle}>Quick Actions</Text>
        <View style={styles.gridContainer}>
          <TouchableOpacity 
            style={[styles.actionCard, { width: '100%', marginBottom: 12, flexDirection: 'row', alignItems: 'center', justifyContent: 'flex-start' }]} 
            activeOpacity={0.7} 
            onPress={() => navigation.navigate('InviteGuestScreen')}
          >
            <View style={[styles.iconWrapper, { backgroundColor: '#10B98115', marginRight: 16, marginBottom: 0 }]}>
              <MaterialCommunityIcons name="account-plus" size={28} color="#10B981" />
            </View>
            <View>
              <Text style={[styles.actionTitle, { textAlign: 'left', fontSize: 16 }]}>Pre-Approve Guest</Text>
              <Text style={{ fontSize: 12, color: theme.textMuted, marginTop: 2 }}>Generate gate pass instantly</Text>
            </View>
          </TouchableOpacity>

          <View style={{ flexDirection: 'row', justifyContent: 'space-between', width: '100%' }}>
            <TouchableOpacity 
              style={[styles.actionCard, { width: '48%' }]} 
              activeOpacity={0.7} 
              onPress={() => navigation.navigate('NoticeBoardScreen')}
            >
              <View style={[styles.iconWrapper, { backgroundColor: '#4F46E515' }]}>
                <MaterialCommunityIcons name="bullhorn" size={28} color="#4F46E5" />
              </View>
              <Text style={styles.actionTitle}>Notice Board</Text>
            </TouchableOpacity>

            <TouchableOpacity 
              style={[styles.actionCard, { width: '48%' }]} 
              activeOpacity={0.7} 
              onPress={() => navigation.navigate('CreateComplaint')}
            >
              <View style={[styles.iconWrapper, { backgroundColor: '#F59E0B15' }]}>
                <MaterialCommunityIcons name="tools" size={28} color="#F59E0B" />
              </View>
              <Text style={styles.actionTitle}>Raise Complaint</Text>
            </TouchableOpacity>
          </View>
        </View>

        {latestCommunityPosts.length > 0 && (
          <View style={{ marginBottom: 24 }}>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
              <Text style={[styles.sectionTitle, { marginBottom: 0 }]}>Community Updates</Text>
              <TouchableOpacity onPress={() => navigation.navigate('NoticeBoardScreen')}>
                <Text style={{ fontSize: 13, color: theme.primary, fontWeight: 'bold' }}>View All</Text>
              </TouchableOpacity>
            </View>
            
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ paddingRight: 20 }}>
              {latestCommunityPosts.map((post: any, index: number) => (
                <TouchableOpacity 
                  key={post._id} 
                  activeOpacity={0.9} 
                  onPress={() => navigation.navigate('PostDetailScreen', { post })}
                >
                  <Animated.View entering={FadeInRight.delay(index * 150).duration(400)} style={styles.noticeSnippetCard}>
                    <View style={[styles.noticeBadge, { backgroundColor: theme.primary + '20' }]}>
                      <Text style={[styles.noticeBadgeText, { color: theme.primary }]}>{post.type}</Text>
                    </View>
                    <Text style={styles.noticeSnippetTitle} numberOfLines={1}>{post.title}</Text>
                    <Text style={styles.noticeSnippetDesc} numberOfLines={2}>{post.description}</Text>
                  </Animated.View>
                </TouchableOpacity>
              ))}
            </ScrollView>
          </View>
        )}

        <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
          <Text style={[styles.sectionTitle, { marginBottom: 0 }]}>Recent Complaints</Text>
          <TouchableOpacity onPress={() => navigation.navigate('MyComplaintsScreen')}>
            <Text style={{ fontSize: 13, color: theme.primary, fontWeight: 'bold' }}>View All</Text>
          </TouchableOpacity>
        </View>
        
        {loadingTickets ? (
          <SkeletonCard theme={theme} styles={styles} />
        ) : recentTickets.length > 0 ? (
          recentTickets.map((ticket: any, index: number) => (
            <TouchableOpacity key={ticket._id} style={styles.ticketSnippet} onPress={() => navigation.navigate('ComplaintDetail', { ticketId: ticket._id })}>
              <View style={{ flex: 1 }}>
                <Text style={styles.ticketSnippetTitle}>{ticket.title}</Text>
                <Text style={{ fontSize: 12, color: theme.textMuted }}>{ticket.category}</Text>
              </View>
              <View style={[styles.statusBadge, { backgroundColor: ticket.status === 'Resolved' ? theme.status.resolved : ticket.status === 'Pending' ? theme.status.pending : theme.status.inProgress }]}>
                <Text style={{ color: '#FFF', fontSize: 10, fontWeight: 'bold' }}>{ticket.status}</Text>
              </View>
            </TouchableOpacity>
          ))
        ) : (
          <View style={styles.emptyStateCard}>
             <MaterialCommunityIcons name="clipboard-check-outline" size={32} color={theme.textMuted} />
             <Text style={styles.emptyStateText}>No active complaints!</Text>
          </View>
        )}

      </ScrollView>
    </SafeAreaView>
  );
};

export default HomeScreen;