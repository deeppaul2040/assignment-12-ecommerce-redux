import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';
import { loadPersistedState, STORAGE_KEYS } from '../../utils/storage';

const persistedAuth = loadPersistedState(STORAGE_KEYS.AUTH, {
  user: null,
  isAuthenticated: false,
});

export const loginUser = createAsyncThunk(
  'auth/loginUser',
  async ({ email, password, name }, { rejectWithValue }) => {
    await new Promise((r) => setTimeout(r, 500));
    const cleanEmail = String(email || '').trim().toLowerCase();
    if (!cleanEmail || !cleanEmail.includes('@')) {
      return rejectWithValue('Please enter a valid email address.');
    }
    if (!password || String(password).length < 4) {
      return rejectWithValue('Password must be at least 4 characters long.');
    }

    const derivedName =
      name?.trim() ||
      (cleanEmail === 'deep.paul@technoindia.edu'
        ? 'Deep Paul'
        : cleanEmail
            .split('@')[0]
            .replace(/[._-]/g, ' ')
            .replace(/\b\w/g, (c) => c.toUpperCase()));

    return {
      id: `USR-${Date.now().toString().slice(-4)}`,
      name: derivedName,
      email: cleanEmail,
      role: cleanEmail.includes('technoindia') ? 'Student Member (BCA)' : 'Verified Shopper',
      avatarInitials: derivedName
        .split(' ')
        .map((n) => n[0])
        .join('')
        .slice(0, 2)
        .toUpperCase(),
      loggedInAt: new Date().toISOString(),
    };
  }
);

const initialState = {
  user: persistedAuth.user || null,
  isAuthenticated: Boolean(persistedAuth.isAuthenticated && persistedAuth.user),
  status: 'idle',
  error: null,
};

const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    logoutUser(state) {
      state.user = null;
      state.isAuthenticated = false;
      state.status = 'idle';
      state.error = null;
    },
    clearAuthError(state) {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(loginUser.pending, (state) => {
        state.status = 'loading';
        state.error = null;
      })
      .addCase(loginUser.fulfilled, (state, action) => {
        state.status = 'succeeded';
        state.user = action.payload;
        state.isAuthenticated = true;
        state.error = null;
      })
      .addCase(loginUser.rejected, (state, action) => {
        state.status = 'failed';
        state.error = action.payload || action.error.message || 'Login failed';
      });
  },
});

export const { logoutUser, clearAuthError } = authSlice.actions;
export const authReducer = authSlice.reducer;

export const selectAuth = (state) => state.auth;
export const selectIsAuthenticated = (state) => state.auth.isAuthenticated;
export const selectCurrentUser = (state) => state.auth.user;
