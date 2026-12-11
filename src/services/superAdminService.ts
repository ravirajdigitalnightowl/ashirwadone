import api from './api';

export const superAdminService = {
  getAllSocieties: async ({ page = 1, limit = 10, search = '' }: any) => {
    const response = await api.get(`/super-admin/societies?page=${page}&limit=${limit}&search=${search}`);
    return response.data;
  },
  
  createSocietyAndAdmin: async (data: any) => {
    const response = await api.post('/super-admin/societies', data);
    return response.data;
  },
  
  toggleSocietyStatus: async (id: string) => {
    const response = await api.patch(`/super-admin/societies/${id}/status`);
    return response.data;
  },

  updateSociety: async (id: string, data: any) => {
    const response = await api.patch(`/super-admin/societies/${id}`, data);
    return response.data;
  },

  // 🔥 NAYA: Kisi specific society ke admin ka data fetch karne ke liye
  getSocietyAdmin: async (societyId: string) => {
    const response = await api.get(`/super-admin/societies/${societyId}/admin`);
    return response.data;
  },

  // 🔥 NAYA: Society Admin ki details (aur password) update karne ke liye
  updateSocietyAdmin: async (societyId: string, data: any) => {
    const response = await api.patch(`/super-admin/societies/${societyId}/admin`, data);
    return response.data;
  },

  // 🔥 NAYA: Global Super Admin Dashboard Stats
  getGlobalStats: async () => {
    const response = await api.get('/super-admin/dashboard/stats');
    return response.data.data;
  },

  // 🔥 NAYA: Single Society Detailed Stats
  getSocietyDetails: async (societyId: string) => {
    const response = await api.get(`/super-admin/societies/${societyId}/details`);
    return response.data.data;
  }
};