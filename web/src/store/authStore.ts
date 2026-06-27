import { create } from "zustand";
import type { UserOut } from "../api/auth";

interface AuthState {
  user: UserOut | null;
  token: string | null;
  setAuth: (token: string, user: UserOut) => void;
  logout: () => void;
}

export const useAuthStore = create<AuthState>((set) => ({
  user: null,
  token: localStorage.getItem("access_token"),
  setAuth: (token, user) => {
    localStorage.setItem("access_token", token);
    set({ token, user });
  },
  logout: () => {
    localStorage.removeItem("access_token");
    set({ token: null, user: null });
  },
}));
