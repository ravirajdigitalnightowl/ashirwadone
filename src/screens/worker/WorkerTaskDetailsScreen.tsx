import React, { useState, useContext } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  TextInput,
  StyleSheet,
  Platform,
  Alert,
  KeyboardAvoidingView,
  ActivityIndicator,
  Image,
  Modal,
  StatusBar,
} from 'react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import Video from 'react-native-video';
import { ThemeContext } from '../../context/ThemeContext';
import { ThemeColors, getCardElevation } from '../../theme/colors';
import { CollapsibleHeader, useCollapsibleHeader } from '../../components/CollapsibleHeader';
import { SkeletonList } from '../../components/SkeletonCard';

// Real Hooks Import
import { useWorkerTasks, useCompleteTask } from '../../hooks/useWorker';

const WorkerTaskDetailsScreen = ({ route, navigation }: any) => {
  const { ticketId } = route.params;
  const { theme, isDarkMode } = useContext(ThemeContext);
  const styles = getStyles(theme);
  const insets = useSafeAreaInsets();
  const { translateY, scrollHandler, contentTopPadding } = useCollapsibleHeader();

  // 2 Alag states Worker ke 2 notes ke liye (Sirf naye tasks ke liye)
  const [workerNoteForAdmin, setWorkerNoteForAdmin] = useState('');
  const [workerNoteForResident, setWorkerNoteForResident] = useState('');
  const [focusedField, setFocusedField] = useState<'admin' | 'resident' | null>(null);

  const [mediaModalVisible, setMediaModalVisible] = useState(false);

  // Active aur Resolved dono caches check karein taaki History screen se aane par bhi data mile
  const { data: activeData, isLoading: loadingActive } = useWorkerTasks();
  const { data: resolvedData, isLoading: loadingResolved } = useWorkerTasks('Resolved');

  const activeTasks = activeData?.pages?.flatMap((page) => page?.data?.tasks || []) || [];
  const resolvedTasks = resolvedData?.pages?.flatMap((page) => page?.data?.tasks || []) || [];
  const taskData = [...activeTasks, ...resolvedTasks].find((t: any) => t._id === ticketId);

  // Mutation to complete task
  const { mutate: completeTask, isPending } = useCompleteTask(() => navigation.goBack());

  if ((loadingActive || loadingResolved) && !taskData) {
    return (
      <View style={styles.container}>
        <StatusBar
          barStyle={isDarkMode ? 'light-content' : 'dark-content'}
          backgroundColor={theme.surface}
        />
        <CollapsibleHeader
          title="Task Overview"
          onBack={() => navigation.goBack()}
          translateY={translateY}
        />
        <SkeletonList
          count={3}
          containerStyle={{ paddingTop: contentTopPadding, paddingHorizontal: 18 }}
        />
      </View>
    );
  }

  if (!taskData) {
    return (
      <View style={styles.container}>
        <CollapsibleHeader
          title="Task Overview"
          onBack={() => navigation.goBack()}
          translateY={translateY}
        />
        <View style={[styles.emptyCard, { marginTop: contentTopPadding, marginHorizontal: 18 }]}>
          <MaterialCommunityIcons name="alert-circle-outline" size={38} color={theme.iconMuted} />
          <Text style={styles.emptyTitle}>Task details unavailable</Text>
          <Text style={styles.emptySub}>Please go back and refresh your task list.</Text>
        </View>
      </View>
    );
  }

  const isCompleted = taskData.status === 'Resolved';
  const isVideo =
    taskData.mediaUrl &&
    (taskData.mediaUrl.includes('.mp4') || taskData.mediaUrl.includes('.mov'));

  const statusMeta = isCompleted
    ? { label: 'Resolved', color: theme.semantic.success, bg: theme.semantic.successLight }
    : taskData.status === 'Pending'
    ? { label: 'Assigned', color: theme.semantic.warning, bg: theme.semantic.warningLight }
    : { label: taskData.status, color: theme.semantic.info, bg: theme.semantic.infoLight };

  const residentAddress = [
    taskData.createdBy?.tower ? `Tower ${taskData.createdBy.tower}` : null,
    taskData.createdBy?.floor ? `Floor ${taskData.createdBy.floor}` : null,
    `Flat ${taskData.createdBy?.flatNo || 'N/A'}`,
  ]
    .filter(Boolean)
    .join(', ');

  const handleCompleteJob = () => {
    if (!workerNoteForAdmin.trim() || !workerNoteForResident.trim()) {
      Alert.alert(
        'Incomplete Details',
        'Please add both internal (Admin) and external (Resident) completion notes before closing this ticket.'
      );
      return;
    }

    completeTask({
      ticketId,
      workerNoteForAdmin: workerNoteForAdmin.trim(),
      workerNoteForResident: workerNoteForResident.trim(),
    });
  };

  return (
    <View style={styles.container}>
      <StatusBar
        barStyle={isDarkMode ? 'light-content' : 'dark-content'}
        backgroundColor={theme.surface}
      />

      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        style={{ flex: 1 }}
      >
        <CollapsibleHeader
          title="Task Overview"
          subtitle={`#${taskData._id.slice(-6).toUpperCase()}${
            taskData.category ? ` • ${taskData.category}` : ''
          }`}
          onBack={() => !isPending && navigation.goBack()}
          translateY={translateY}
          rightElement={
            <View style={[styles.headerStatusBadge, { backgroundColor: statusMeta.bg }]}>
              <View style={[styles.statusDot, { backgroundColor: statusMeta.color }]} />
              <Text style={[styles.headerStatusText, { color: statusMeta.color }]}>
                {statusMeta.label}
              </Text>
            </View>
          }
        />

        <Animated.ScrollView
          onScroll={scrollHandler}
          scrollEventThrottle={16}
          contentContainerStyle={[styles.scrollContent, { paddingTop: contentTopPadding }]}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
        >
          {/* Issue Details Card */}
          <Animated.View entering={FadeInDown.duration(320)} style={styles.card}>
            <View style={styles.cardHeader}>
              <Text style={styles.ticketId}>#{taskData._id.slice(-6).toUpperCase()}</Text>
              <View style={styles.timeBadge}>
                <MaterialCommunityIcons name="clock-outline" size={13} color={theme.primary} />
                <Text style={styles.timeText}>
                  {new Date(taskData.updatedAt || taskData.createdAt).toLocaleString([], {
                    month: 'short',
                    day: 'numeric',
                    hour: '2-digit',
                    minute: '2-digit',
                  })}
                </Text>
              </View>
            </View>

            <Text style={styles.title}>{taskData.title}</Text>
            <Text style={styles.description}>{taskData.description}</Text>

            {/* ATTACHED MEDIA SECTION */}
            {taskData.mediaUrl ? (
              <View style={styles.mediaSection}>
                <Text style={styles.subSectionLabel}>Attached Media</Text>
                <TouchableOpacity
                  activeOpacity={0.85}
                  onPress={() => setMediaModalVisible(true)}
                  style={styles.mediaWrapper}
                >
                  <Image
                    source={{
                      uri: taskData.mediaUrl.replace('.mp4', '.jpg').replace('.mov', '.jpg'),
                    }}
                    style={styles.mediaThumbnail}
                    resizeMode="cover"
                  />
                  {isVideo ? (
                    <View style={styles.playIconOverlay}>
                      <MaterialCommunityIcons name="play" size={30} color="#FFFFFF" />
                    </View>
                  ) : (
                    <View style={styles.expandBadge}>
                      <MaterialCommunityIcons name="arrow-expand" size={14} color="#FFFFFF" />
                      <Text style={styles.expandText}>View</Text>
                    </View>
                  )}
                </TouchableOpacity>
              </View>
            ) : null}

            {/* ADMIN INSTRUCTIONS VIEWER */}
            {taskData.adminNoteForWorker ? (
              <View style={styles.instructionBox}>
                <View style={styles.instructionHeader}>
                  <MaterialCommunityIcons
                    name="shield-alert-outline"
                    size={17}
                    color={theme.primary}
                    style={{ marginRight: 6 }}
                  />
                  <Text style={styles.instructionLabel}>Admin Instructions</Text>
                </View>
                <Text style={styles.instructionText}>{taskData.adminNoteForWorker}</Text>
              </View>
            ) : null}

            <View style={styles.divider} />

            <Text style={styles.subSectionLabel}>Resident Details</Text>
            <View style={styles.residentInfo}>
              <View style={styles.residentIconBox}>
                <MaterialCommunityIcons
                  name="map-marker-radius-outline"
                  size={24}
                  color={theme.primary}
                />
              </View>
              <View style={styles.residentDetails}>
                <Text style={styles.residentName}>
                  {taskData.createdBy?.name || 'Resident'}
                </Text>
                <Text style={styles.residentFlat}>{residentAddress}</Text>
              </View>
            </View>
          </Animated.View>

          {/* Action Center Card */}
          <Animated.View entering={FadeInDown.delay(80).duration(320)}>
            <Text style={styles.sectionLabel}>
              {isCompleted ? 'Completion Report' : 'Action Center'}
            </Text>

            <View style={styles.actionCard}>
              {isCompleted ? (
                <View>
                  <View style={styles.resolvedBadgeBox}>
                    <MaterialCommunityIcons
                      name="check-decagram"
                      size={22}
                      color={theme.semantic.success}
                    />
                    <Text style={styles.resolvedBadgeText}>Job Completed Successfully</Text>
                  </View>

                  <Text style={styles.inputLabel}>Internal Note (For Admin)</Text>
                  <View style={styles.readOnlyBox}>
                    <Text style={styles.readOnlyText}>
                      {taskData.workerNoteForAdmin || 'No note provided.'}
                    </Text>
                  </View>

                  <Text style={[styles.inputLabel, { marginTop: 14 }]}>
                    Public Update (For Resident)
                  </Text>
                  <View style={[styles.readOnlyBox, { marginBottom: 0 }]}>
                    <Text style={styles.readOnlyText}>
                      {taskData.workerNoteForResident || 'No note provided.'}
                    </Text>
                  </View>
                </View>
              ) : (
                <>
                  <Text style={styles.inputLabel}>Internal Note (For Admin) *</Text>
                  <TextInput
                    style={[
                      styles.textArea,
                      focusedField === 'admin' && { borderColor: theme.primary, borderWidth: 1.5 },
                    ]}
                    placeholder="e.g. Changed the O-ring, need to order more supplies..."
                    placeholderTextColor={theme.textMuted}
                    multiline
                    textAlignVertical="top"
                    value={workerNoteForAdmin}
                    onChangeText={setWorkerNoteForAdmin}
                    onFocus={() => setFocusedField('admin')}
                    onBlur={() => setFocusedField(null)}
                    editable={!isPending}
                  />

                  <Text style={styles.inputLabel}>Public Update (For Resident) *</Text>
                  <TextInput
                    style={[
                      styles.textArea,
                      { marginBottom: 20 },
                      focusedField === 'resident' && {
                        borderColor: theme.primary,
                        borderWidth: 1.5,
                      },
                    ]}
                    placeholder="e.g. The leak is fixed and water is turned back on."
                    placeholderTextColor={theme.textMuted}
                    multiline
                    textAlignVertical="top"
                    value={workerNoteForResident}
                    onChangeText={setWorkerNoteForResident}
                    onFocus={() => setFocusedField('resident')}
                    onBlur={() => setFocusedField(null)}
                    editable={!isPending}
                  />

                  <TouchableOpacity
                    activeOpacity={0.85}
                    style={[styles.completeBtn, isPending && { opacity: 0.7 }]}
                    onPress={handleCompleteJob}
                    disabled={isPending}
                  >
                    {isPending ? (
                      <ActivityIndicator color="#FFFFFF" />
                    ) : (
                      <>
                        <MaterialCommunityIcons
                          name="check-circle-outline"
                          size={21}
                          color="#FFFFFF"
                          style={{ marginRight: 8 }}
                        />
                        <Text style={styles.completeBtnText}>MARK AS COMPLETED</Text>
                      </>
                    )}
                  </TouchableOpacity>
                </>
              )}
            </View>
          </Animated.View>
        </Animated.ScrollView>

        {/* MEDIA MODAL VIEWER */}
        <Modal
          visible={mediaModalVisible}
          transparent
          animationType="fade"
          onRequestClose={() => setMediaModalVisible(false)}
        >
          <View style={styles.mediaModalContainer}>
            <TouchableOpacity
              style={[styles.mediaModalCloseBtn, { top: Math.max(insets.top + 10, 24) }]}
              onPress={() => setMediaModalVisible(false)}
            >
              <MaterialCommunityIcons name="close-circle" size={36} color="#FFFFFF" />
            </TouchableOpacity>
            <View style={styles.mediaModalCenter}>
              {isVideo ? (
                <Video
                  source={{ uri: taskData.mediaUrl }}
                  style={{ width: '100%', height: 300 }}
                  controls
                  resizeMode="contain"
                />
              ) : (
                <Image
                  source={{ uri: taskData.mediaUrl }}
                  style={{ width: '100%', height: '80%' }}
                  resizeMode="contain"
                />
              )}
            </View>
          </View>
        </Modal>
      </KeyboardAvoidingView>
    </View>
  );
};

