"use client"
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { authService } from '@/services/auth/auth-service';
import { useAuthStore } from '@/store/auth-store';
import { useRouter, useParams } from 'next/navigation';
import { toast } from 'sonner';
import { useEffect } from 'react';
import { PermissionAction } from '@/types/auth';

export const useLogin = () => {
  const router = useRouter();
  const params = useParams();
  const locale = params.locale || 'en';
  const setAuth = useAuthStore((state) => state.setAuth);
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: authService.login,
    onSuccess: (data) => {
      setAuth(data.token, data.role, data.moduleAccess);
      queryClient.invalidateQueries({ queryKey: ['profile'] });
      toast.success('Login successful!');
      
      const redirectTo = new URLSearchParams(window.location.search).get('redirect');
      router.push(redirectTo || `/${locale}/dashboard/home`);
    },
    onError: (error: Error) => {
      toast.error(error.message || 'Login failed');
    },
  });
};

export const useLogout = () => {
  const router = useRouter();
  const params = useParams();
  const locale = params.locale || 'en';
  const logout = useAuthStore((state) => state.logout);
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: authService.logout,
    onSuccess: () => {
      logout();
      queryClient.clear();
      router.push(`/${locale}/login`);
      toast.success('Logged out successfully');
    },
  });
};

export const useInitializeAuth = () => {
  const setLoading = useAuthStore((state) => state.setLoading);
  const logout = useAuthStore((state) => state.logout);
  const isTokenValid = useAuthStore((state) => state.isTokenValid);
  const token = useAuthStore((state) => state.token);
  const user = useAuthStore((state) => state.user);

  useEffect(() => {
    const initAuth = async () => {
      try {
        // Check if we have a token in storage
        const storedToken = localStorage.getItem('upz_access_token') || token;
        
        if (!storedToken || !isTokenValid()) {
          logout();
          setLoading(false);
          return;
        }

        // If we already have user data in the store, we're good
        if (user && token) {
          setLoading(false);
          return;
        }

        // Otherwise, you might want to fetch user profile here
        // const profile = await authService.getProfile();
        // if (profile) {
        //   setAuth(storedToken, profile.roles, profile.moduleAccess);
        // }
        
        setLoading(false);
      } catch (error) {
        console.error('Auth initialization error:', error);
        logout();
        setLoading(false);
      }
    };

    initAuth();
  }, []);
};

// Optional: Hook to check permissions in components
export const usePermissions = () => {
  const hasPermission = useAuthStore((state) => state.hasPermission);
  const hasModule = useAuthStore((state) => state.hasModule);
  const hasAnyModulePermission = useAuthStore((state) => state.hasAnyModulePermission);
  
  return { 
    hasPermission, 
    hasModule, 
    hasAnyModulePermission,
    can: (module: string, action: PermissionAction) => hasPermission(module, action)
  };
};