import { useCallback, useEffect } from 'react';
import { DeviceEventEmitter } from 'react-native';
import { useQueryClient } from '@tanstack/react-query';

const debounceTimers = new Map<string, ReturnType<typeof setTimeout>>();
const DEBOUNCE_DELAY = 10000;

export const usePushToSync = () => {
  const queryClient = useQueryClient();

  const triggerDebouncedSync = useCallback((queryKeyArray: string[]) => {
    const keyString = JSON.stringify(queryKeyArray);
    if (debounceTimers.has(keyString)) {
      clearTimeout(debounceTimers.get(keyString)!);
    }

    const timeout = setTimeout(() => {
      console.log(`🔄 [Push-to-Sync] Updating data for: ${keyString}`);
      queryClient.invalidateQueries({ queryKey: queryKeyArray });
      debounceTimers.delete(keyString);
    }, DEBOUNCE_DELAY);

    debounceTimers.set(keyString, timeout);
  }, [queryClient]);

  const handleSilentEvent = useCallback((type: string) => {
    console.log('📩 Push-to-Sync Event Received:', type);
    switch (type) {
      case 'DASHBOARD_UPDATE':
      case 'WORKER_DUTY_CHANGED':
        triggerDebouncedSync(['adminStats']);
        triggerDebouncedSync(['adminWorkers']);
        break;
      case 'NEW_COMPLAINT':
      case 'TICKET_UPDATED':
        triggerDebouncedSync(['adminTickets']);
        triggerDebouncedSync(['adminStats']);
        triggerDebouncedSync(['residentTickets']);
        triggerDebouncedSync(['ticketDetails']);
        break;
      case 'TASK_ASSIGNED':
        triggerDebouncedSync(['workerTasks']);
        break;
      case 'GATE_UPDATE':
      case 'NEW_VISITOR':
      case 'VISITOR_EXIT':
        triggerDebouncedSync(['activeVisitors']);
        triggerDebouncedSync(['myVisitors']);
        triggerDebouncedSync(['adminStats']);
        DeviceEventEmitter.emit('REFRESH_VISITORS');
        break;
      case 'NEW_POST':
        triggerDebouncedSync(['residentPosts']);
        triggerDebouncedSync(['adminPosts']);
        break;
    }
  }, [triggerDebouncedSync]);

  // Cleanup timers on unmount
  useEffect(() => {
    return () => {
      debounceTimers.forEach(timer => clearTimeout(timer));
      debounceTimers.clear();
    };
  }, []);

  return { handleSilentEvent };
};