// src/store/auth-store.ts
import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import { AuthState, User, ModuleAccess, PermissionAction, JWTPayload } from '@/types/auth';
import { jwtDecode } from 'jwt-decode';

interface AuthStore extends AuthState {
  setAuth: (token: string, roles: string[], moduleAccess: ModuleAccess[]) => void;
  setLoading: (loading: boolean) => void;
  logout: () => void;
  hasPermission: (module: string, action: PermissionAction) => boolean;
  hasModule: (module: string) => boolean;
  hasAnyModulePermission: (module: string) => boolean;
  isTokenValid: () => boolean;
  // getAuthorities: () => string[];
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
          
          set({ 
            user, 
            token,
            isAuthenticated: true,
            isLoading: false 
          });
          
          localStorage.setItem('upz_access_token', token);
        } catch (error) {
          console.error('Invalid token:', error);
          get().logout();
        }
      },
      
      setLoading: (loading) => set({ isLoading: loading }),
      
      logout: () => {
        localStorage.removeItem('upz_access_token');
        sessionStorage.removeItem('upz-auth-storage');
        set({ 
          user: null, 
          token: null,
          isAuthenticated: false,
          isLoading: false
        });
      },
      
      hasPermission: (module, action) => {
        const { user } = get();
        if (!user) return false;
        
        const moduleAccess = user.moduleAccess.find(
          m => m.module.toUpperCase() === module.toUpperCase()
        );
        
        return moduleAccess?.permissions.includes(action) || false;
      },
      
      hasModule: (module) => {
        const { user } = get();
        if (!user) return false;
        
        return user.moduleAccess.some(
          m => m.module.toUpperCase() === module.toUpperCase()
        );
      },
      
      hasAnyModulePermission: (module) => {
        const { user } = get();
        if (!user) return false;
        
        const moduleAccess = user.moduleAccess.find(
          m => m.module.toUpperCase() === module.toUpperCase()
        );
        
        return moduleAccess ? moduleAccess.permissions.length > 0 : false;
      },
      
      isTokenValid: () => {
        const { token } = get();
        if (!token) return false;
        
        try {
          const decoded = jwtDecode<JWTPayload>(token);
          const currentTime = Date.now() / 1000;
          return decoded.exp > currentTime;
        } catch {
          return false;
        }
      },
      
      // getAuthorities: () => {
      //   const { token } = get();
      //   if (!token) return [];
        
      //   try {
      //     const decoded = jwtDecode<JWTPayload>(token);
      //     return decoded.authorities || [];
      //   } catch {
      //     return [];
      //   }
      // },
    }),
    {
      name: 'upz-auth-storage',
      storage: createJSONStorage(() => sessionStorage),
      partialize: (state) => ({ 
        user: state.user,
        token: state.token 
      }),
    }
  )
);