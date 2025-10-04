'use client';

import { useInitializeAuth } from '@/hooks/use-auth';
import { useSessionTimeout } from '@/hooks/use-session-timeout';
import { useAuthStore } from '@/store/auth-store';
import { DashboardSidebar } from '@/components/dashboard/layout/dashboard-sidebar';
import { DashboardHeader } from '@/components/dashboard/layout/dashboard-header';
import { 
  SidebarInset,
  SidebarProvider, 
} from '@/components/ui/sidebar';
import { Loader2 } from 'lucide-react';
import { useRouter, useParams } from 'next/navigation';
import { useEffect } from 'react';

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const router = useRouter();
  const params = useParams();
  const locale = params.locale as string || 'en';
  const isLoading = useAuthStore((state) => state.isLoading);
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);
  const isRTL = locale === 'ar';
  useInitializeAuth();
  useSessionTimeout();

  useEffect(() => {
    if (!isLoading && !isAuthenticated) {
      router.push(`/${locale}/login`);
    }
  }, [isLoading, isAuthenticated, router, locale]);

  if (isLoading) {
    return (
      <div className="flex h-screen items-center justify-center">
        <div className="text-center space-y-4">
          <Loader2 className="h-8 w-8 animate-spin text-primary mx-auto" />
          <p className="text-muted-foreground">Loading your workspace...</p>
        </div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return null;
  }

  return (
    <SidebarProvider dir={isRTL ? "rtl" : "ltr"}>
      <DashboardSidebar />
      <SidebarInset>
        <DashboardHeader />
        <main className="flex-1 p-4 md:p-6 lg:p-8 dark:bg-[#1a1d21]">
          {children}
        </main>
      </SidebarInset>
    </SidebarProvider>
  );
}