import React, { useMemo, useContext, useState, useCallback } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  ScrollView,
  StatusBar,
  RefreshControl,
  ActivityIndicator,
} from 'react-native';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import Animated, { FadeInDown, FadeInRight } from 'react-native-reanimated';
import { ThemeContext } from '../../../context/ThemeContext';
import { AuthContext } from '../../../context/AuthContext';
import { CollapsibleHeader, useCollapsibleHeader } from '../../../components/CollapsibleHeader';
import { SkeletonList } from '../../../components/SkeletonCard';
import { getStyles } from './styles';

// BACKEND HOOKS IMPORTS
import { useMyTickets, useAllPosts } from '../../../hooks/useResident';
import { useMyVisitors, useRespondToEntry } from '../../../hooks/useVisitor';

const getInitials = (name?: string) => {
  if (!name) return 'R';
  return name
    .trim()
    .split(/\s+/)
    .map((part) => part[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();
};

const HomeScreen: React.FC<{ navigation: any }> = ({ navigation }) => {
  const { theme, isDarkMode } = useContext(ThemeContext);
  const styles = useMemo(() => getStyles(theme), [theme]);
  const { userData } = useContext(AuthContext);
  const { translateY, scrollHandler, contentTopPadding } = useCollapsibleHeader();

  const { data: ticketsData, isLoading: loadingTickets, refetch: refetchTickets } = useMyTickets('All', 'This Month');
  const { data: postsData, refetch: refetchPosts } = useAllPosts('All');
  const { data: visitorsData, refetch: refetchVisitors } = useMyVisitors('Today');

  const { mutate: respondToEntry, isPending: isResponding } = useRespondToEntry();

  const [refreshing, setRefreshing] = useState(false);
  const [loadingAction, setLoadingAction] = useState<'Approved' | 'Denied' | null>(null);
  const [hiddenVisitorId, setHiddenVisitorId] = useState<string | null>(null);

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    try {
      await Promise.all([refetchTickets(), refetchPosts(), refetchVisitors()]);
      setHiddenVisitorId(null);
    } catch (error) {
      console.log('Error refreshing home screen:', error);
    } finally {
      setRefreshing(false);
    }
  }, [refetchTickets, refetchPosts, refetchVisitors]);

  // DATA EXTRACTION & FILTERING
  const recentTickets = ticketsData?.pages?.flatMap((page) => page?.data?.tickets || []).slice(0, 2) || [];
  const allPosts = postsData?.pages?.flatMap((page) => page?.data?.posts || []) || [];

  // Sirf valid aur non-expired Alert dikhega
  const activeAlert = allPosts.find(
    (p) => p.type === 'Alert' && p.expiryDate && new Date(p.expiryDate) > new Date()
  );

  const latestCommunityPosts = allPosts.filter((p) => p.type !== 'Alert').slice(0, 2);
  const allTodayVisitors = visitorsData?.pages?.flatMap((page) => page?.data?.visitors || []) || [];

  const activeVisitor = allTodayVisitors.find(
    (v) => (v.status === 'Pending' || v.status === 'Expected') && v._id !== hiddenVisitorId
  );

  const firstName = userData?.name?.split(' ')[0] || 'Resident';
  const flatSubtitle = [
    userData?.tower ? `Tower ${userData.tower}` : null,
    userData?.flatNo ? `Flat ${userData.flatNo}` : 'Community Member',
  ]
    .filter(Boolean)
    .join(' • ');

  const getPostBadgeStyle = (type: string) => {
    if (type === 'Event') {
      return { bg: theme.semantic.infoLight, text: theme.semantic.info };
    }
    return { bg: theme.primaryLight, text: theme.primary };
  };

  return (
    <View style={styles.container}>
      <StatusBar
        barStyle={isDarkMode ? 'light-content' : 'dark-content'}
        backgroundColor={theme.surface}
      />

      <CollapsibleHeader
        title={`Hello, ${firstName} 👋`}
        subtitle={flatSubtitle}
        translateY={translateY}
        rightElement={
          <TouchableOpacity
            style={styles.profileBtn}
            activeOpacity={0.8}
            onPress={() => navigation.navigate('ProfileTab')}
          >
            <Text style={styles.profileInitials}>{getInitials(userData?.name)}</Text>
          </TouchableOpacity>
        }
      />

      <Animated.ScrollView
        onScroll={scrollHandler}
        scrollEventThrottle={16}
        contentContainerStyle={[styles.scrollContent, { paddingTop: contentTopPadding }]}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            progressViewOffset={contentTopPadding}
            colors={[theme.primary]}
            tintColor={theme.primary}
          />
        }
      >
        {/* THE "RIGHT NOW" SECTION (Priority Logic) */}
        {activeVisitor ? (
          <Animated.View entering={FadeInDown.delay(80).duration(350)} style={styles.activeVisitorCard}>
            <View style={styles.activeVisitorHeader}>
              <View
                style={[
                  styles.visitorStatusPill,
                  {
                    backgroundColor:
                      activeVisitor.status === 'Expected'
                        ? theme.semantic.warningLight
                        : theme.semantic.dangerLight,
                  },
                ]}
              >
                <View
                  style={[
                    styles.pulseDot,
                    {
                      backgroundColor:
                        activeVisitor.status === 'Expected'
                          ? theme.semantic.warning
                          : theme.semantic.danger,
                    },
                  ]}
                />
                <Text
                  style={[
                    styles.activeVisitorTitle,
                    {
                      color:
                        activeVisitor.status === 'Expected'
                          ? theme.semantic.warning
                          : theme.semantic.danger,
                    },
                  ]}
                >
                  {activeVisitor.status === 'Expected' ? 'Guest Expected Today' : 'Visitor at Gate!'}
                </Text>
              </View>
            </View>

            <Text style={styles.visitorName}>{activeVisitor.name}</Text>
            <Text style={styles.visitorType}>
              {activeVisitor.visitorType} • {activeVisitor.vehicleNo || 'No Vehicle'}
            </Text>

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
                          setHiddenVisitorId(activeVisitor._id);
                          setLoadingAction(null);
                        },
                        onError: () => setLoadingAction(null),
                      }
                    );
                  }}
                >
                  {loadingAction === 'Denied' ? (
                    <ActivityIndicator color={theme.semantic.danger} size="small" />
                  ) : (
                    <>
                      <MaterialCommunityIcons
                        name="close-circle-outline"
                        size={19}
                        color={theme.semantic.danger}
                      />
                      <Text style={[styles.visitorActionText, { color: theme.semantic.danger }]}>
                        DENY
                      </Text>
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
                          setHiddenVisitorId(activeVisitor._id);
                          setLoadingAction(null);
                        },
                        onError: () => setLoadingAction(null),
                      }
                    );
                  }}
                >
                  {loadingAction === 'Approved' ? (
                    <ActivityIndicator color="#FFFFFF" size="small" />
                  ) : (
                    <>
                      <MaterialCommunityIcons name="check-circle-outline" size={19} color="#FFFFFF" />
                      <Text style={[styles.visitorActionText, { color: '#FFFFFF' }]}>APPROVE</Text>
                    </>
                  )}
                </TouchableOpacity>
              </View>
            ) : activeVisitor.passcode ? (
              <View style={styles.passcodeBox}>
                <Text style={styles.passcodeLabel}>GATE OTP</Text>
                <Text style={styles.passcodeText}>{activeVisitor.passcode}</Text>
              </View>
            ) : null}
          </Animated.View>
        ) : activeAlert ? (
          <Animated.View entering={FadeInDown.delay(80).duration(350)}>
            <TouchableOpacity
              style={styles.dangerAlertStrip}
              activeOpacity={0.8}
              onPress={() => navigation.navigate('NoticeBoardScreen')}
            >
              <View style={styles.dangerIconBox}>
                <MaterialCommunityIcons
                  name="alert-decagram"
                  size={22}
                  color={theme.semantic.danger}
                />
              </View>
              <View style={{ marginLeft: 12, flex: 1 }}>
                <Text style={styles.dangerAlertLabel}>Society Alert</Text>
                <Text style={styles.dangerAlertTitle} numberOfLines={2}>
                  {activeAlert.title}
                </Text>
              </View>
              <MaterialCommunityIcons
                name="chevron-right"
                size={20}
                color={theme.semantic.danger}
              />
            </TouchableOpacity>
          </Animated.View>
        ) : (
          <Animated.View entering={FadeInDown.delay(80).duration(350)} style={styles.alertStrip}>
            <MaterialCommunityIcons name="shield-check" size={20} color={theme.semantic.success} />
            <Text style={styles.alertText}>Community is secure. No active alerts.</Text>
          </Animated.View>
        )}

        {/* QUICK ACTIONS */}
        <Text style={styles.sectionTitle}>Quick Actions</Text>
        <View style={styles.gridContainer}>
          <TouchableOpacity
            style={styles.featuredActionCard}
            activeOpacity={0.8}
            onPress={() => navigation.navigate('InviteGuestScreen')}
          >
            <View style={styles.featuredActionLeft}>
              <View
                style={[
                  styles.iconWrapper,
                  { backgroundColor: theme.semantic.successLight, marginBottom: 0, marginRight: 14 },
                ]}
              >
                <MaterialCommunityIcons
                  name="account-plus"
                  size={26}
                  color={theme.semantic.success}
                />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={styles.featuredActionTitle}>Pre-Approve Guest</Text>
                <Text style={styles.featuredActionSub}>Generate gate pass & OTP instantly</Text>
              </View>
            </View>
            <MaterialCommunityIcons name="chevron-right" size={22} color={theme.iconMuted} />
          </TouchableOpacity>

          <View style={styles.twoColRow}>
            <TouchableOpacity
              style={styles.halfActionCard}
              activeOpacity={0.8}
              onPress={() => navigation.navigate('NoticeBoardScreen')}
            >
              <View style={[styles.iconWrapper, { backgroundColor: theme.primaryLight }]}>
                <MaterialCommunityIcons name="bullhorn" size={25} color={theme.primary} />
              </View>
              <Text style={styles.actionTitle}>Notice Board</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.halfActionCard}
              activeOpacity={0.8}
              onPress={() => navigation.navigate('CreateComplaint')}
            >
              <View style={[styles.iconWrapper, { backgroundColor: theme.semantic.warningLight }]}>
                <MaterialCommunityIcons name="tools" size={25} color={theme.semantic.warning} />
              </View>
              <Text style={styles.actionTitle}>Raise Complaint</Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* COMMUNITY UPDATES */}
        {latestCommunityPosts.length > 0 && (
          <View style={{ marginBottom: 22 }}>
            <View style={styles.sectionHeaderRow}>
              <Text style={[styles.sectionTitle, { marginBottom: 0 }]}>Community Updates</Text>
              <TouchableOpacity onPress={() => navigation.navigate('NoticeBoardScreen')}>
                <Text style={styles.viewAllText}>View All</Text>
              </TouchableOpacity>
            </View>

            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={{ paddingRight: 18 }}
            >
              {latestCommunityPosts.map((post: any, index: number) => {
                const badgeStyle = getPostBadgeStyle(post.type);
                return (
                  <TouchableOpacity
                    key={post._id}
                    activeOpacity={0.85}
                    onPress={() => navigation.navigate('PostDetailScreen', { post })}
                  >
                    <Animated.View
                      entering={FadeInRight.delay(index * 100).duration(320)}
                      style={styles.noticeSnippetCard}
                    >
                      <View style={styles.noticeCardTop}>
                        <View style={[styles.noticeBadge, { backgroundColor: badgeStyle.bg }]}>
                          <Text style={[styles.noticeBadgeText, { color: badgeStyle.text }]}>
                            {post.type}
                          </Text>
                        </View>
                        <Text style={styles.noticeDateText}>
                          {new Date(post.createdAt).toLocaleDateString([], {
                            month: 'short',
                            day: 'numeric',
                          })}
                        </Text>
                      </View>
                      <Text style={styles.noticeSnippetTitle} numberOfLines={1}>
                        {post.title}
                      </Text>
                      <Text style={styles.noticeSnippetDesc} numberOfLines={2}>
                        {post.description}
                      </Text>
                    </Animated.View>
                  </TouchableOpacity>
                );
              })}
            </ScrollView>
          </View>
        )}

        {/* RECENT COMPLAINTS */}
        <View style={styles.sectionHeaderRow}>
          <Text style={[styles.sectionTitle, { marginBottom: 0 }]}>Recent Complaints</Text>
          <TouchableOpacity onPress={() => navigation.navigate('MyComplaintsScreen')}>
            <Text style={styles.viewAllText}>View All</Text>
          </TouchableOpacity>
        </View>

        {loadingTickets ? (
          <SkeletonList count={2} />
        ) : recentTickets.length > 0 ? (
          recentTickets.map((ticket: any) => {
            const statusColor =
              ticket.status === 'Resolved'
                ? theme.status.resolved
                : ticket.status === 'Pending'
                ? theme.status.pending
                : theme.status.inProgress;

            return (
              <TouchableOpacity
                key={ticket._id}
                style={styles.ticketSnippet}
                activeOpacity={0.75}
                onPress={() => navigation.navigate('ComplaintDetail', { ticketId: ticket._id })}
              >
                <View style={{ flex: 1, paddingRight: 10 }}>
                  <Text style={styles.ticketSnippetTitle} numberOfLines={1}>
                    {ticket.title}
                  </Text>
                  <Text style={styles.ticketCategoryText}>{ticket.category}</Text>
                </View>

                <View style={[styles.statusBadge, { backgroundColor: statusColor + '1A' }]}>
                  <View style={[styles.statusDot, { backgroundColor: statusColor }]} />
                  <Text style={[styles.statusText, { color: statusColor }]}>{ticket.status}</Text>
                </View>
              </TouchableOpacity>
            );
          })
        ) : (
          <View style={styles.emptyStateCard}>
            <MaterialCommunityIcons
              name="clipboard-check-outline"
              size={34}
              color={theme.iconMuted}
            />
            <Text style={styles.emptyStateText}>No active complaints!</Text>
            <Text style={styles.emptyStateSub}>Everything in your flat looks good.</Text>
          </View>
        )}
      </Animated.ScrollView>
    </View>
  );
};

export default HomeScreen;