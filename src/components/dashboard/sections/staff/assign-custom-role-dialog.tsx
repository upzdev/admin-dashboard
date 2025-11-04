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
import { Checkbox } from "@/components/ui/checkbox";
import { Skeleton } from "@/components/ui/skeleton";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { toast } from "sonner";
import { Trash2, Shield, Settings, Plus } from "lucide-react";
import apiClient from "@/lib/axios";
import {
  AppModulesApiResponse,
  PermissionsApiResponse,
} from "@/types/role";
import {
  AssignCustomRoleRequest,
  CustomRoleModuleRequest,
  AssignCustomRoleApiResponse,
  Staff,
} from "@/types/staff";

interface AssignCustomRoleDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  staff: Staff | null;
}

interface FormData {
  modules: CustomRoleModuleRequest[];
}

export function AssignCustomRoleDialog({ 
  open, 
  onOpenChange, 
  staff 
}: AssignCustomRoleDialogProps) {
  const queryClient = useQueryClient();
  const [formData, setFormData] = useState<FormData>({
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
      const response = await apiClient.get<AppModulesApiResponse>("/grants/app-modules");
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
      const response = await apiClient.get<PermissionsApiResponse>("/grants/permissions");
      return response.data;
    },
    enabled: open,
  });

  const assignMutation = useMutation({
    mutationFn: async (data: AssignCustomRoleRequest) => {
      if (!staff) throw new Error("No staff selected");
      const response = await apiClient.post<AssignCustomRoleApiResponse>(
        `/staff/assign-custom-privileges/${staff.staffId}`,
        data.modules
      );
      return response.data;
    },
    onSuccess: () => {
      toast.success("Custom role assigned successfully");
      queryClient.invalidateQueries({ queryKey: ["staff"] });
      queryClient.invalidateQueries({ queryKey: ["staff-roles", staff?.staffId] });
      handleOpenChange(false);
      resetForm();
    },
    onError: (error: Error & { response?: { data?: { messages?: string[] } } }) => {
      const errorMessage = error.response?.data?.messages?.[0] || "Failed to assign custom role";
      toast.error(errorMessage);
    },
  });

  const resetForm = () => {
    setFormData({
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

    if (!staff) {
      toast.error("No staff selected");
      return;
    }

    if (formData.modules.length === 0) {
      toast.error("Please select at least one module");
      return;
    }

    // Validate that each module has at least one permission
    for (const moduleItem of formData.modules) {
      if (moduleItem.permissions.length === 0) {
        const moduleName = modulesData?.data.find(m => m.id === moduleItem.id)?.moduleName || "Unknown";
        toast.error(`Please select at least one permission for ${moduleName} module`);
        return;
      }
    }

    assignMutation.mutate({
      modules: formData.modules,
    });
  };

  const handleAddModule = (moduleId: number) => {
    if (formData.modules.find(m => m.id === moduleId)) {
      toast.error("Module already added");
      return;
    }

    setFormData(prev => ({
      ...prev,
      modules: [...prev.modules, { id: moduleId, permissions: [] }],
    }));
    setShowModuleSelect(false);
  };

  const handleRemoveModule = (moduleId: number) => {
    setFormData(prev => ({
      ...prev,
      modules: prev.modules.filter(m => m.id !== moduleId),
    }));
  };

  const handlePermissionChange = (moduleId: number, permissionId: number, checked: boolean) => {
    setFormData(prev => ({
      ...prev,
      modules: prev.modules.map(moduleItem => {
        if (moduleItem.id === moduleId) {
          if (checked) {
            return {
              ...moduleItem,
              permissions: [...moduleItem.permissions, permissionId],
            };
          } else {
            return {
              ...moduleItem,
              permissions: moduleItem.permissions.filter(p => p !== permissionId),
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
      module => !formData.modules.find(m => m.id === module.id)
    );
  };

  const getModuleName = (moduleId: number) => {
    return modulesData?.data.find(m => m.id === moduleId)?.moduleName || "Unknown";
  };

  const getPermissionName = (permissionId: number) => {
    return permissionsData?.data.find(p => p.id === permissionId)?.permissionName || "Unknown";
  };

  const isPermissionSelected = (moduleId: number, permissionId: number) => {
    const moduleItem = formData.modules.find(m => m.id === moduleId);
    return moduleItem?.permissions.includes(permissionId) || false;
  };

  const isLoading = modulesLoading || permissionsLoading;
  const hasError = !!(modulesError || permissionsError);

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent className="max-w-4xl w-[95vw] sm:w-full max-h-[90vh] overflow-y-auto">
        <DialogHeader className="space-y-2 sm:space-y-3">
          <DialogTitle className="flex items-center gap-2 text-lg sm:text-xl">
            <Shield className="h-4 w-4 sm:h-5 sm:w-5" />
            Assign Custom Role
          </DialogTitle>
          <DialogDescription className="text-sm sm:text-base">
            Assign custom permissions to {staff?.name}. 
            Select modules and their specific permissions.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4 sm:space-y-6">
          {isLoading && (
            <div className="space-y-3 sm:space-y-4">
              <Skeleton className="h-4 w-full" />
              <Skeleton className="h-32 w-full" />
            </div>
          )}

          {hasError && (
            <div className="text-red-500 text-xs sm:text-sm">
              Failed to load modules and permissions. Please try again.
            </div>
          )}

          {!isLoading && !hasError && (
            <>
              {/* Module Selection */}
              <div className="space-y-3 sm:space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 sm:gap-0">
                  <Label className="text-sm sm:text-base font-medium">Modules & Permissions</Label>
                  <div className="relative">
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={() => setShowModuleSelect(!showModuleSelect)}
                      className="flex items-center gap-2 w-full sm:w-auto h-9 sm:h-10 text-xs sm:text-sm"
                    >
                      <Plus className="h-3 w-3 sm:h-4 sm:w-4" />
                      Add Module
                    </Button>
                    
                    {showModuleSelect && (
                      <div className="absolute top-full mt-2 right-0 z-50 w-full sm:w-64 bg-white border rounded-md shadow-lg">
                        <Select onValueChange={(value) => handleAddModule(parseInt(value))}>
                          <SelectTrigger className="w-full h-9 sm:h-10 text-xs sm:text-sm">
                            <SelectValue placeholder="Select a module" />
                          </SelectTrigger>
                          <SelectContent>
                            {getAvailableModules().map((module) => (
                              <SelectItem key={module.id} value={module.id.toString()}>
                                <span className="text-xs sm:text-sm">{module.moduleName}</span>
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>
                    )}
                  </div>
                </div>

                {formData.modules.length === 0 && (
                  <div className="text-center py-6 sm:py-8 text-gray-500 text-sm sm:text-base">
                    No modules selected. Click &quot;Add Module&quot; to get started.
                  </div>
                )}

                {/* Selected Modules */}
                <div className="space-y-3 sm:space-y-4">
                  {formData.modules.map((moduleItem) => (
                    <Card key={moduleItem.id} className="border">
                      <CardHeader className="pb-2 sm:pb-3 px-3 sm:px-6 pt-3 sm:pt-6">
                        <div className="flex items-center justify-between">
                          <CardTitle className="text-base sm:text-lg flex items-center gap-2">
                            <Settings className="h-4 w-4 sm:h-5 sm:w-5" />
                            <span className="truncate">{getModuleName(moduleItem.id)}</span>
                          </CardTitle>
                          <Button
                            type="button"
                            variant="ghost"
                            size="sm"
                            onClick={() => handleRemoveModule(moduleItem.id)}
                            className="text-red-500 hover:text-red-700 h-8 w-8 sm:h-9 sm:w-9 p-0"
                          >
                            <Trash2 className="h-3 w-3 sm:h-4 sm:w-4" />
                          </Button>
                        </div>
                      </CardHeader>
                      <CardContent className="px-3 sm:px-6 pb-3 sm:pb-6">
                        <div className="space-y-2 sm:space-y-3">
                          <Label className="text-xs sm:text-sm font-medium">Permissions</Label>
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 sm:gap-3">
                            {permissionsData?.data.map((permission) => (
                              <div key={permission.id} className="flex items-center space-x-2">
                                <Checkbox
                                  id={`${moduleItem.id}-${permission.id}`}
                                  checked={isPermissionSelected(moduleItem.id, permission.id)}
                                  onCheckedChange={(checked) =>
                                    handlePermissionChange(moduleItem.id, permission.id, !!checked)
                                  }
                                  className="h-4 w-4 sm:h-5 sm:w-5"
                                />
                                <Label
                                  htmlFor={`${moduleItem.id}-${permission.id}`}
                                  className="text-xs sm:text-sm font-normal cursor-pointer leading-tight"
                                >
                                  {permission.permissionName}
                                </Label>
                              </div>
                            ))}
                          </div>
                          {moduleItem.permissions.length > 0 && (
                            <div className="flex flex-wrap gap-1 mt-2">
                              {moduleItem.permissions.map((permissionId) => (
                                <Badge key={permissionId} variant="secondary" className="text-xs">
                                  {getPermissionName(permissionId)}
                                </Badge>
                              ))}
                            </div>
                          )}
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              </div>
            </>
          )}

          <DialogFooter className="flex-col-reverse sm:flex-row gap-2 sm:gap-0 pt-4 sm:pt-6">
            <Button
              type="button"
              variant="outline"
              onClick={() => handleOpenChange(false)}
              disabled={assignMutation.isPending}
              className="w-full sm:w-auto h-10 sm:h-11 text-sm sm:text-base"
            >
              Cancel
            </Button>
            <Button
              type="submit"
              disabled={assignMutation.isPending || isLoading || hasError}
              className="w-full sm:w-auto h-10 sm:h-11 text-sm sm:text-base"
            >
              {assignMutation.isPending ? "Assigning..." : "Assign Custom Role"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}