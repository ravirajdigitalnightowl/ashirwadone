import { StyleSheet } from 'react-native';
import { ThemeColors, getCardElevation } from '../../../theme/colors';

export const getStyles = (theme: ThemeColors) => {
  const cardElevation = getCardElevation(theme);

  return StyleSheet.create({
    container: { flex: 1, backgroundColor: theme.background },

    profileBtn: {
      width: 36,
      height: 36,
      borderRadius: 12,
      backgroundColor: theme.primaryLight,
      alignItems: 'center',
      justifyContent: 'center',
      borderWidth: 1,
      borderColor: theme.primary + '35',
    },
    profileInitials: {
      fontSize: 13.5,
      fontWeight: '800',
      color: theme.primary,
    },

    scrollContent: { paddingHorizontal: 18, paddingBottom: 36 },

    // ==========================================
    // ALERT STRIPS
    // ==========================================
    alertStrip: {
      flexDirection: 'row',
      alignItems: 'center',
      backgroundColor: theme.semantic.successLight,
      paddingHorizontal: 14,
      paddingVertical: 12,
      borderRadius: 14,
      marginBottom: 20,
      borderWidth: 1,
      borderColor: theme.semantic.success + '35',
    },
    alertText: {
      marginLeft: 9,
      fontSize: 13.5,
      fontWeight: '700',
      color: theme.semantic.success,
      flex: 1,
    },

    dangerAlertStrip: {
      flexDirection: 'row',
      alignItems: 'center',
      backgroundColor: theme.semantic.dangerLight,
      padding: 14,
      borderRadius: 16,
      marginBottom: 20,
      borderWidth: 1,
      borderColor: theme.semantic.danger + '40',
    },
    dangerIconBox: {
      width: 38,
      height: 38,
      borderRadius: 11,
      backgroundColor: theme.surface,
      alignItems: 'center',
      justifyContent: 'center',
    },
    dangerAlertLabel: {
      fontSize: 11,
      fontWeight: '800',
      color: theme.semantic.danger,
      textTransform: 'uppercase',
      marginBottom: 2,
      letterSpacing: 0.6,
    },
    dangerAlertTitle: {
      fontSize: 14.5,
      color: theme.textMain,
      fontWeight: '700',
      lineHeight: 20,
    },

    sectionHeaderRow: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      marginBottom: 12,
    },
    sectionTitle: {
      fontSize: 12.5,
      fontWeight: '700',
      color: theme.textMuted,
      textTransform: 'uppercase',
      letterSpacing: 0.8,
      marginBottom: 12,
    },
    viewAllText: {
      fontSize: 12.5,
      color: theme.primary,
      fontWeight: '700',
    },

    // ==========================================
    // QUICK ACTION GRID
    // ==========================================
    gridContainer: { marginBottom: 22 },
    featuredActionCard: {
      ...cardElevation,
      width: '100%',
      padding: 14,
      borderRadius: 16,
      marginBottom: 12,
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
    },
    featuredActionLeft: {
      flexDirection: 'row',
      alignItems: 'center',
      flex: 1,
      paddingRight: 8,
    },
    featuredActionTitle: {
      fontSize: 15.5,
      fontWeight: '800',
      color: theme.textMain,
    },
    featuredActionSub: {
      fontSize: 12,
      color: theme.textMuted,
      marginTop: 2,
      fontWeight: '500',
    },

    twoColRow: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      width: '100%',
    },
    halfActionCard: {
      ...cardElevation,
      width: '48%',
      padding: 16,
      borderRadius: 16,
      alignItems: 'center',
    },
    iconWrapper: {
      width: 50,
      height: 50,
      borderRadius: 14,
      alignItems: 'center',
      justifyContent: 'center',
      marginBottom: 10,
    },
    actionTitle: {
      fontSize: 13.5,
      fontWeight: '700',
      color: theme.textMain,
      textAlign: 'center',
    },

    // ==========================================
    // EMPTY STATE
    // ==========================================
    emptyStateCard: {
      ...cardElevation,
      padding: 26,
      borderRadius: 16,
      alignItems: 'center',
      borderStyle: 'dashed',
    },
    emptyStateText: {
      marginTop: 8,
      fontSize: 14.5,
      color: theme.textMain,
      fontWeight: '700',
    },
    emptyStateSub: {
      marginTop: 3,
      fontSize: 12.5,
      color: theme.textMuted,
    },

    // ==========================================
    // ACTIVE VISITOR CARD
    // ==========================================
    activeVisitorCard: {
      ...cardElevation,
      padding: 18,
      borderRadius: 18,
      marginBottom: 20,
      borderWidth: 1.5,
      borderColor: theme.primary + '55',
    },
    activeVisitorHeader: {
      flexDirection: 'row',
      alignItems: 'center',
      marginBottom: 10,
    },
    visitorStatusPill: {
      flexDirection: 'row',
      alignItems: 'center',
      paddingHorizontal: 10,
      paddingVertical: 4,
      borderRadius: 8,
    },
    pulseDot: { width: 8, height: 8, borderRadius: 4, marginRight: 6 },
    activeVisitorTitle: {
      fontSize: 11,
      fontWeight: '800',
      textTransform: 'uppercase',
      letterSpacing: 0.5,
    },
    visitorName: {
      fontSize: 22,
      fontWeight: '800',
      color: theme.textMain,
      marginBottom: 3,
    },
    visitorType: {
      fontSize: 13.5,
      color: theme.textMuted,
      fontWeight: '600',
    },
    passcodeBox: {
      flexDirection: 'row',
      alignItems: 'center',
      backgroundColor: theme.primaryLight,
      paddingHorizontal: 12,
      paddingVertical: 7,
      borderRadius: 10,
      marginTop: 12,
      alignSelf: 'flex-start',
      borderWidth: 1,
      borderColor: theme.primary,
      borderStyle: 'dashed',
    },
    passcodeLabel: {
      fontSize: 11,
      color: theme.primary,
      fontWeight: '800',
      marginRight: 8,
      letterSpacing: 0.5,
    },
    passcodeText: {
      fontSize: 17,
      color: theme.primary,
      fontWeight: '900',
      letterSpacing: 2,
    },

    visitorActionRow: {
      flexDirection: 'row',
      marginTop: 16,
      justifyContent: 'space-between',
    },
    visitorActionBtn: {
      flex: 1,
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      paddingVertical: 12,
      borderRadius: 12,
      borderWidth: 1.5,
    },
    denyBtn: {
      borderColor: theme.semantic.danger + '60',
      backgroundColor: theme.semantic.dangerLight,
      marginRight: 8,
    },
    approveBtn: {
      borderColor: theme.semantic.success,
      backgroundColor: theme.semantic.success,
      marginLeft: 8,
    },
    visitorActionText: {
      fontSize: 13.5,
      fontWeight: '800',
      marginLeft: 6,
      letterSpacing: 0.5,
    },

    // ==========================================
    // NOTICES & TICKETS SNIPPETS
    // ==========================================
    noticeSnippetCard: {
      ...cardElevation,
      padding: 15,
      borderRadius: 16,
      marginRight: 12,
      width: 235,
    },
    noticeCardTop: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      marginBottom: 8,
    },
    noticeBadge: {
      paddingHorizontal: 8,
      paddingVertical: 3.5,
      borderRadius: 6,
    },
    noticeBadgeText: {
      fontSize: 10,
      fontWeight: '800',
      textTransform: 'uppercase',
    },
    noticeDateText: {
      fontSize: 11.5,
      color: theme.textMuted,
      fontWeight: '600',
    },
    noticeSnippetTitle: {
      fontSize: 15,
      fontWeight: '700',
      color: theme.textMain,
      marginBottom: 4,
    },
    noticeSnippetDesc: {
      fontSize: 12.5,
      color: theme.textMuted,
      lineHeight: 18,
    },

    ticketSnippet: {
      ...cardElevation,
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      padding: 15,
      borderRadius: 14,
      marginBottom: 10,
    },
    ticketSnippetTitle: {
      fontSize: 15,
      fontWeight: '700',
      color: theme.textMain,
      marginBottom: 3,
    },
    ticketCategoryText: {
      fontSize: 12,
      color: theme.textMuted,
      fontWeight: '600',
    },

    statusBadge: {
      flexDirection: 'row',
      alignItems: 'center',
      paddingHorizontal: 9,
      paddingVertical: 4,
      borderRadius: 8,
      gap: 5,
    },
    statusDot: {
      width: 6,
      height: 6,
      borderRadius: 3,
    },
    statusText: {
      fontSize: 10.5,
      fontWeight: '800',
      textTransform: 'uppercase',
    },
  });
};