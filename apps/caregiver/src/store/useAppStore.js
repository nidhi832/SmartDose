import { create } from 'zustand';
import { api } from '../utils/api';

const POLLING_MS = 1500;

export const useAppStore = create((set, get) => ({
  caregiver: null,
  patients: [],
  schedules: [],
  logs: [],
  device: { online: false, lid_state: 'closed', last_seen: null },
  selectedPatientId: '',
  loading: false,
  error: '',
  pollId: null,

  setSelectedPatientId: (selectedPatientId) => set({ selectedPatientId }),

  login: async (email, password) => {
    const { caregiver } = await api.login(email, password);
    set({ caregiver, error: '' });
    localStorage.setItem('smartdose_caregiver', JSON.stringify(caregiver));
    await get().refreshData();
    get().startPolling();
  },

  register: async (email, password) => {
    const { caregiver } = await api.register(email, password);
    set({ caregiver, error: '' });
    localStorage.setItem('smartdose_caregiver', JSON.stringify(caregiver));
    await get().refreshData();
    get().startPolling();
  },

  demoLogin: async () => {
    await get().login('admin@smartdose.com', '1234');
  },

  restoreAuth: async () => {
    const raw = localStorage.getItem('smartdose_caregiver');
    if (!raw) return;
    const caregiver = JSON.parse(raw);
    set({ caregiver });
    await get().refreshData();
    get().startPolling();
  },

  logout: () => {
    localStorage.removeItem('smartdose_caregiver');
    const pollId = get().pollId;
    if (pollId) clearInterval(pollId);
    set({ caregiver: null, pollId: null, selectedPatientId: '' });
  },

  refreshData: async () => {
    set({ loading: true });
    try {
      const [patients, schedules, logs, device] = await Promise.all([
        api.getPatients(),
        api.getSchedules(),
        api.getLogs(),
        api.getDevice()
      ]);

      const selectedPatientId = get().selectedPatientId;
      const fallbackPatient = patients[0]?.id || '';

      set({
        patients,
        schedules,
        logs,
        device,
        selectedPatientId: selectedPatientId || fallbackPatient,
        loading: false,
        error: ''
      });
    } catch (error) {
      set({ loading: false, error: error.message || 'Unable to load data' });
    }
  },

  startPolling: () => {
    const existing = get().pollId;
    if (existing) return;

    const pollId = setInterval(() => {
      get().refreshData();
    }, POLLING_MS);

    set({ pollId });
  },

  stopPolling: () => {
    const pollId = get().pollId;
    if (pollId) clearInterval(pollId);
    set({ pollId: null });
  }
}));
