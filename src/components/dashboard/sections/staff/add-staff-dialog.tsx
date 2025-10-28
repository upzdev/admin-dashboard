"use client";

import { useState } from "react";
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
import { AddStaffRequest, AddStaffApiResponse } from "@/types/staff";
import { RolesApiResponse, Role } from "@/types/role";

const addStaffSchema = z.object({
  staffName: z.string().min(1, "Staff name is required"),
  email: z.string().email("Please enter a valid email address"),
  mobile: z.string().min(1, "Mobile number is required"),
  roles: z.array(z.number()).min(1, "At least one role must be selected"),
});

type AddStaffFormData = z.infer<typeof addStaffSchema>;

interface AddStaffDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function AddStaffDialog({ open, onOpenChange }: AddStaffDialogProps) {
  const queryClient = useQueryClient();
  const [selectedRoles, setSelectedRoles] = useState<number[]>([]);

  const form = useForm<AddStaffFormData>({
    resolver: zodResolver(addStaffSchema),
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

  // Add staff mutation
  const addStaffMutation = useMutation({
    mutationFn: async (data: AddStaffRequest) => {
      const response = await apiClient.post<AddStaffApiResponse>("/staff", data);
      return response.data;
    },
    onSuccess: () => {
      toast.success("Staff member added successfully");
      queryClient.invalidateQueries({ queryKey: ["staff"] });
      onOpenChange(false);
      form.reset();
      setSelectedRoles([]);
    },
    onError: (error: Error) => {
      const errorMessage = error?.message || "Failed to add staff member";
      toast.error(errorMessage);
    },
  });

  const handleRoleToggle = (roleId: number) => {
    setSelectedRoles((prev) => {
      const newRoles = prev.includes(roleId)
        ? prev.filter((id) => id !== roleId)
        : [...prev, roleId];
      
      form.setValue("roles", newRoles);
      return newRoles;
    });
  };

  const onSubmit = (data: AddStaffFormData) => {
    addStaffMutation.mutate({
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

  const isLoading = rolesLoading;
  const hasError = !!rolesError;

  return (
    <Dialog open={open} onOpenChange={handleDialogClose}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-hidden">
        <DialogHeader>
          <DialogTitle>Add New Staff Member</DialogTitle>
          <DialogDescription>
            Fill in the details below to add a new staff member to your organization.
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
                disabled={addStaffMutation.isPending}
              >
                Cancel
              </Button>
              <Button
                type="submit"
                disabled={addStaffMutation.isPending || isLoading || hasError}
              >
                {addStaffMutation.isPending ? "Adding..." : "Add Staff Member"}
              </Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}