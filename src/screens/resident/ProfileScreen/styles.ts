import { StyleSheet } from 'react-native';
import { ThemeColors, getCardElevation } from '../../../theme/colors';

export const getStyles = (theme: ThemeColors) => {
  const cardElevation = getCardElevation(theme);

  return StyleSheet.create({
    container: { flex: 1, backgroundColor: theme.background },
    scrollContent: { paddingHorizontal: 18, paddingBottom: 40 },

    profileCard: {
      ...cardElevation,
      alignItems: 'center',
      padding: 20,
      borderRadius: 20,
      marginBottom: 18,
    },
    avatarContainer: {
      width: 84,
      height: 84,
      borderRadius: 26,
      backgroundColor: theme.primaryLight,
      alignItems: 'center',
      justifyContent: 'center',
      marginBottom: 12,
      borderWidth: 1.5,
      borderColor: theme.primary + '50',
    },
    avatarText: { fontSize: 30, fontWeight: '800', color: theme.primary },
    userName: { fontSize: 21, fontWeight: '800', color: theme.textMain, marginBottom: 3 },
    societyName: {
      fontSize: 13.5,
      color: theme.textMuted,
      marginBottom: 10,
      fontWeight: '500',
    },
    flatBadge: {
      flexDirection: 'row',
      alignItems: 'center',
      backgroundColor: theme.primaryLight,
      paddingHorizontal: 13,
      paddingVertical: 5,
      borderRadius: 20,
      gap: 6,
    },
    flatDetails: {
      fontSize: 12.5,
      color: theme.primary,
      fontWeight: '700',
    },

    contactCard: {
      width: '100%',
      backgroundColor: theme.background,
      borderRadius: 14,
      padding: 12,
      borderWidth: 1,
      borderColor: theme.border,
      marginTop: 16,
    },
    contactRow: {
      flexDirection: 'row',
      alignItems: 'center',
      paddingVertical: 2,
    },
    contactIconBox: {
      width: 30,
      height: 30,
      borderRadius: 8,
      backgroundColor: theme.primaryLight,
      alignItems: 'center',
      justifyContent: 'center',
      marginRight: 10,
    },
    contactText: {
      fontSize: 14,
      color: theme.textMain,
      fontWeight: '600',
      flex: 1,
    },
    contactDivider: {
      height: 1,
      backgroundColor: theme.border,
      marginVertical: 9,
      marginLeft: 40,
    },

    sectionTitle: {
      fontSize: 12,
      fontWeight: '700',
      color: theme.textMuted,
      textTransform: 'uppercase',
      letterSpacing: 0.8,
      marginBottom: 8,
      marginTop: 6,
      marginLeft: 4,
    },

    menuGroup: {
      ...cardElevation,
      borderRadius: 16,
      overflow: 'hidden',
      marginBottom: 16,
    },
    menuItem: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      paddingVertical: 14,
      paddingHorizontal: 15,
    },
    menuItemLeft: { flexDirection: 'row', alignItems: 'center', flex: 1, paddingRight: 10 },
    menuIcon: {
      width: 38,
      height: 38,
      borderRadius: 11,
      backgroundColor: theme.primaryLight,
      alignItems: 'center',
      justifyContent: 'center',
      marginRight: 13,
    },
    menuText: { fontSize: 15, fontWeight: '700', color: theme.textMain },
    menuSubText: { fontSize: 12, color: theme.textMuted, marginTop: 1.5 },
    menuDivider: {
      height: 1,
      backgroundColor: theme.border,
      marginLeft: 66,
    },

    logoutText: { color: theme.semantic.danger },
    logoutIconBg: { backgroundColor: theme.semantic.dangerLight },
  });
};