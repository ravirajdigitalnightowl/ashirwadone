import { StyleSheet, Platform } from 'react-native';
import { ThemeColors } from '../../../theme/colors';

export const getStyles = (theme: ThemeColors) => StyleSheet.create({
  container: { flex: 1, backgroundColor: theme.background },
  
  // ==========================================
  // HEADER SECTION
  // ==========================================
  header: {
    paddingHorizontal: 24,
    paddingTop: Platform.OS === 'ios' ? 20 : 40, // 🔥 Match MyVisitors padding
    paddingBottom: 20,
    backgroundColor: theme.surface,              // 🔥 Match MyVisitors background
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center'
  },
  headerTextContainer: { 
    flex: 1, 
    marginRight: 16 
  },
  greeting: { 
    fontSize: 26,            // 🔥 Match MyVisitors Title Size
    fontWeight: '800', 
    color: theme.textMain, 
    // 🔥 Yahan se lineHeight aur baki saari restricting properties hata di hain
  },
  subtitle: { fontSize: 14, color: theme.textMuted, marginTop: 4, fontWeight: '600' },
  profileBtn: { padding: 4 },
  
  scrollContent: { paddingHorizontal: 20, paddingBottom: 100 },
  
  // ==========================================
  // ALERT STRIP
  // ==========================================
  alertStrip: {
    flexDirection: 'row', alignItems: 'center', backgroundColor: '#10B98115',
    padding: 14, borderRadius: 12, marginBottom: 24, borderWidth: 1, borderColor: '#10B98130'
  },
  alertText: { marginLeft: 8, fontSize: 14, fontWeight: '600', color: '#059669' },

  sectionTitle: { fontSize: 16, fontWeight: '700', color: theme.textMain, marginBottom: 16 },
  
  // ==========================================
  // QUICK ACTION GRID
  // ==========================================
  gridContainer: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', marginBottom: 24 },
  gridItem: { width: '48%', marginBottom: 16 },
  actionCard: {
    backgroundColor: theme.surface, padding: 16, borderRadius: 16, alignItems: 'center',
    shadowColor: theme.shadow, shadowOffset: { width: 0, height: 4 },
    shadowOpacity: theme.mode === 'dark' ? 0.2 : 0.04, shadowRadius: 8, elevation: 2, borderWidth: 1, borderColor: theme.border
  },
  iconWrapper: { width: 56, height: 56, borderRadius: 16, alignItems: 'center', justifyContent: 'center', marginBottom: 12 },
  actionTitle: { fontSize: 13, fontWeight: '700', color: theme.textMain, textAlign: 'center' },

  // ==========================================
  // SKELETON & EMPTY STATES
  // ==========================================
  skeletonCard: { padding: 20, borderRadius: 16, marginBottom: 16 },
  skeletonLine: { height: 16, borderRadius: 8 },
  emptyStateCard: {
    backgroundColor: theme.surface, padding: 30, borderRadius: 16, alignItems: 'center',
    borderWidth: 1, borderColor: theme.border, borderStyle: 'dashed'
  },
  emptyStateText: { marginTop: 8, fontSize: 14, color: theme.textMuted, fontWeight: '600' },

  // ==========================================
  // 🔥 NEW: ACTIVE VISITOR CARD
  // ==========================================
  activeVisitorCard: {
    backgroundColor: theme.surface, padding: 20, borderRadius: 16, marginBottom: 24,
    borderWidth: 2, borderColor: theme.primary + '50', elevation: 4,
    shadowColor: theme.primary, shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.1, shadowRadius: 8
  },
  activeVisitorHeader: { flexDirection: 'row', alignItems: 'center', marginBottom: 8 },
  pulseDot: { width: 10, height: 10, borderRadius: 5, marginRight: 8 },
  activeVisitorTitle: { fontSize: 13, fontWeight: '700', color: theme.textMuted, textTransform: 'uppercase' },
  visitorName: { fontSize: 24, fontWeight: '800', color: theme.textMain, marginBottom: 4 },
  visitorType: { fontSize: 14, color: theme.textMuted, fontWeight: '500' },
  passcodeBox: { flexDirection: 'row', alignItems: 'center', backgroundColor: theme.primaryLight + '30', paddingHorizontal: 12, paddingVertical: 6, borderRadius: 8, marginTop: 12, alignSelf: 'flex-start', borderWidth: 1, borderColor: theme.primary, borderStyle: 'dashed' },
  passcodeLabel: { fontSize: 11, color: theme.primary, fontWeight: 'bold', marginRight: 8 },
  passcodeText: { fontSize: 18, color: theme.primary, fontWeight: '900', letterSpacing: 2 },
  
  // 🔥 NAYE STYLES YAHAN HAIN (Approve/Deny Buttons ke liye)
  visitorActionRow: { flexDirection: 'row', marginTop: 16, justifyContent: 'space-between' },
  visitorActionBtn: { flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', paddingVertical: 12, borderRadius: 12, borderWidth: 1.5 },
  denyBtn: { borderColor: '#EF4444', backgroundColor: '#EF444410', marginRight: 8 },
  approveBtn: { borderColor: '#10B981', backgroundColor: '#10B981', marginLeft: 8 },
  visitorActionText: { fontSize: 14, fontWeight: '800', marginLeft: 6, letterSpacing: 0.5 },

  // ==========================================
  // 🔥 NEW: NOTICES & TICKETS SNIPPETS
  // ==========================================
  noticeSnippetCard: {
    backgroundColor: theme.surface, padding: 16, borderRadius: 16, marginRight: 12,
    width: 240, borderWidth: 1, borderColor: theme.border, elevation: 1
  },
  noticeBadge: { paddingHorizontal: 8, paddingVertical: 4, borderRadius: 6, alignSelf: 'flex-start', marginBottom: 8 },
  noticeBadgeText: { fontSize: 10, fontWeight: 'bold', textTransform: 'uppercase' },
  noticeSnippetTitle: { fontSize: 15, fontWeight: '700', color: theme.textMain, marginBottom: 4 },
  noticeSnippetDesc: { fontSize: 12, color: theme.textMuted, lineHeight: 18 },

  ticketSnippet: {
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
    backgroundColor: theme.surface, padding: 16, borderRadius: 12, marginBottom: 12,
    borderWidth: 1, borderColor: theme.border
  },
  ticketSnippetTitle: { fontSize: 15, fontWeight: '600', color: theme.textMain, marginBottom: 4 },
  
  // Status badge for recent tickets list
  statusBadge: { paddingHorizontal: 8, paddingVertical: 4, borderRadius: 6 } 
});