const getStyles = (theme: ThemeColors) => {
  const cardElevation = getCardElevation(theme);

  return StyleSheet.create({
    container: { flex: 1, backgroundColor: theme.background },
    scrollContent: { paddingHorizontal: 18, paddingBottom: 40 },

    headerStatusBadge: {
      flexDirection: 'row',
      alignItems: 'center',
      paddingHorizontal: 9,
      paddingVertical: 4.5,
      borderRadius: 8,
      gap: 5,
    },
    statusDot: {
      width: 6,
      height: 6,
      borderRadius: 3,
    },
    headerStatusText: {
      fontSize: 11,
      fontWeight: '800',
      textTransform: 'uppercase',
    },

    card: {
      ...cardElevation,
      padding: 18,
      borderRadius: 18,
      marginBottom: 18,
    },
    cardHeader: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      marginBottom: 10,
    },
    ticketId: { fontSize: 13, fontWeight: '800', color: theme.primary, letterSpacing: 0.4 },
    timeBadge: {
      flexDirection: 'row',
      alignItems: 'center',
      backgroundColor: theme.primaryLight,
      paddingHorizontal: 8,
      paddingVertical: 4,
      borderRadius: 7,
    },
    timeText: { color: theme.primary, fontSize: 11.5, fontWeight: '700', marginLeft: 4 },
    title: {
      fontSize: 19,
      fontWeight: '800',
      color: theme.textMain,
      marginBottom: 8,
      lineHeight: 25,
    },
    description: { fontSize: 14.5, color: theme.textMuted, lineHeight: 22 },

    mediaSection: { marginTop: 18 },
    subSectionLabel: {
      fontSize: 11.5,
      fontWeight: '700',
      color: theme.textMuted,
      textTransform: 'uppercase',
      letterSpacing: 0.6,
      marginBottom: 8,
    },
    mediaWrapper: {
      borderRadius: 14,
      overflow: 'hidden',
      borderWidth: 1,
      borderColor: theme.cardBorder,
    },
    mediaThumbnail: {
      width: '100%',
      height: 205,
      backgroundColor: theme.border,
    },
    playIconOverlay: {
      position: 'absolute',
      top: '38%',
      left: '42%',
      backgroundColor: 'rgba(15, 23, 42, 0.72)',
      padding: 12,
      borderRadius: 50,
    },
    expandBadge: {
      position: 'absolute',
      bottom: 10,
      right: 10,
      flexDirection: 'row',
      alignItems: 'center',
      backgroundColor: 'rgba(15, 23, 42, 0.75)',
      paddingHorizontal: 10,
      paddingVertical: 5,
      borderRadius: 16,
      gap: 4,
    },
    expandText: { color: '#FFFFFF', fontSize: 11.5, fontWeight: '700' },

    instructionBox: {
      marginTop: 16,
      backgroundColor: theme.primaryLight,
      padding: 14,
      borderRadius: 12,
      borderWidth: 1,
      borderColor: theme.primary + '35',
    },
    instructionHeader: {
      flexDirection: 'row',
      alignItems: 'center',
      marginBottom: 5,
    },
    instructionLabel: {
      fontWeight: '800',
      color: theme.primary,
      fontSize: 12,
      textTransform: 'uppercase',
      letterSpacing: 0.4,
    },
    instructionText: { color: theme.textMain, fontSize: 14, lineHeight: 20 },

    divider: { height: 1, backgroundColor: theme.border, marginVertical: 16 },
    residentInfo: { flexDirection: 'row', alignItems: 'center' },
    residentIconBox: {
      width: 44,
      height: 44,
      borderRadius: 13,
      backgroundColor: theme.primaryLight,
      alignItems: 'center',
      justifyContent: 'center',
    },
    residentDetails: { flex: 1, marginLeft: 12 },
    residentName: { fontSize: 15.5, fontWeight: '700', color: theme.textMain },
    residentFlat: { fontSize: 13, color: theme.textMuted, marginTop: 2, fontWeight: '500' },

    sectionLabel: {
      fontSize: 12,
      fontWeight: '700',
      color: theme.textMuted,
      textTransform: 'uppercase',
      letterSpacing: 0.8,
      marginBottom: 10,
      marginLeft: 4,
    },
    actionCard: {
      ...cardElevation,
      padding: 18,
      borderRadius: 18,
    },

    inputLabel: {
      fontSize: 12.5,
      fontWeight: '700',
      color: theme.textMuted,
      marginBottom: 7,
      marginLeft: 2,
    },
    textArea: {
      backgroundColor: theme.background,
      padding: 14,
      borderRadius: 12,
      borderWidth: 1,
      borderColor: theme.border,
      fontSize: 14.5,
      color: theme.textMain,
      minHeight: 88,
      marginBottom: 16,
    },

    completeBtn: {
      flexDirection: 'row',
      backgroundColor: theme.semantic.success,
      paddingVertical: 16,
      borderRadius: 14,
      alignItems: 'center',
      justifyContent: 'center',
      shadowColor: theme.semantic.success,
      shadowOffset: { width: 0, height: 4 },
      shadowOpacity: 0.28,
      shadowRadius: 8,
      elevation: 4,
    },
    completeBtnText: { color: '#FFFFFF', fontSize: 15, fontWeight: '800', letterSpacing: 0.6 },

    // Read-Only Completed State
    resolvedBadgeBox: {
      flexDirection: 'row',
      alignItems: 'center',
      backgroundColor: theme.semantic.successLight,
      padding: 13,
      borderRadius: 12,
      marginBottom: 18,
      borderWidth: 1,
      borderColor: theme.semantic.success + '45',
    },
    resolvedBadgeText: {
      color: theme.semantic.success,
      fontSize: 14.5,
      fontWeight: '800',
      marginLeft: 8,
    },
    readOnlyBox: {
      backgroundColor: theme.background,
      padding: 14,
      borderRadius: 12,
      borderWidth: 1,
      borderColor: theme.border,
      marginBottom: 14,
    },
    readOnlyText: { fontSize: 14.5, color: theme.textMain, lineHeight: 21 },

    // Empty State
    emptyCard: {
      ...cardElevation,
      padding: 28,
      borderRadius: 16,
      alignItems: 'center',
      borderStyle: 'dashed',
    },
    emptyTitle: { fontSize: 15, fontWeight: '700', color: theme.textMain, marginTop: 10 },
    emptySub: { fontSize: 12.5, color: theme.textMuted, textAlign: 'center', marginTop: 4 },

    // Media Modal
    mediaModalContainer: {
      flex: 1,
      backgroundColor: '#000000',
    },
    mediaModalCloseBtn: {
      position: 'absolute',
      right: 20,
      zIndex: 10,
    },
    mediaModalCenter: {
      flex: 1,
      justifyContent: 'center',
    },
  });
};

export default WorkerTaskDetailsScreen;