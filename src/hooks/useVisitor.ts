// src/hooks/useVisitor.ts
import { useQuery, useInfiniteQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { visitorService } from '../services/visitorService';
import { Alert } from 'react-native';

// ==========================================
// ACTIVE VISITORS (SECURITY GUARD)
// ==========================================

// 🔥 UPDATE: Upgraded to useInfiniteQuery & added month/year filters
export const useActiveVisitors = (timeRange: string = 'Today', month?: string, year?: string) => {
  return useInfiniteQuery({
    queryKey: ['activeVisitors', timeRange, month, year], 
    queryFn: ({ pageParam = 1 }) => visitorService.getActiveVisitors({ timeRange, month, year, pageParam, limit: 10 }),
    getNextPageParam: (lastPage, allPages) => {
      return lastPage.hasMore ? allPages.length + 1 : undefined;
    },
    initialPageParam: 1,
  });
};

// Hook: Guard Requests Entry
export const useRequestEntry = (onSuccessCallback?: () => void) => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: visitorService.requestEntry,
    onSuccess: (data) => {
      // Invalidate queries to refresh list
      queryClient.invalidateQueries({ queryKey: ['activeVisitors'] });
      
      // Agar resident app par nahi hai, toh guard ko manual call karne ka alert aayega
      if (!data.data.hasResidentApp) {
        Alert.alert('Manual Verification Needed', `Resident is not registered on the app. Please call them on: ${data.data.residentPhone || 'No number available'}`);
      } else {
        Alert.alert('Request Sent', 'Approval request sent to the resident successfully. Waiting for response...');
      }

      if (onSuccessCallback) onSuccessCallback();
    },
    onError: (error: any) => {
      Alert.alert('Error', error.response?.data?.message || 'Failed to request entry');
    },
  });
};

// 🔥 NAYA HOOK: Guard Marks Entry (Approved -> Entered)
export const useMarkEntry = (onSuccessCallback?: () => void) => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: visitorService.markEntry,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['activeVisitors'] });
      if (onSuccessCallback) onSuccessCallback();
    },
    onError: (error: any) => {
      Alert.alert('Error', error.response?.data?.message || 'Failed to mark entry');
    },
  });
};

// Hook: Guard Marks Exit
export const useMarkExit = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: visitorService.markExit,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['activeVisitors'] });
    },
    onError: (error: any) => {
      Alert.alert('Error', error.response?.data?.message || 'Failed to mark exit');
    },
  });
};

// ==========================================
// RESIDENT VISITOR ACTIONS
// ==========================================

// Hook: Resident Responds (Approve/Deny)
export const useRespondToEntry = (onSuccessCallback?: () => void) => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: visitorService.respondToEntry,
    onSuccess: () => {
      // Guard ke list update ke liye
      queryClient.invalidateQueries({ queryKey: ['activeVisitors'] });
      // 🔥 FIX: Resident ke dashboard ('MyVisitors') cache ko clear karne ke liye
      queryClient.invalidateQueries({ queryKey: ['myVisitors'] }); 
      
      if (onSuccessCallback) onSuccessCallback();
    },
    onError: (error: any) => {
      Alert.alert('Error', error.response?.data?.message || 'Failed to submit response');
    },
  });
};

// Hook: Resident Invites Guest
export const useInviteVisitor = (onSuccessCallback?: (data: any) => void) => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: visitorService.inviteVisitor,
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ['activeVisitors'] });
      // 🔥 FIX: Invite generate hone par bhi resident dashboard update hona chahiye
      queryClient.invalidateQueries({ queryKey: ['myVisitors'] }); 
      if (onSuccessCallback) onSuccessCallback(data);
    },
    onError: (error: any) => {
      Alert.alert('Error', error.response?.data?.message || 'Failed to generate invite');
    },
  });
};

// Hook: Guard Verifies Passcode
export const useVerifyPasscode = (onSuccessCallback?: () => void) => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: visitorService.verifyPasscode,
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ['activeVisitors'] });
      Alert.alert('Success ✅', 'Passcode verified. Entry Allowed!');
      if (onSuccessCallback) onSuccessCallback();
    },
    onError: (error: any) => {
      Alert.alert('Verification Failed ❌', error.response?.data?.message || 'Invalid passcode');
    },
  });
};

// ==========================================
// MY VISITORS (RESIDENT)
// ==========================================

// 🔥 UPDATE: Upgraded to useInfiniteQuery & added month/year filters
export const useMyVisitors = (timeRange: string = 'Today', month?: string, year?: string) => {
  return useInfiniteQuery({
    queryKey: ['myVisitors', timeRange, month, year],
    queryFn: ({ pageParam = 1 }) => visitorService.getMyVisitors({ timeRange, month, year, pageParam, limit: 10 }),
    getNextPageParam: (lastPage, allPages) => {
      return lastPage.hasMore ? allPages.length + 1 : undefined;
    },
    initialPageParam: 1,
  });
};
