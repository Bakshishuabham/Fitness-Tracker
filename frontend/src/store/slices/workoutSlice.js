import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import axiosInstance from '../../api/axiosInstance';

// Async Thunk for fetching workouts
export const fetchWorkouts = createAsyncThunk(
  'workouts/fetchAll',
  async (_, { rejectWithValue }) => {
    try {
      const response = await axiosInstance.get('/workouts');
      return response.data;
    } catch (err) {
      return rejectWithValue(err.response.data);
    }
  }
);

const workoutSlice = createSlice({
  name: 'workouts',
  initialState: {
    logs: [],
    dailyStats: {
      totalVolume: 0,
      caloriesBurned: 0,
      weeklyProgress: [], // Feeds the AreaChart
    },
    loading: false,
  },
  reducers: {
    addWorkoutLocal: (state, action) => {
      state.logs.unshift(action.payload);
      // Logic to update dailyStats immediately for snappy UI
      state.dailyStats.totalVolume += action.payload.weight * action.payload.reps;
    },
    removeWorkoutLocal: (state, action) => {
      state.logs = state.logs.filter(log => log.id !== action.payload);
    }
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchWorkouts.pending, (state) => {
        state.loading = true;
      })
      .addCase(fetchWorkouts.fulfilled, (state, action) => {
        state.loading = false;
        state.logs = action.payload.logs;
        state.dailyStats = action.payload.stats;
      })
      .addCase(fetchWorkouts.rejected, (state) => {
        state.loading = false;
      });
  },
});

export const { addWorkoutLocal, removeWorkoutLocal } = workoutSlice.actions;
export default workoutSlice.reducer;