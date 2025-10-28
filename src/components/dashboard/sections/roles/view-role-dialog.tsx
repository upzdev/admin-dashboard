"use client";

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { AlertCircle, Shield, Users, Key, Lock } from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import apiClient from "@/lib/axios";
import { RoleDetailApiResponse } from "@/types/role";

interface ViewRoleDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  roleId: number | null;
}

export function ViewRoleDialog({
  open,
  onOpenChange,
  roleId,
}: ViewRoleDialogProps) {
  const { data, isLoading, error } = useQuery({
    queryKey: ["role-detail", roleId],
    queryFn: async () => {
      if (!roleId) return null;

      const response = await apiClient.get<RoleDetailApiResponse>(
        `/grants/role-by-id/${roleId}`,
      );

      if (response.data.hasError) {
        const errorMessage =
          response.data.messages?.join(", ") || "Failed to fetch role details";
        throw new Error(errorMessage);
      }

      return response.data;
    },
    enabled: open && !!roleId,
  });

  const role = data?.data;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[900px] max-h-[90vh] overflow-y-auto">
        <DialogHeader className="pb-4">
          <DialogTitle className="flex items-center gap-2 text-xl">
            <Shield className="h-5 w-5 text-primary" />
            Role Details
          </DialogTitle>
          <DialogDescription className="text-muted-foreground">
            View complete information about this role and its permissions
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-6">
          {isLoading && (
            <div className="space-y-6">
              <Card>
                <CardHeader>
                  <Skeleton className="h-6 w-1/3" />
                </CardHeader>
                <CardContent className="space-y-4">
                  <Skeleton className="h-4 w-1/2" />
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <Skeleton className="h-16 w-full" />
                    <Skeleton className="h-16 w-full" />
                  </div>
                </CardContent>
              </Card>
              <div className="space-y-4">
                {[1, 2, 3].map((i) => (
                  <Card key={i}>
                    <CardContent className="p-6">
                      <Skeleton className="h-20 w-full" />
                    </CardContent>
                  </Card>
                ))}
              </div>
            </div>
          )}

          {error && (
            <Alert variant="destructive">
              <AlertCircle className="h-4 w-4" />
              <AlertDescription>
                {error instanceof Error
                  ? error.message
                  : "Failed to load role details"}
              </AlertDescription>
            </Alert>
          )}

          {role && (
            <>
              {/* Role Information Card */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2 text-lg">
                    <Shield className="h-5 w-5 text-primary" />
                    {role.roleName}
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="flex items-center gap-3 p-4 bg-muted/30 rounded-lg">
                      <div className="p-2 bg-primary/10 rounded-full">
                        <Users className="h-5 w-5 text-primary" />
                      </div>
                      <div>
                        <p className="text-sm text-muted-foreground">Total Modules</p>
                        <p className="text-2xl font-bold">{role.modules.length}</p>
                      </div>
                    </div>

                    <div className="flex items-center gap-3 p-4 bg-muted/30 rounded-lg">
                      <div className="p-2 bg-primary/10 rounded-full">
                        <Key className="h-5 w-5 text-primary" />
                      </div>
                      <div>
                        <p className="text-sm text-muted-foreground">Total Permissions</p>
                        <p className="text-2xl font-bold">
                          {role.modules.reduce(
                            (total, module) => total + module.permissionResponse.length,
                            0
                          )}
                        </p>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Modules and Permissions */}
              <div className="space-y-4">
                <div className="flex items-center gap-2 mb-4">
                  <Lock className="h-5 w-5 text-primary" />
                  <h3 className="text-lg font-semibold">Modules & Permissions</h3>
                </div>
                
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                  {role.modules.map((module) => (
                    <Card key={module.id} className="h-fit">
                      <CardHeader className="pb-3">
                        <CardTitle className="flex items-center justify-between text-base">
                          <span className="font-medium">{module.moduleName}</span>
                          <Badge variant="outline" className="text-xs">
                            {module.permissionResponse.length} permissions
                          </Badge>
                        </CardTitle>
                      </CardHeader>
                      <CardContent className="pt-0">
                        <Separator className="mb-4" />
                        <div className="flex flex-wrap gap-2">
                          {module.permissionResponse.map((permission) => (
                            <Badge
                              key={permission.id}
                              variant="secondary"
                              className="text-xs py-1.5 px-3 justify-center text-center break-words"
                            >
                              {permission.permissionName}
                            </Badge>
                          ))}
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              </div>
            </>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}