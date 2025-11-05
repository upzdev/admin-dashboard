"use client";

import { useState } from "react";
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
import { Trash2, Shield, Settings, Plus } from "lucide-react";
import apiClient from "@/lib/axios";
import { formatRoleNameWithType, RoleType } from "@/lib/role-utils";
import {
  AppModulesApiResponse,
  PermissionsApiResponse,
  CreateRoleRequest,
  CreateRoleModuleRequest,
} from "@/types/role";

interface CreateRoleDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

interface FormData {
  roleName: string;
  roleType: RoleType;
  modules: CreateRoleModuleRequest[];
}

export function CreateRoleDialog({
  open,
  onOpenChange,
}: CreateRoleDialogProps) {
  const queryClient = useQueryClient();
  const [formData, setFormData] = useState<FormData>({
    roleName: "",
    roleType: "manager",
    modules: [],
  });
  const [showModuleSelect, setShowModuleSelect] = useState(false);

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

  const createMutation = useMutation({
    mutationFn: async (data: CreateRoleRequest) => {
      const response = await apiClient.post("/grants/role", data);
      return response.data;
    },
    onSuccess: () => {
      toast.success("Role created successfully");
      queryClient.invalidateQueries({ queryKey: ["roles"] });
      handleOpenChange(false);
      resetForm();
    },
    onError: (
      error: Error & { response?: { data?: { messages?: string[] } } },
    ) => {
      const errorMessage =
        error.response?.data?.messages?.[0] || "Failed to create role";
      toast.error(errorMessage);
    },
  });

  const resetForm = () => {
    setFormData({
      roleName: "",
      roleType: "manager",
      modules: [],
    });
    setShowModuleSelect(false);
  };

  const handleOpenChange = (newOpen: boolean) => {
    if (!newOpen) {
      resetForm();
    }
    onOpenChange(newOpen);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    // Basic validation
    if (!formData.roleName.trim()) {
      toast.error("Please enter a role name");
      return;
    }

    if (formData.modules.length === 0) {
      toast.error("Please select at least one module");
      return;
    }

    // Validate that each module has at least one permission
    for (const moduleItem of formData.modules) {
      if (moduleItem.permissions.length === 0) {
        const moduleName =
          modulesData?.data.find((m) => m.id === moduleItem.id)?.moduleName ||
          "Unknown";
        toast.error(
          `Please select at least one permission for ${moduleName} module`,
        );
        return;
      }
    }

    createMutation.mutate({
      roleName: formatRoleNameWithType(formData.roleName, formData.roleType),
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
    setShowModuleSelect(false); // Hide dropdown after selection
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

  const getPermissionName = (permissionId: number) => {
    return (
      permissionsData?.data.find((p) => p.id === permissionId)
        ?.permissionName || "Unknown"
    );
  };

  const isPermissionSelected = (moduleId: number, permissionId: number) => {
    const moduleItem = formData.modules.find((m) => m.id === moduleId);
    return moduleItem?.permissions.includes(permissionId) || false;
  };

  if (modulesError || permissionsError) {
    return (
      <Dialog open={open} onOpenChange={handleOpenChange}>
        <DialogContent className="max-h-[90vh] max-w-4xl overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Shield className="h-5 w-5" />
              Create New Role
            </DialogTitle>
            <DialogDescription>
              Failed to load required data. Please try again.
            </DialogDescription>
          </DialogHeader>
          <div className="py-8 text-center">
            <p className="text-muted-foreground">
              Error loading modules or permissions. Please refresh and try
              again.
            </p>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => handleOpenChange(false)}>
              Close
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    );
  }

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent className="max-h-[90vh] max-w-4xl overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Shield className="h-5 w-5" />
            Create New Role
          </DialogTitle>
          <DialogDescription>
            Create a new role by selecting modules and assigning permissions for
            each module.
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
                disabled={createMutation.isPending}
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
                disabled={createMutation.isPending}
              />
            </div>

            {/* Module Selection */}
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <Label>Modules & Permissions *</Label>
                <div className="flex items-center gap-2">
                  {modulesLoading || permissionsLoading ? (
                    <Skeleton className="h-10 w-32" />
                  ) : (
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={() => setShowModuleSelect(true)}
                      disabled={
                        createMutation.isPending ||
                        getAvailableModules().length === 0
                      }
                      className="flex items-center gap-2"
                    >
                      <Plus className="h-4 w-4" />
                      Add Module
                    </Button>
                  )}
                </div>
              </div>

              {/* Module Selection Dropdown - appears on separate line when button is clicked */}
              {showModuleSelect && (
                <div className="space-y-2">
                  <Label>Select Module</Label>
                  <Select
                    onValueChange={(value) => handleAddModule(parseInt(value))}
                    disabled={createMutation.isPending}
                  >
                    <SelectTrigger className="w-full">
                      <SelectValue placeholder="Choose a module to add" />
                    </SelectTrigger>
                    <SelectContent>
                      {getAvailableModules().map((module) => (
                        <SelectItem
                          key={module.id}
                          value={module.id.toString()}
                        >
                          <div className="flex items-center gap-2">
                            <Settings className="h-4 w-4" />
                            {module.moduleName}
                          </div>
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              )}

              {/* Selected Modules */}
              <div className="space-y-4">
                {formData.modules.length === 0 ? (
                  <Card>
                    <CardContent className="pt-6">
                      <div className="text-muted-foreground text-center">
                        <Settings className="mx-auto mb-2 h-12 w-12 opacity-50" />
                        <p>No modules selected</p>
                        <p className="text-sm">
                          Add modules to assign permissions
                        </p>
                      </div>
                    </CardContent>
                  </Card>
                ) : (
                  formData.modules.map((module) => (
                    <Card key={module.id}>
                      <CardHeader className="pb-3">
                        <div className="flex items-center justify-between">
                          <CardTitle className="flex items-center gap-2 text-lg">
                            <Settings className="h-5 w-5" />
                            {getModuleName(module.id)}
                          </CardTitle>
                          <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            onClick={() => handleRemoveModule(module.id)}
                            disabled={createMutation.isPending}
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </div>
                      </CardHeader>
                      <CardContent>
                        <div className="space-y-3">
                          <Label className="text-sm font-medium">
                            Permissions
                          </Label>
                          {permissionsLoading ? (
                            <div className="grid grid-cols-2 gap-3 md:grid-cols-3">
                              {Array.from({ length: 6 }).map((_, i) => (
                                <Skeleton key={i} className="h-10" />
                              ))}
                            </div>
                          ) : (
                            <div className="grid grid-cols-2 gap-3 md:grid-cols-3">
                              {permissionsData?.data.map((permission) => (
                                <div
                                  key={permission.id}
                                  className="hover:bg-muted/50 flex items-center space-x-2 rounded-lg border p-2"
                                >
                                  <Checkbox
                                    id={`${module.id}-${permission.id}`}
                                    checked={isPermissionSelected(
                                      module.id,
                                      permission.id,
                                    )}
                                    onCheckedChange={(checked) =>
                                      handlePermissionChange(
                                        module.id,
                                        permission.id,
                                        checked as boolean,
                                      )
                                    }
                                    disabled={createMutation.isPending}
                                  />
                                  <Label
                                    htmlFor={`${module.id}-${permission.id}`}
                                    className="cursor-pointer text-sm font-medium"
                                  >
                                    {permission.permissionName}
                                  </Label>
                                </div>
                              ))}
                            </div>
                          )}
                          {module.permissions.length > 0 && (
                            <div className="pt-2">
                              <Label className="text-muted-foreground text-xs">
                                Selected:
                              </Label>
                              <div className="mt-1 flex flex-wrap gap-1">
                                {module.permissions.map((permissionId) => (
                                  <Badge
                                    key={permissionId}
                                    variant="secondary"
                                    className="text-xs"
                                  >
                                    {getPermissionName(permissionId)}
                                  </Badge>
                                ))}
                              </div>
                            </div>
                          )}
                        </div>
                      </CardContent>
                    </Card>
                  ))
                )}
              </div>
            </div>
          </div>

          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => handleOpenChange(false)}
              disabled={createMutation.isPending}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              disabled={
                createMutation.isPending || modulesLoading || permissionsLoading
              }
            >
              {createMutation.isPending ? "Creating..." : "Create Role"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
