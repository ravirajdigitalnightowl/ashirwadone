import { useEffect, useCallback } from 'react';
import { AppState, DeviceEventEmitter, Alert, Platform, PermissionsAndroid } from 'react-native';
import messaging from '@react-native-firebase/messaging';
import notifee, { EventType } from '@notifee/react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { navigationRef } from '../navigation/navigationRef';

let pendingNotificationData: any = null;

export const useNotificationHandler = (
  userRole: string | null,
  handleSilentEvent: (type: string) => void
) => {
  // Single helper for navigation (no duplicate switch-case)
  const navigateByData = useCallback((data: any) => {
    if (!data?.type) return;

    switch (data.type) {
      case 'GATE_APPROVAL':
        navigationRef.navigate('GateApprovalScreen', {
          visitorId: data.visitorId,
          visitorName: data.visitorName,
          visitorType: data.visitorType,
          purpose: data.purpose,
          vehicleNo: data.vehicleNo,
          photoUrl: data.photoUrl,
        });
        break;
      case 'NEW_COMPLAINT':
        if (userRole === 'ADMIN') navigationRef.navigate('TicketDetails', { ticketId: data.ticketId });
        break;
      case 'TASK_ASSIGNED':
        if (userRole === 'WORKER') navigationRef.navigate('WorkerTaskDetails', { ticketId: data.ticketId });
        break;
      case 'TICKET_UPDATED':
        if (userRole === 'RESIDENT') navigationRef.navigate('ComplaintDetail', { ticketId: data.ticketId });
        else if (userRole === 'ADMIN') navigationRef.navigate('TicketDetails', { ticketId: data.ticketId });
        break;
    }
  }, [userRole]);

  // NavigationContainer ke onReady par call karne ke liye
  const handleNavigationReady = useCallback(() => {
    if (pendingNotificationData) {
      setTimeout(() => {
        const data = pendingNotificationData;
        pendingNotificationData = null;
        navigateByData(data);
      }, 300);
    }
  }, [navigateByData]);

  useEffect(() => {
    const requestAllPermissions = async () => {
      if (Platform.OS !== 'android') return;
      if (Platform.Version >= 33) {
        try {
          await PermissionsAndroid.request(PermissionsAndroid.PERMISSIONS.POST_NOTIFICATIONS);
        } catch (err) {
          console.warn('Notification permission error', err);
        }
      }
      if (Platform.Version >= 34 && userRole === 'RESIDENT') {
        // @ts-ignore
        const hasFullScreen = await notifee.hasFullScreenIntent();
        if (!hasFullScreen) {
          Alert.alert(
            'Enable Gate Alerts 🚨',
            'To receive gate approval popups directly on your lock screen, please allow "Full Screen Intents" in settings.',
            [
              { text: 'Later', style: 'cancel' },
              // @ts-ignore
              { text: 'Open Settings', onPress: () => notifee.openFullScreenIntentSettings() },
            ]
          );
        }
      }
    };

    if (userRole) requestAllPermissions();

    const handleUniversalNavigation = (data: any) => {
      if (!data?.type) return;
      handleSilentEvent(data.type);

      if (navigationRef.isReady()) {
        navigateByData(data);
      } else {
        pendingNotificationData = data;
      }
    };

    const checkPendingNavigation = async () => {
      try {
        const dataString = await AsyncStorage.getItem('pending_notification_data');
        if (dataString) {
          handleUniversalNavigation(JSON.parse(dataString));
          await AsyncStorage.removeItem('pending_notification_data');
        }
      } catch (e) {
        console.log('Storage read error:', e);
      }
    };

    checkPendingNavigation();

    const appStateSub = AppState.addEventListener('change', state => {
      if (state === 'active') checkPendingNavigation();
    });

    const checkKilledState = async () => {
      const fcmMsg = await messaging().getInitialNotification();
      if (fcmMsg) handleUniversalNavigation(fcmMsg.data);

      const notifeeMsg = await notifee.getInitialNotification();
      if (notifeeMsg?.notification) handleUniversalNavigation(notifeeMsg.notification.data);
    };
    checkKilledState();

    const unsubFCMOpened = messaging().onNotificationOpenedApp(msg => handleUniversalNavigation(msg.data));
    const unsubNotifee = notifee.onForegroundEvent(({ type, detail }) => {
      if (type === EventType.PRESS && detail.notification) {
        handleUniversalNavigation(detail.notification.data);
      }
    });
    const localSub = DeviceEventEmitter.addListener('APP_SILENT_SYNC', data => {
      if (data?.type) handleSilentEvent(data.type);
    });

    const unsubFCMForeground = messaging().onMessage(async remoteMessage => {
      const type = remoteMessage.data?.type as string;
      if (type === 'GATE_UPDATE') {
        Alert.alert(
          remoteMessage.notification?.title || 'Gate Update',
          remoteMessage.notification?.body || "A visitor's status was updated by resident."
        );
        handleSilentEvent(type);
        return;
      }

      const silentTypes = [
        'NEW_COMPLAINT', 'TASK_ASSIGNED', 'TICKET_UPDATED',
        'DASHBOARD_UPDATE', 'WORKER_DUTY_CHANGED', 'VISITOR_EXIT',
        'NEW_VISITOR', 'NEW_POST',
      ];
      if (type && silentTypes.includes(type)) {
        handleSilentEvent(type);
        return;
      }

      handleUniversalNavigation(remoteMessage.data);
    });

    return () => {
      appStateSub.remove();
      unsubFCMOpened();
      unsubNotifee();
      unsubFCMForeground();
      localSub.remove();
    };
  }, [userRole, handleSilentEvent, navigateByData]);

  return { handleNavigationReady };
};