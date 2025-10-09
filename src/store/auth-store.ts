import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";
import {
  AuthState,
  User,
  ModuleAccess,
  PermissionAction,
  JWTPayload,
} from "@/types/auth";
import { jwtDecode } from "jwt-decode";
import Cookies from "js-cookie";

interface AuthData {
  token: string;
  roles: string[];
  moduleAccess: ModuleAccess[];
}

interface AuthStore extends AuthState {
  setAuth: (
    token: string,
    roles: string[],
    moduleAccess: ModuleAccess[],
  ) => void;
  setLoading: (loading: boolean) => void;
  logout: () => void;
  hasPermission: (module: string, action: PermissionAction) => boolean;
  hasModule: (module: string) => boolean;
  hasAnyModulePermission: (module: string) => boolean;
  isTokenValid: () => boolean;
  initializeAuth: () => void;
}

export const useAuthStore = create<AuthStore>()(
  persist(
    (set, get) => ({
      user: null,
      token: null,
      isLoading: true,
      isAuthenticated: false,

      setAuth: (token, roles, moduleAccess) => {
        try {
          const decoded = jwtDecode<JWTPayload>(token);

          const user: User = {
            id: decoded.sub,
            email: decoded.sub,
            roles,
            moduleAccess,
          };

          // Calculate token expiry for cookie
          const expiresIn = decoded.exp - Math.floor(Date.now() / 1000);
          const expires = new Date(Date.now() + expiresIn * 1000);

          // Store complete auth data in cookie
          const authData: AuthData = { token, roles, moduleAccess };

          // Set auth data cookie
          Cookies.set("upz_auth_data", JSON.stringify(authData), {
            expires,
            secure: process.env.NODE_ENV === "production",
            sameSite: "lax",
            path: "/",
          });

          // Set token cookie for middleware
          Cookies.set("upz_access_token", token, {
            expires,
            secure: process.env.NODE_ENV === "production",
            sameSite: "lax",
            path: "/",
          });

          set({
            user,
            token,
            isAuthenticated: true,
            isLoading: false,
          });
        } catch (error) {
          console.error("Invalid token:", error);
          get().logout();
        }
      },

      setLoading: (loading) => set({ isLoading: loading }),

      logout: () => {
        // Remove cookies
        Cookies.remove("upz_access_token", { path: "/" });
        Cookies.remove("upz_auth_data", { path: "/" });

        // Clear session storage
        sessionStorage.removeItem("upz-auth-storage");

        set({
          user: null,
          token: null,
          isAuthenticated: false,
          isLoading: false,
        });
      },

      initializeAuth: () => {
        try {
          const authDataCookie = Cookies.get("upz_auth_data");
          const tokenCookie = Cookies.get("upz_access_token");

          if (!authDataCookie || !tokenCookie) {
            set({ isLoading: false, isAuthenticated: false });
            return;
          }

          const authData: AuthData = JSON.parse(authDataCookie);
          const decoded = jwtDecode<JWTPayload>(authData.token);

          // Check if token is still valid
          if (decoded.exp * 1000 <= Date.now()) {
            get().logout();
            return;
          }

          // Restore auth state
          const user: User = {
            id: decoded.sub,
            email: decoded.sub,
            roles: authData.roles,
            moduleAccess: authData.moduleAccess,
          };

          set({
            user,
            token: authData.token,
            isAuthenticated: true,
            isLoading: false,
          });
        } catch (error) {
          console.error("🔐 initializeAuth error:", error);

          get().logout();
        }
      },

      hasPermission: (module, action) => {
        const { user } = get();
        if (!user) return false;

        const moduleAccess = user.moduleAccess.find(
          (m) => m.module.toUpperCase() === module.toUpperCase(),
        );

        return moduleAccess?.permissions.includes(action) || false;
      },

      hasModule: (module) => {
        const { user } = get();
        if (!user) return false;

        return user.moduleAccess.some(
          (m) => m.module.toUpperCase() === module.toUpperCase(),
        );
      },

      hasAnyModulePermission: (module) => {
        const { user } = get();
        if (!user) return false;

        const moduleAccess = user.moduleAccess.find(
          (m) => m.module.toUpperCase() === module.toUpperCase(),
        );

        return moduleAccess ? moduleAccess.permissions.length > 0 : false;
      },

      isTokenValid: () => {
        const { token } = get();
        if (!token) return false;

        try {
          const decoded = jwtDecode<JWTPayload>(token);
          return decoded.exp * 1000 > Date.now();
        } catch {
          return false;
        }
      },
    }),
    {
      name: "upz-auth-storage",
      storage: createJSONStorage(() => sessionStorage),
      partialize: (state) => ({
        user: state.user,
        token: state.token,
      }),
    },
  ),
);
