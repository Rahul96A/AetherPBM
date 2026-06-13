import { configureStore, createSlice, PayloadAction } from '@reduxjs/toolkit';
import type { UserRole, Claim, Member, Pharmacy } from '@aether/shared';

interface AppState {
  currentRole: UserRole;
  currentUser: {
    name: string;
    email: string;
    tenant: string;
  };
  selectedTenant: string;
  liveClaims: Claim[];
  notifications: Array<{ id: string; message: string; time: string }>;
  darkMode: boolean;
}

const initialState: AppState = {
  currentRole: 'EXECUTIVE',
  currentUser: {
    name: 'Elena Voss',
    email: 'elena.voss@aetherpbm.com',
    tenant: 'Aether Health — National PBM',
  },
  selectedTenant: 'aether-national',
  liveClaims: [],
  notifications: [
    { id: 'n1', message: 'FWA alert: 3 new high-risk claims flagged in Southeast region', time: '2 min ago' },
    { id: 'n2', message: 'Prior Auth #PA-44921 auto-approved (criteria met)', time: '11 min ago' },
  ],
  darkMode: false,
};

const appSlice = createSlice({
  name: 'app',
  initialState,
  reducers: {
    setRole: (state, action: PayloadAction<UserRole>) => {
      state.currentRole = action.payload;
    },
    addLiveClaim: (state, action: PayloadAction<Claim>) => {
      state.liveClaims = [action.payload, ...state.liveClaims].slice(0, 12);
    },
    addNotification: (state, action: PayloadAction<string>) => {
      state.notifications.unshift({
        id: 'n' + Date.now(),
        message: action.payload,
        time: 'Just now',
      });
      if (state.notifications.length > 6) state.notifications.pop();
    },
    toggleDarkMode: (state) => {
      state.darkMode = !state.darkMode;
    },
    setTenant: (state, action: PayloadAction<string>) => {
      state.selectedTenant = action.payload;
    },
  },
});

export const { setRole, addLiveClaim, addNotification, toggleDarkMode, setTenant } = appSlice.actions;

export const store = configureStore({
  reducer: {
    app: appSlice.reducer,
  },
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
