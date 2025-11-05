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
      const response = await apiClient.post<AddStaffApiResponse>(
        "/staff",
        data,
      );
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
      <DialogContent className="max-h-[90vh] w-[95vw] max-w-2xl overflow-hidden sm:w-full">
        <DialogHeader className="space-y-2 sm:space-y-3">
          <DialogTitle className="text-lg sm:text-xl">
            Add New Staff Member
          </DialogTitle>
          <DialogDescription className="text-sm sm:text-base">
            Fill in the details below to add a new staff member to your
            organization.
          </DialogDescription>
        </DialogHeader>

        <Form {...form}>
          <form
            onSubmit={form.handleSubmit(onSubmit)}
            className="space-y-4 sm:space-y-6"
          >
            <div className="max-h-[50vh] overflow-y-auto pr-2 sm:max-h-[60vh] sm:pr-4">
              <div className="space-y-3 sm:space-y-4">
                {/* Staff Details */}
                <div className="space-y-3 sm:space-y-4">
                  <h3 className="text-base font-medium sm:text-lg">
                    Staff Details
                  </h3>

                  <FormField
                    control={form.control}
                    name="staffName"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel className="text-sm sm:text-base">
                          Staff Name
                        </FormLabel>
                        <FormControl>
                          <Input
                            placeholder="Enter staff name"
                            className="h-10 text-sm sm:h-11 sm:text-base"
                            {...field}
                          />
                        </FormControl>
                        <FormMessage className="text-xs sm:text-sm" />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="email"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel className="text-sm sm:text-base">
                          Email Address
                        </FormLabel>
                        <FormControl>
                          <Input
                            type="email"
                            placeholder="Enter email address"
                            className="h-10 text-sm sm:h-11 sm:text-base"
                            {...field}
                          />
                        </FormControl>
                        <FormMessage className="text-xs sm:text-sm" />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="mobile"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel className="text-sm sm:text-base">
                          Mobile Number
                        </FormLabel>
                        <FormControl>
                          <Input
                            placeholder="Enter mobile number"
                            className="h-10 text-sm sm:h-11 sm:text-base"
                            {...field}
                          />
                        </FormControl>
                        <FormMessage className="text-xs sm:text-sm" />
                      </FormItem>
                    )}
                  />
                </div>

                <Separator />

                {/* Role Selection */}
                <div className="space-y-3 sm:space-y-4">
                  <h3 className="text-base font-medium sm:text-lg">
                    Role Assignment
                  </h3>

                  <FormField
                    control={form.control}
                    name="roles"
                    render={() => (
                      <FormItem>
                        <FormLabel className="text-sm sm:text-base">
                          Select Roles
                        </FormLabel>
                        <FormControl>
                          <div className="space-y-2 sm:space-y-3">
                            {isLoading && (
                              <div className="text-muted-foreground text-xs sm:text-sm">
                                Loading roles...
                              </div>
                            )}

                            {hasError && (
                              <div className="text-destructive text-xs sm:text-sm">
                                Failed to load roles. Please try again.
                              </div>
                            )}

                            {rolesData?.data?.map((role: Role) => (
                              <div
                                key={role.id}
                                className="hover:bg-muted/50 flex items-center space-x-2 rounded-md p-2 sm:space-x-3 sm:p-3"
                              >
                                <Checkbox
                                  id={`role-${role.id}`}
                                  checked={selectedRoles.includes(role.id)}
                                  onCheckedChange={() =>
                                    handleRoleToggle(role.id)
                                  }
                                  className="h-4 w-4 sm:h-5 sm:w-5"
                                />
                                <label
                                  htmlFor={`role-${role.id}`}
                                  className="flex-1 cursor-pointer text-sm leading-none font-medium peer-disabled:cursor-not-allowed peer-disabled:opacity-70 sm:text-base"
                                >
                                  {role.roleName}
                                </label>
                              </div>
                            ))}
                          </div>
                        </FormControl>
                        <FormMessage className="text-xs sm:text-sm" />
                      </FormItem>
                    )}
                  />
                </div>
              </div>
            </div>

            <DialogFooter className="flex-col-reverse gap-2 pt-4 sm:flex-row sm:gap-0 sm:pt-6">
              <Button
                type="button"
                variant="outline"
                onClick={() => handleDialogClose(false)}
                disabled={addStaffMutation.isPending}
                className="h-10 w-full text-sm sm:h-11 sm:w-auto sm:text-base"
              >
                Cancel
              </Button>
              <Button
                type="submit"
                disabled={addStaffMutation.isPending || isLoading || hasError}
                className="h-10 w-full text-sm sm:h-11 sm:w-auto sm:text-base"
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
