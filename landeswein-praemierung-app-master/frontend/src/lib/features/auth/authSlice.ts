import { createSlice, PayloadAction } from "@reduxjs/toolkit";

export interface AuthState {
  accessToken: string;
  csrfToken: string;
  isAuth: boolean;
}

const initialState: AuthState = {
  accessToken: "",
  csrfToken: "",
  isAuth: false,
};

const authSlice = createSlice({
  initialState: initialState,
  name: "auth",
  reducers: {
    login: (state, action: PayloadAction<{ accessToken: string }>) => {
      state.accessToken = action.payload.accessToken;
      state.isAuth = true;
    },
    logout: (state) => {
      state.accessToken = "";
      state.csrfToken = "";
      state.isAuth = false;
    },
    setCsrf: (state, action: PayloadAction<{ csrfToken: string }>) => {
      state.csrfToken = action.payload.csrfToken;
    },
    setAccessToken: (state, action: PayloadAction<{ accessToken: string }>) => {
      state.accessToken = action.payload.accessToken;
    },
  },
});

export const { setCsrf, login, logout, setAccessToken } = authSlice.actions;
export default authSlice.reducer;
