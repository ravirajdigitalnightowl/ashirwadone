import { useQuery, useInfiniteQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { workerService } from '../services/workerService';
import { Alert } from 'react-native';

// ==========================================
// WORKER TASKS HOOKS
// ==========================================

export const useWorkerTasks = (status: string = 'All', timeRange: string = 'This Month', month?: string, year?: string) => {
  return useInfiniteQuery({
    queryKey: ['workerTasks', status, timeRange, month, year],
    queryFn: ({ pageParam = 1 }) => workerService.getTasks({ status, timeRange, month, year, pageParam, limit: 10 }),
    getNextPageParam: (lastPage, allPages) => {
      return lastPage.hasMore ? allPages.length + 1 : undefined;
    },
    initialPageParam: 1,
  });
};

export const useCompleteTask = (onSuccessCallback?: () => void) => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: workerService.completeTask,
    onSuccess: () => {
      // Refresh worker tasks list immediately
      queryClient.invalidateQueries({ queryKey: ['workerTasks'] });
      Alert.alert('Success', 'Task marked as resolved! ✅');
      if (onSuccessCallback) onSuccessCallback();
    },
    onError: (error: any) => {
      Alert.alert('Error', error.response?.data?.message || 'Failed to update task');
    },
  });
};

// ==========================================
// ATTENDANCE & DUTY HOOKS (🔥 NAYA)
// ==========================================

// Hook: Check Today's Duty Status (Modal Logic)
export const useTodayDutyStatus = () => {
  return useQuery({
    queryKey: ['todayDutyStatus'],
    queryFn: workerService.getTodayDutyStatus,
  });
};

// Hook: Toggle Duty Status (Mark In/Out)
// Hook: Toggle Duty Status (Mark In/Out)
export const useToggleDuty = (onSuccessCallback?: () => void) => {
  const queryClient = useQueryClient();

  return useMutation({
    // 🔥 NAYA: Action parameter receive karo
    mutationFn: (action: 'CHECK_IN' | 'CHECK_OUT') => workerService.toggleDuty(action),
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ['todayDutyStatus'] });
      Alert.alert('Duty Status', data.message);
      if (onSuccessCallback) onSuccessCallback();
    },
    onError: (error: any) => {
      Alert.alert('Error', error.response?.data?.message || 'Failed to update duty status');
    },
  });
};