"use client";

import { useState, useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { z } from "zod";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Checkbox } from "@/components/ui/checkbox";
import { Separator } from "@/components/ui/separator";
import apiClient from "@/lib/axios";
import { EditStaffRequest, EditStaffApiResponse, Staff, StaffRolesApiResponse, StaffWithRoles } from "@/types/staff";
import { RolesApiResponse, Role } from "@/types/role";

const editStaffSchema = z.object({
  staffName: z.string().min(1, "Staff name is required"),
  email: z.string().email("Please enter a valid email address"),
  mobile: z.string().min(1, "Mobile number is required"),
  roles: z.array(z.number()).min(1, "At least one role must be selected"),
});

type EditStaffFormData = z.infer<typeof editStaffSchema>;

interface EditStaffDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  staff: Staff | null;
}

export function EditStaffDialog({ open, onOpenChange, staff }: EditStaffDialogProps) {
  const queryClient = useQueryClient();
  const [selectedRoles, setSelectedRoles] = useState<number[]>([]);

  const form = useForm<EditStaffFormData>({
    resolver: zodResolver(editStaffSchema),
    defaultValues: {
      staffName: "",
      email: "",
      mobile: "",
      roles: [],
    },
  });

  // Fetch available roles
  const {
    data: rolesData,
    isLoading: rolesLoading,
    error: rolesError,
  } = useQuery({
    queryKey: ["roles"],
    queryFn: async () => {
      const response = await apiClient.get<RolesApiResponse>("/grants/roles");
      return response.data;
    },
    enabled: open,
  });

  // Fetch staff roles for pre-population
  const {
    data: staffRolesData,
    isLoading: staffRolesLoading,
    error: staffRolesError,
  } = useQuery({
    queryKey: ["staff-roles", staff?.staffId],
    queryFn: async (): Promise<StaffWithRoles | null> => {
      if (!staff?.staffId) return null;
      
      const response = await apiClient.get<StaffRolesApiResponse>(`/staff/roles/${staff.staffId}`);
      
      if (response.data.hasError) {
        throw new Error(response.data.messages?.join(", ") || "Failed to fetch staff roles");
      }
      
      return response.data.data;
    },
    enabled: open && !!staff?.staffId,
  });

  // Edit staff mutation
  const editStaffMutation = useMutation({
    mutationFn: async (data: EditStaffRequest) => {
      if (!staff?.staffId) throw new Error("No staff ID provided");
      
      const response = await apiClient.put<EditStaffApiResponse>(
        `/staff/update-staff-details/${staff.staffId}`, 
        data
      );
      return response.data;
    },
    onSuccess: () => {
      toast.success("Staff details updated successfully");
      queryClient.invalidateQueries({ queryKey: ["staff"] });
      queryClient.invalidateQueries({ queryKey: ["staff-details", staff?.staffId] });
      queryClient.invalidateQueries({ queryKey: ["staff-roles", staff?.staffId] });
      onOpenChange(false);
    },
    onError: (error: Error) => {
      const errorMessage = error?.message || "Failed to update staff details";
      toast.error(errorMessage);
    },
  });

  // Pre-populate form when staff data is available
  useEffect(() => {
    if (staff && staffRolesData && open) {
      const staffRoleIds = staffRolesData.roles.map((role: Role) => role.id);
      
      form.reset({
        staffName: staffRolesData.name || staff.name || "",
        email: staffRolesData.email || staff.email,
        mobile: staffRolesData.mobile || staff.mobile,
        roles: staffRoleIds,
      });
      
      setSelectedRoles(staffRoleIds);
    }
  }, [staff, staffRolesData, open, form]);

  const handleRoleToggle = (roleId: number) => {
    setSelectedRoles((prev) => {
      const newRoles = prev.includes(roleId)
        ? prev.filter((id) => id !== roleId)
        : [...prev, roleId];
      
      form.setValue("roles", newRoles);
      return newRoles;
    });
  };

  const onSubmit = (data: EditStaffFormData) => {
    editStaffMutation.mutate({
      ...data,
      roles: selectedRoles,
    });
  };

  const handleDialogClose = (open: boolean) => {
    if (!open) {
      form.reset();
      setSelectedRoles([]);
    }
    onOpenChange(open);
  };

  const isLoading = rolesLoading || staffRolesLoading;
  const hasError = !!rolesError || !!staffRolesError;

  if (!staff) return null;

  return (
    <Dialog open={open} onOpenChange={handleDialogClose}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-hidden">
        <DialogHeader>
          <DialogTitle>Edit Staff Member</DialogTitle>
          <DialogDescription>
            Update the details for {staff.name || staff.email}.
          </DialogDescription>
        </DialogHeader>

        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
              <div className="max-h-[60vh] overflow-y-auto pr-4">
                <div className="space-y-4">
                  {/* Staff Details */}
                  <div className="space-y-4">
                    <h3 className="text-lg font-medium">Staff Details</h3>
                    
                    <FormField
                      control={form.control}
                      name="staffName"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Staff Name</FormLabel>
                          <FormControl>
                            <Input placeholder="Enter staff name" {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <FormField
                      control={form.control}
                      name="email"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Email Address</FormLabel>
                          <FormControl>
                            <Input 
                              type="email" 
                              placeholder="Enter email address" 
                              {...field} 
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <FormField
                      control={form.control}
                      name="mobile"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Mobile Number</FormLabel>
                          <FormControl>
                            <Input placeholder="Enter mobile number" {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>

                  <Separator />

                  {/* Role Selection */}
                  <div className="space-y-4">
                    <h3 className="text-lg font-medium">Role Assignment</h3>
                    
                    <FormField
                      control={form.control}
                      name="roles"
                      render={() => (
                        <FormItem>
                          <FormLabel>Select Roles</FormLabel>
                          <FormControl>
                            <div className="space-y-2">
                              {isLoading && (
                                <div className="text-sm text-muted-foreground">
                                  Loading roles...
                                </div>
                              )}
                              
                              {hasError && (
                                <div className="text-sm text-destructive">
                                  Failed to load roles. Please try again.
                                </div>
                              )}
                              
                              {rolesData?.data?.map((role: Role) => (
                                <div key={role.id} className="flex items-center space-x-2">
                                  <Checkbox
                                    id={`role-${role.id}`}
                                    checked={selectedRoles.includes(role.id)}
                                    onCheckedChange={() => handleRoleToggle(role.id)}
                                  />
                                  <label
                                    htmlFor={`role-${role.id}`}
                                    className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70"
                                  >
                                    {role.roleName}
                                  </label>
                                </div>
                              ))}
                            </div>
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>
                </div>
              </div>

            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                onClick={() => handleDialogClose(false)}
                disabled={editStaffMutation.isPending}
              >
                Cancel
              </Button>
              <Button
                type="submit"
                disabled={editStaffMutation.isPending || isLoading || hasError}
              >
                {editStaffMutation.isPending ? "Updating..." : "Update Staff Member"}
              </Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}