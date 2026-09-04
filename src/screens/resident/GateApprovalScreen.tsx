// src/screens/resident/GateApprovalScreen.tsx
import React, { useContext, useEffect, useRef, useState } from 'react';
import { 
  View, Text, SafeAreaView, TouchableOpacity, StyleSheet, Animated, 
  ActivityIndicator, Alert, Image, Modal, Platform 
} from 'react-native';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import notifee from '@notifee/react-native'; 
import { ThemeContext } from '../../context/ThemeContext';
import { ThemeColors } from '../../theme/colors';

// Hook for API call
import { useRespondToEntry } from '../../hooks/useVisitor';

const GateApprovalScreen = ({ route, navigation }: any) => {
  const { theme } = useContext(ThemeContext);
  const styles = getStyles(theme);

  const { visitorId, visitorName, visitorType, purpose, vehicleNo, photoUrl } = route.params || { 
    visitorId: 'dummy', visitorName: 'Unknown', visitorType: 'Visitor', purpose: '', vehicleNo: '', photoUrl: null 
  };

  const [isImageModalVisible, setImageModalVisible] = useState(false);

  const { mutate: respondToEntry, isPending } = useRespondToEntry(() => {
    navigation.goBack(); 
  });

  // Pulse Animation for Background Glow
  const pulseAnim = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    Animated.loop(
      Animated.sequence([
        Animated.timing(pulseAnim, { toValue: 1.15, duration: 1000, useNativeDriver: true }),
        Animated.timing(pulseAnim, { toValue: 1, duration: 1000, useNativeDriver: true })
      ])
    ).start();
  }, [pulseAnim]);

  const handleResponse = async (status: 'Approved' | 'Denied') => {
    try {
      await notifee.cancelAllNotifications();
    } catch (error) {
      console.log('Error clearing notification:', error);
    }

    if (visitorId === 'dummy') {
      Alert.alert('Test Mode', `You successfully ${status.toLowerCase()} the visitor.`);
      navigation.goBack();
      return;
    }
    respondToEntry({ visitorId, status });
  };

  // 🔥 CONFIRMATION DIALOG LOGIC
  const confirmAction = (status: 'Approved' | 'Denied') => {
    Alert.alert(
      status === 'Approved' ? 'Allow Entry?' : 'Deny Entry?',
      `Are you sure you want to ${status === 'Approved' ? 'approve' : 'reject'} this visitor?`,
      [
        { text: 'Cancel', style: 'cancel' },
        { 
          text: `Yes, ${status === 'Approved' ? 'Approve' : 'Reject'}`, 
          style: status === 'Denied' ? 'destructive' : 'default',
          onPress: () => handleResponse(status) 
        }
      ]
    );
  };

  // Helper to format multiple names if passed
  const formatDisplayNames = (nameStr: string) => {
    if (!nameStr) return 'Unknown';
    const nameArr = nameStr.split(',').map(n => n.trim());
    if (nameArr.length > 2) {
      return `${nameArr.slice(0, 2).join(', ')} & ${nameArr.length - 2} more`;
    }
    return nameStr;
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.content}>
        
        {/* Top Header Label */}
        <View style={styles.topLabelContainer}>
          <MaterialCommunityIcons name="shield-alert-outline" size={20} color={theme.primaryLight} style={{ marginRight: 8 }} />
          <Text style={styles.topLabelText}>SECURITY GATE ALERT</Text>
        </View>

        {/* Visitor Image Section */}
        <View style={styles.imageSection}>
          <Animated.View style={[styles.pulseBg, { transform: [{ scale: pulseAnim }] }]} />
          
          <View style={styles.imageWrapper}>
            {photoUrl ? (
              <TouchableOpacity 
                activeOpacity={0.9} 
                onPress={() => setImageModalVisible(true)}
                style={{ width: '100%', height: '100%' }}
              >
                <Image 
                  source={{ uri: photoUrl }} 
                  style={styles.visitorImage} 
                  resizeMode="cover"
                />
                {/* Expand Icon Symbol */}
                <View style={styles.expandIconBox}>
                  <MaterialCommunityIcons name="fullscreen" size={24} color="#FFF" />
                </View>
              </TouchableOpacity>
            ) : (
              <View style={styles.placeholderIconBox}>
                <MaterialCommunityIcons 
                  name={visitorType === 'Delivery' ? 'bike' : visitorType === 'Cab' ? 'car' : 'account-tie'} 
                  size={80} 
                  color="#FFF" 
                />
                <Text style={styles.noPhotoText}>No Photo</Text>
              </View>
            )}
          </View>
        </View>

        {/* Visitor Details Section */}
        <View style={styles.detailsSection}>
          <Text style={styles.visitorName} numberOfLines={2} adjustsFontSizeToFit>
            {formatDisplayNames(visitorName)}
          </Text>
          
          <View style={styles.badgeContainer}>
            <View style={styles.badge}>
              <MaterialCommunityIcons 
                name={visitorType === 'Delivery' ? 'package-variant' : visitorType === 'Cab' ? 'taxi' : 'account-group'} 
                size={16} color={theme.primaryLight} style={{ marginRight: 6 }} 
              />
              <Text style={styles.badgeText}>{visitorType}</Text>
            </View>
          </View>

          {purpose ? (
            <Text style={styles.purposeText}>"{purpose}"</Text>
          ) : null}

          {vehicleNo ? (
            <View style={styles.vehicleBox}>
              <MaterialCommunityIcons name="car-info" size={18} color="#D1D5DB" style={{ marginRight: 6 }} />
              <Text style={styles.vehicleText}>{vehicleNo}</Text>
            </View>
          ) : null}

          <View style={styles.waitingContainer}>
            <ActivityIndicator size="small" color="#9CA3AF" style={{ marginRight: 8 }} />
            <Text style={styles.waitingText}>Waiting at the main gate...</Text>
          </View>
        </View>

        {/* Action Buttons */}
        <View style={styles.actionSection}>
          {isPending ? (
            <View style={styles.loadingContainer}>
              <ActivityIndicator size="large" color={theme.primaryLight} />
              <Text style={styles.loadingText}>Processing...</Text>
            </View>
          ) : (
            <>
              <TouchableOpacity 
                style={[styles.actionBtn, styles.denyBtn]} 
                activeOpacity={0.8}
                onPress={() => confirmAction('Denied')}
              >
                <MaterialCommunityIcons name="close-circle" size={24} color="#FFF" />
                <Text style={styles.btnText}>REJECT</Text>
              </TouchableOpacity>

              <TouchableOpacity 
                style={[styles.actionBtn, styles.approveBtn]} 
                activeOpacity={0.8}
                onPress={() => confirmAction('Approved')}
              >
                <MaterialCommunityIcons name="check-circle" size={24} color="#FFF" />
                <Text style={styles.btnText}>APPROVE</Text>
              </TouchableOpacity>
            </>
          )}
        </View>

      </View>

      {/* Full Screen Image Viewer Modal */}
      {photoUrl && (
        <Modal 
          visible={isImageModalVisible} 
          transparent={true} 
          animationType="fade" 
          onRequestClose={() => setImageModalVisible(false)}
        >
          <SafeAreaView style={styles.modalBg}>
            <TouchableOpacity 
              style={styles.closeModalBtn} 
              onPress={() => setImageModalVisible(false)}
            >
              <MaterialCommunityIcons name="close-circle" size={40} color="#FFF" />
            </TouchableOpacity>
            <View style={styles.modalImageContainer}>
              <Image 
                source={{ uri: photoUrl }} 
                style={{ width: '100%', height: '80%' }} 
                resizeMode="contain" 
              />
            </View>
          </SafeAreaView>
        </Modal>
      )}

    </SafeAreaView>
  );
};

