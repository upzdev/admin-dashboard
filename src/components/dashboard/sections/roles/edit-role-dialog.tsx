"use client";

import { useState, useEffect } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Checkbox } from "@/components/ui/checkbox";
import { Skeleton } from "@/components/ui/skeleton";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { toast } from "sonner";
import { Trash2, Shield, Settings, Edit } from "lucide-react";
import apiClient from "@/lib/axios";
import { formatRoleNameWithType, RoleType } from "@/lib/role-utils";
import {
  AppModulesApiResponse,
  PermissionsApiResponse,
  CreateRoleRequest,
  CreateRoleModuleRequest,
  RoleDetailApiResponse,
} from "@/types/role";

interface EditRoleDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  roleId: number | null;
}

interface FormData {
  roleName: string;
  roleType: RoleType;
  modules: CreateRoleModuleRequest[];
}

export function EditRoleDialog({
  open,
  onOpenChange,
  roleId,
}: EditRoleDialogProps) {
  const queryClient = useQueryClient();
  const [formData, setFormData] = useState<FormData>({
    roleName: "",
    roleType: "manager",
    modules: [],
  });

  // Fetch role details
  const {
    data: roleData,
    isLoading: roleLoading,
    error: roleError,
  } = useQuery({
    queryKey: ["role", roleId],
    queryFn: async () => {
      if (!roleId) return null;
      const response = await apiClient.get<RoleDetailApiResponse>(
        `/grants/role-by-id/${roleId}`,
      );
      return response.data;
    },
    enabled: open && !!roleId,
  });

  // Fetch modules
  const {
    data: modulesData,
    isLoading: modulesLoading,
    error: modulesError,
  } = useQuery({
    queryKey: ["app-modules"],
    queryFn: async () => {
      const response = await apiClient.get<AppModulesApiResponse>(
        "/grants/app-modules",
      );
      return response.data;
    },
    enabled: open,
  });

  // Fetch permissions
  const {
    data: permissionsData,
    isLoading: permissionsLoading,
    error: permissionsError,
  } = useQuery({
    queryKey: ["permissions"],
    queryFn: async () => {
      const response = await apiClient.get<PermissionsApiResponse>(
        "/grants/permissions",
      );
      return response.data;
    },
    enabled: open,
  });

  // Pre-populate form data when role data is loaded
  useEffect(() => {
    if (roleData?.data && open && roleId) {
      const role = roleData.data;

      setFormData({
        roleName: role.roleName,
        roleType: "manager", // Default to manager, will be extracted from role name
        modules: role.modules.map((module) => ({
          id: module.id,
          permissions: module.permissionResponse.map((p) => p.id),
        })),
      });
    }
  }, [roleData, open, roleId]);

  // Reset form data when dialog closes
  useEffect(() => {
    if (!open) {
      resetForm();
    }
  }, [open]);

  const updateMutation = useMutation({
    mutationFn: async (data: CreateRoleRequest) => {
      const response = await apiClient.put(`/grants/role/${roleId}`, data);
      return response.data;
    },
    onSuccess: () => {
      toast.success("Role updated successfully");
      queryClient.invalidateQueries({ queryKey: ["roles"] });
      queryClient.invalidateQueries({ queryKey: ["role", roleId] });
      onOpenChange(false);
    },
    onError: () => {
      toast.error("Failed to update role");
    },
  });

  const resetForm = () => {
    setFormData({
      roleName: "",
      roleType: "manager",
      modules: [],
    });
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (!formData.roleName.trim()) {
      toast.error("Role name is required");
      return;
    }

    if (formData.modules.length === 0) {
      toast.error("At least one module must be selected");
      return;
    }

    updateMutation.mutate({
      roleName: formatRoleNameWithType(
        formData.roleName.trim(),
        formData.roleType,
      ),
      modules: formData.modules,
    });
  };

  const handleAddModule = (moduleId: number) => {
    if (formData.modules.find((m) => m.id === moduleId)) {
      toast.error("Module already added");
      return;
    }

    setFormData((prev) => ({
      ...prev,
      modules: [...prev.modules, { id: moduleId, permissions: [] }],
    }));
  };

  const handleRemoveModule = (moduleId: number) => {
    setFormData((prev) => ({
      ...prev,
      modules: prev.modules.filter((m) => m.id !== moduleId),
    }));
  };

  const handlePermissionChange = (
    moduleId: number,
    permissionId: number,
    checked: boolean,
  ) => {
    setFormData((prev) => ({
      ...prev,
      modules: prev.modules.map((moduleItem) => {
        if (moduleItem.id === moduleId) {
          if (checked) {
            return {
              ...moduleItem,
              permissions: [...moduleItem.permissions, permissionId],
            };
          } else {
            return {
              ...moduleItem,
              permissions: moduleItem.permissions.filter(
                (p) => p !== permissionId,
              ),
            };
          }
        }
        return moduleItem;
      }),
    }));
  };

  const getAvailableModules = () => {
    if (!modulesData?.data) return [];
    return modulesData.data.filter(
      (module) => !formData.modules.find((m) => m.id === module.id),
    );
  };

  const getModuleName = (moduleId: number) => {
    return (
      modulesData?.data.find((m) => m.id === moduleId)?.moduleName || "Unknown"
    );
  };

  const isPermissionSelected = (moduleId: number, permissionId: number) => {
    const moduleItem = formData.modules.find((m) => m.id === moduleId);
    return moduleItem?.permissions.includes(permissionId) || false;
  };

  const hasError = roleError || modulesError || permissionsError;

  if (hasError) {
    return (
      <Dialog open={open} onOpenChange={onOpenChange}>
        <DialogContent className="max-h-[90vh] max-w-4xl overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Edit className="h-5 w-5" />
              Edit Role
            </DialogTitle>
            <DialogDescription>
              Failed to load required data. Please try again.
            </DialogDescription>
          </DialogHeader>
          <div className="py-8 text-center">
            <p className="text-muted-foreground">
              Error loading role data, modules or permissions. Please refresh
              and try again.
            </p>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => onOpenChange(false)}>
              Close
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    );
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90vh] max-w-4xl overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Edit className="h-5 w-5" />
            Edit Role
          </DialogTitle>
          <DialogDescription>
            Update the role by modifying modules and permissions as needed.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="space-y-4">
            {/* Role Type */}
            <div className="space-y-2">
              <Label htmlFor="roleType">Role Type *</Label>
              <Select
                value={formData.roleType}
                onValueChange={(value: RoleType) =>
                  setFormData((prev) => ({ ...prev, roleType: value }))
                }
                disabled={roleLoading}
              >
                <SelectTrigger className="w-full">
                  <SelectValue placeholder="Select role type" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="manager">Manager</SelectItem>
                  <SelectItem value="admin">Admin</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {/* Role Name */}
            <div className="space-y-2">
              <Label htmlFor="roleName">Role Name *</Label>
              <Input
                id="roleName"
                value={formData.roleName}
                onChange={(e) =>
                  setFormData((prev) => ({ ...prev, roleName: e.target.value }))
                }
                placeholder="Enter role name"
                disabled={roleLoading}
              />
            </div>

            {/* Add Module Section */}
            <div className="space-y-2">
              <Label>Add Module</Label>
              <Select
                onValueChange={(value) => handleAddModule(parseInt(value))}
              >
                <SelectTrigger className="w-full">
                  <SelectValue placeholder="Select a module to add" />
                </SelectTrigger>
                <SelectContent>
                  {modulesLoading ? (
                    <div className="p-2">
                      <Skeleton className="h-4 w-full" />
                    </div>
                  ) : (
                    getAvailableModules().map((module) => (
                      <SelectItem key={module.id} value={module.id.toString()}>
                        {module.moduleName}
                      </SelectItem>
                    ))
                  )}
                </SelectContent>
              </Select>
            </div>

            {/* Selected Modules and Permissions */}
            <div className="space-y-4">
              <Label>Selected Modules & Permissions</Label>
              {roleLoading ? (
                <div className="space-y-4">
                  <Skeleton className="h-32 w-full" />
                  <Skeleton className="h-32 w-full" />
                </div>
              ) : formData.modules.length === 0 ? (
                <div className="border-muted rounded-lg border-2 border-dashed py-8 text-center">
                  <Settings className="text-muted-foreground mx-auto mb-4 h-12 w-12" />
                  <p className="text-muted-foreground">No modules selected</p>
                  <p className="text-muted-foreground text-sm">
                    Add modules to assign permissions
                  </p>
                </div>
              ) : (
                <div className="grid gap-4">
                  {formData.modules.map((moduleItem) => (
                    <Card key={moduleItem.id} className="relative">
                      <CardHeader className="pb-3">
                        <div className="flex items-center justify-between">
                          <CardTitle className="flex items-center gap-2 text-lg">
                            <Shield className="text-primary h-5 w-5" />
                            {getModuleName(moduleItem.id)}
                          </CardTitle>
                          <Button
                            type="button"
                            variant="ghost"
                            size="sm"
                            onClick={() => handleRemoveModule(moduleItem.id)}
                            className="text-destructive hover:text-destructive"
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </div>
                        <div className="flex items-center gap-2">
                          <Badge variant="secondary">
                            {moduleItem.permissions.length} permissions selected
                          </Badge>
                        </div>
                      </CardHeader>
                      <CardContent>
                        {permissionsLoading ? (
                          <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
                            {[...Array(4)].map((_, i) => (
                              <Skeleton key={i} className="h-6 w-full" />
                            ))}
                          </div>
                        ) : (
                          <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
                            {permissionsData?.data.map((permission) => (
                              <div
                                key={permission.id}
                                className="flex items-center space-x-2"
                              >
                                <Checkbox
                                  id={`${moduleItem.id}-${permission.id}`}
                                  checked={isPermissionSelected(
                                    moduleItem.id,
                                    permission.id,
                                  )}
                                  onCheckedChange={(checked) =>
                                    handlePermissionChange(
                                      moduleItem.id,
                                      permission.id,
                                      checked as boolean,
                                    )
                                  }
                                />
                                <Label
                                  htmlFor={`${moduleItem.id}-${permission.id}`}
                                  className="text-sm leading-none font-medium peer-disabled:cursor-not-allowed peer-disabled:opacity-70"
                                >
                                  {permission.permissionName}
                                </Label>
                              </div>
                            ))}
                          </div>
                        )}
                      </CardContent>
                    </Card>
                  ))}
                </div>
              )}
            </div>
          </div>

          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
              disabled={updateMutation.isPending}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              disabled={
                updateMutation.isPending ||
                roleLoading ||
                modulesLoading ||
                permissionsLoading
              }
            >
              {updateMutation.isPending ? "Updating..." : "Update Role"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
