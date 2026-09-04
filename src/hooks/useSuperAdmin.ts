import { useQuery, useInfiniteQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { superAdminService } from '../services/superAdminService';
import { Alert } from 'react-native';

export const useGetSocieties = (search: string = '') => {
  return useInfiniteQuery({
    queryKey: ['superAdminSocieties', search],
    queryFn: ({ pageParam = 1 }) => superAdminService.getAllSocieties({ pageParam, limit: 10, search }),
    getNextPageParam: (lastPage, allPages) => {
      return lastPage.hasMore ? allPages.length + 1 : undefined;
    },
    initialPageParam: 1,
  });
};

export const useCreateSociety = (onSuccess?: () => void) => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: superAdminService.createSocietyAndAdmin,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['superAdminSocieties'] });
      Alert.alert('Success', 'Society and Admin created successfully!');
      if (onSuccess) onSuccess();
    },
    onError: (err: any) => Alert.alert('Error', err.response?.data?.message || 'Failed to create society')
  });
};

export const useToggleSocietyStatus = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: superAdminService.toggleSocietyStatus,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['superAdminSocieties'] })
  });
};

// Society ki details update/edit karne ke liye
export const useUpdateSociety = (onSuccessCallback?: () => void) => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ societyId, data }: { societyId: string; data: any }) => 
      superAdminService.updateSociety(societyId, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['superAdminSocieties'] });
      Alert.alert('Success', 'Society details updated successfully!');
      if (onSuccessCallback) onSuccessCallback();
    },
    onError: (err: any) => Alert.alert('Error', err.response?.data?.message || 'Failed to update society')
  });
};

// 🔥 NAYA: Kisi specific society ka admin fetch karne ke liye
export const useSocietyAdmin = (societyId: string) => {
  return useQuery({
    queryKey: ['societyAdmin', societyId],
    queryFn: () => superAdminService.getSocietyAdmin(societyId),
    enabled: !!societyId, // Jab tak societyId na mile, API call mat karo
  });
};

// 🔥 NAYA: Society Admin ki details (aur password) update karne ke liye
export const useUpdateSocietyAdmin = (onSuccessCallback?: () => void) => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ societyId, data }: { societyId: string; data: any }) => 
      superAdminService.updateSocietyAdmin(societyId, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['societyAdmin'] });
      Alert.alert('Success', 'Admin details updated successfully!');
      if (onSuccessCallback) onSuccessCallback();
    },
    onError: (err: any) => Alert.alert('Error', err.response?.data?.message || 'Failed to update admin')
  });
};