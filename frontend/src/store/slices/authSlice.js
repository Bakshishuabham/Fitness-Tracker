import { createSlice } from '@reduxjs/toolkit';

const initialState = {
  user: null,
  token: null,
  isAuthenticated: false,
  healthMetrics: {
    bmi: 0,
    bmr: 0,
    weightHistory: []
  },
  loading: false,
  error: null,
};

const authSlice = createSlice({
  name: 'auth',
  initialState: { user: null, nutrition: [], workouts: [] },
  reducers: {
    authStart: (state) => {
      state.loading = true;
    },
    authSuccess: (state, action) => {
      state.loading = false;
      state.isAuthenticated = true;
      state.user = action.payload.user;
      // Use optional chaining and fallback to existing state to prevent crashes
      state.healthMetrics = action.payload.user?.healthProfile || state.healthMetrics;
      state.token = action.payload.token; // Don't forget to save the token!
    },
    authFailure: (state, action) => {
      state.loading = false;
      state.error = action.payload;
    },
    updateHealthMetrics: (state, action) => {
      state.healthMetrics = { ...state.healthMetrics, ...action.payload };
    },
    logout: (state) => {
      state.user = null;
      state.isAuthenticated = false;
      state.token = null;
    },
  },
});

export const { authStart, authSuccess, authFailure, updateHealthMetrics, logout } = authSlice.actions;
export default authSlice.reducer;