const getStyles = (theme: ThemeColors) => StyleSheet.create({
  container: { flex: 1, backgroundColor: '#0B1120' }, // Dark premium background
  content: { flex: 1, justifyContent: 'space-between', paddingHorizontal: 24, paddingTop: Platform.OS === 'ios' ? 60 : 40, paddingBottom: 40 },
  
  // Top Alert Label
  topLabelContainer: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', backgroundColor: theme.primaryLight + '20', alignSelf: 'center', paddingHorizontal: 16, paddingVertical: 8, borderRadius: 20, borderWidth: 1, borderColor: theme.primaryLight + '50' },
  topLabelText: { fontSize: 13, fontWeight: '800', color: theme.primaryLight, letterSpacing: 1 },

  // Image Section
  imageSection: { alignItems: 'center', marginTop: 30, justifyContent: 'center' },
  pulseBg: { position: 'absolute', width: 250, height: 250, borderRadius: 32, backgroundColor: theme.primary, opacity: 0.25 },
  
  // 🔥 UPDATED: Larger Square Image
  imageWrapper: { 
    width: 220, height: 220, 
    borderRadius: 24, 
    backgroundColor: theme.primary, 
    elevation: 20, shadowColor: theme.primary, shadowOpacity: 0.6, shadowRadius: 25, shadowOffset: { width: 0, height: 10 }, 
    borderWidth: 2, borderColor: theme.primaryLight + '80',
    overflow: 'hidden'
  },
  visitorImage: { width: '100%', height: '100%', borderRadius: 22 },
  
  // 🔥 UPDATED: Fullscreen Symbol
  expandIconBox: { 
    position: 'absolute', bottom: 10, right: 10, 
    backgroundColor: 'rgba(0,0,0,0.6)', padding: 8, borderRadius: 12,
    borderWidth: 1, borderColor: 'rgba(255,255,255,0.3)'
  },
  
  placeholderIconBox: { flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: theme.primary },
  noPhotoText: { color: '#FFF', marginTop: 10, fontWeight: '600', fontSize: 16, opacity: 0.8 },

  // Details Section
  detailsSection: { alignItems: 'center', marginTop: 20 },
  visitorName: { fontSize: 34, fontWeight: '900', color: '#FFF', textAlign: 'center', marginBottom: 12, lineHeight: 40 },
  
  badgeContainer: { flexDirection: 'row', justifyContent: 'center', marginBottom: 16 },
  badge: { flexDirection: 'row', alignItems: 'center', backgroundColor: theme.primaryLight + '15', paddingHorizontal: 16, paddingVertical: 8, borderRadius: 20, borderWidth: 1, borderColor: theme.primaryLight + '40' },
  badgeText: { color: theme.primaryLight, fontSize: 15, fontWeight: 'bold', textTransform: 'uppercase', letterSpacing: 1 },
  
  purposeText: { fontSize: 18, color: '#E5E7EB', marginBottom: 16, fontStyle: 'italic', textAlign: 'center', paddingHorizontal: 20, fontWeight: '500' },
  
  vehicleBox: { flexDirection: 'row', alignItems: 'center', backgroundColor: 'rgba(255,255,255,0.1)', paddingHorizontal: 16, paddingVertical: 8, borderRadius: 12, marginBottom: 16 },
  vehicleText: { fontSize: 16, color: '#FFF', fontWeight: '700', letterSpacing: 1 },
  
  waitingContainer: { flexDirection: 'row', alignItems: 'center', marginTop: 10 },
  waitingText: { fontSize: 15, color: '#9CA3AF', fontStyle: 'italic', fontWeight: '500' },
  
  // 🔥 UPDATED: Action Buttons (Modern Pills)
  actionSection: { flexDirection: 'row', justifyContent: 'space-between', width: '100%', marginTop: 20 },
  actionBtn: { 
    flex: 1, flexDirection: 'row', height: 60, borderRadius: 16, 
    alignItems: 'center', justifyContent: 'center', 
    elevation: 8, shadowOpacity: 0.4, shadowRadius: 10, shadowOffset: { width: 0, height: 5 } 
  },
  denyBtn: { backgroundColor: '#EF4444', shadowColor: '#EF4444', marginRight: 10 },
  approveBtn: { backgroundColor: '#10B981', shadowColor: '#10B981', marginLeft: 10 },
  btnText: { color: '#FFF', fontSize: 16, fontWeight: '800', marginLeft: 8, letterSpacing: 1 },

  loadingContainer: { flex: 1, alignItems: 'center', justifyContent: 'center', height: 60 },
  loadingText: { color: theme.primaryLight, marginTop: 8, fontWeight: '600', fontSize: 15 },

  // Modal Styles
  modalBg: { flex: 1, backgroundColor: 'rgba(0,0,0,0.95)' },
  closeModalBtn: { position: 'absolute', top: Platform.OS === 'ios' ? 60 : 40, right: 24, zIndex: 10, backgroundColor: 'rgba(0,0,0,0.5)', borderRadius: 20 },
  modalImageContainer: { flex: 1, justifyContent: 'center', alignItems: 'center' }
});

export default GateApprovalScreen;