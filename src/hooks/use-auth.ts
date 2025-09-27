// src/hooks/use-auth.ts
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { authService } from '@/services/auth/auth-service';
import { useAuthStore } from '@/store/auth-store';
import { useRouter } from 'next/navigation';
import { toast } from 'sonner';
import { useEffect } from 'react';

export const useLogin = () => {
  const router = useRouter();
  const setAuth = useAuthStore((state) => state.setAuth);
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: authService.login,
    onSuccess: (data) => {
      setAuth(data.token, data.role, data.moduleAccess);
      queryClient.invalidateQueries({ queryKey: ['profile'] });
      toast.success('Login successful!');
      router.push('/dashboard');
    },
    onError: (error: Error) => {
      toast.error(error.message || 'Login failed');
    },
  });
};

export const useLogout = () => {
  const router = useRouter();
  const logout = useAuthStore((state) => state.logout);
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: authService.logout,
    onSuccess: () => {
      logout();
      queryClient.clear();
      router.push('/login');
      toast.success('Logged out successfully');
    },
  });
};

export const useInitializeAuth = () => {
  const setLoading = useAuthStore((state) => state.setLoading);
  const logout = useAuthStore((state) => state.logout);
  const isTokenValid = useAuthStore((state) => state.isTokenValid);
  const token = useAuthStore((state) => state.token);

  useEffect(() => {
    const initAuth = async () => {
      try {
        const storedToken = localStorage.getItem('access_token');
        
        if (!storedToken || !isTokenValid()) {
          logout();
          return;
        }

        // If we have moduleAccess in storage, we're good
        if (token) {
          setLoading(false);
          return;
        }

        // Otherwise, fetch profile if you have that endpoint
        const profile = await authService.getProfile();
        if (profile) {
          // Set auth with profile data
        } else {
          logout();
        }
      } catch (error) {
        logout();
      } finally {
        setLoading(false);
      }
    };

    initAuth();
  }, []);
};