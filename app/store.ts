import { create } from "zustand";
import Cookies from "js-cookie";
import { logger } from "@/lib/logger";
import type { User } from "@/lib/types";

export interface AuthState {
  user: User | null;
  token: string | null;
  loading: boolean;
  error: string | null;
  isAuthenticated: boolean;
  userId: number | null;
  pendingEmailVerify: boolean;
}

interface AuthSuccessPayload {
  user: User;
  token: string;
  role: string;
}

interface AppState {
  auth: AuthState;
  setLoading: () => void;
  setAuthSuccess: (payload: AuthSuccessPayload) => void;
  setUserId: (payload: { userId: number | null }) => void;
  setPendingEmailVerify: (payload: { verify: boolean }) => void;
  setAuthError: (message: string) => void;
  logout: () => void;
  loadUserFromStorage: () => void;
}

const initialAuthState: AuthState = {
  user: null,
  token: null,
  loading: false,
  error: null,
  isAuthenticated: false,
  userId: null,
  pendingEmailVerify: false,
};

export const useAppStore = create<AppState>()((set) => ({
  auth: initialAuthState,
  setLoading: () =>
    set((state) => ({
      auth: { ...state.auth, loading: true, error: null },
    })),
  setAuthSuccess: ({ user, token, role }) => {
    if (typeof window !== "undefined") {
      localStorage.setItem("token", token);
      localStorage.setItem("role", role);
      Cookies.set("token", token, { expires: 7, sameSite: "strict" });
      Cookies.set("role", role, { expires: 7, sameSite: "strict" });
      localStorage.setItem("user", JSON.stringify(user));
    }

    set((state) => ({
      auth: {
        ...state.auth,
        loading: false,
        user,
        token,
        isAuthenticated: true,
      },
    }));
  },
  setUserId: ({ userId }) =>
    set((state) => ({
      auth: {
        ...state.auth,
        loading: false,
        userId,
        isAuthenticated: false,
        pendingEmailVerify: true,
      },
    })),
  setPendingEmailVerify: ({ verify }) =>
    set((state) => ({
      auth: { ...state.auth, pendingEmailVerify: verify },
    })),
  setAuthError: (error) =>
    set((state) => ({
      auth: { ...state.auth, loading: false, error },
    })),
  logout: () => {
    if (typeof window !== "undefined") {
      localStorage.removeItem("token");
      localStorage.removeItem("role");
      localStorage.removeItem("user");
      Cookies.remove("token");
      Cookies.remove("role");
    }

    set((state) => ({
      auth: {
        ...state.auth,
        user: null,
        token: null,
        isAuthenticated: false,
        error: null,
        loading: false,
        userId: null,
        pendingEmailVerify: false,
      },
    }));
  },
  loadUserFromStorage: () => {
    if (typeof window === "undefined") return;

    const token = localStorage.getItem("token");
    const userJson = localStorage.getItem("user");

    if (!token || !userJson) return;

    try {
      const user = JSON.parse(userJson) as User;
      set((state) => ({
        auth: {
          ...state.auth,
          token,
          user,
          isAuthenticated: true,
        },
      }));
    } catch (error) {
      logger.error("Failed to parse user from storage", error);
    }
  },
}));

export const selectUser = (state: AppState) => state.auth.user;
