"use client";

import { useAuthStore } from "@/store/auth-store";
import { PermissionAction } from "@/types/auth";
import { ReactNode } from "react";

interface PermissionGuardProps {
  module: string;
  action: PermissionAction;
  children: ReactNode;
  fallback?: ReactNode;
}

export function PermissionGuard({
  module,
  action,
  children,
  fallback = null,
}: PermissionGuardProps) {
  const hasPermission = useAuthStore((state) => state.hasPermission);

  if (!hasPermission(module, action)) {
    return <>{fallback}</>;
  }

  return <>{children}</>;
}

// Hook for easier permission checking
export function usePermissions() {
  const hasPermission = useAuthStore((state) => state.hasPermission);
  const hasModule = useAuthStore((state) => state.hasModule);
  const hasAnyModulePermission = useAuthStore(
    (state) => state.hasAnyModulePermission,
  );

  return {
    hasPermission,
    hasModule,
    hasAnyModulePermission,
    can: (module: string, action: PermissionAction) =>
      hasPermission(module, action),
  };
}
