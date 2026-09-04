import api from './api';

export const workerService = {
  // Tasks Fetch
  getTasks: async ({ status = 'All', timeRange = 'This Month', month, year, pageParam = 1, limit = 10 }: any) => {
    let url = `/worker/tasks?status=${status}&timeRange=${timeRange}&page=${pageParam}&limit=${limit}`;
    if (month && year) {
      url += `&month=${month}&year=${year}`;
    }
    const response = await api.get(url);
    return response.data;
  },

  // Task Complete
  completeTask: async (data: { ticketId: string; workerNoteForAdmin: string; workerNoteForResident: string }) => {
    const response = await api.patch(`/worker/tasks/${data.ticketId}/complete`, {
      workerNoteForAdmin: data.workerNoteForAdmin,
      workerNoteForResident: data.workerNoteForResident,
    });
    return response.data;
  },

  // 🔥 NAYA: Aaj ki attendance check karne ke liye API
  getTodayDutyStatus: async () => {
    const response = await api.get('/worker/attendance/today');
    return response.data;
  },

  // 🔥 UPDATE: Duty ON/OFF (Check-in/Check-out) API
   // 🔥 UPDATE: Duty ON/OFF ab action accept karega
  toggleDuty: async (action: 'CHECK_IN' | 'CHECK_OUT') => {
    const response = await api.post('/worker/attendance/duty', { action });
    return response.data;
  }
};