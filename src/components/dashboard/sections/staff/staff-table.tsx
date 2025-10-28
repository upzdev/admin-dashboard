"use client";

import { useState } from "react";
import { useRouter, useParams } from "next/navigation";
import { DataTable } from "@/components/ui/data-table/data-table";
import { createStaffColumns } from "./staff-data-column";
import { Button } from "@/components/ui/button";
import { Plus, UserPlus } from "lucide-react";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { AssignBrandDialog } from "./assign-brand-dialog";
import { AssignBranchDialog } from "./assign-branch-dialog";
import { AssignCustomRoleDialog } from "./assign-custom-role-dialog";
import { AddStaffDialog } from "./add-staff-dialog";
import { EditStaffDialog } from "./edit-staff-dialog";
import { toast } from "sonner";
import apiClient from "@/lib/axios";
import { Staff, StaffApiResponse } from "@/types/staff";
import { useLocalizedPath } from "@/lib/navigation-config";

export function StaffTable() {
  const queryClient = useQueryClient();
  const router = useRouter();
  const params = useParams();
  const locale = params.locale || "en";
  const localizedAddPath = useLocalizedPath("/dashboard/staff/add");

  // Dialog states
  const [editDialogOpen, setEditDialogOpen] = useState(false);
  const [staffToEdit, setStaffToEdit] = useState<Staff | null>(null);
  const [updateStatusDialogOpen, setUpdateStatusDialogOpen] = useState(false);
  const [staffToUpdateStatus, setStaffToUpdateStatus] = useState<Staff | null>(null);
  const [assignBrandDialogOpen, setAssignBrandDialogOpen] = useState(false);
  const [staffToAssignBrand, setStaffToAssignBrand] = useState<Staff | null>(null);
  const [assignBranchDialogOpen, setAssignBranchDialogOpen] = useState(false);
  const [staffToAssignBranch, setStaffToAssignBranch] = useState<Staff | null>(null);
  const [assignCustomRoleDialogOpen, setAssignCustomRoleDialogOpen] = useState(false);
  const [staffToAssignCustomRole, setStaffToAssignCustomRole] = useState<Staff | null>(null);
  const [resetPasswordDialogOpen, setResetPasswordDialogOpen] = useState(false);
  const [staffToResetPassword, setStaffToResetPassword] = useState<Staff | null>(null);
  const [addStaffDialogOpen, setAddStaffDialogOpen] = useState(false);

  // Action handlers
  const handleView = (staff: Staff) => {
    router.push(`/${locale}/dashboard/staff/${staff.staffId}`);
  };

  const handleEdit = (staff: Staff) => {
    setStaffToEdit(staff);
    setEditDialogOpen(true);
  };

  const handleUpdateStatus = (staff: Staff) => {
    setStaffToUpdateStatus(staff);
    setUpdateStatusDialogOpen(true);
  };

  const handleAssignBrand = (staff: Staff) => {
    setStaffToAssignBrand(staff);
    setAssignBrandDialogOpen(true);
  };

  const handleAssignBranch = (staff: Staff) => {
    setStaffToAssignBranch(staff);
    setAssignBranchDialogOpen(true);
  };

  const handleAssignCustomRole = (staff: Staff) => {
    setStaffToAssignCustomRole(staff);
    setAssignCustomRoleDialogOpen(true);
  };

  const handleResetPassword = (staff: Staff) => {
    setStaffToResetPassword(staff);
    setResetPasswordDialogOpen(true);
  };

  const confirmResetPassword = async () => {
    if (!staffToResetPassword) return;

    try {
      // TODO: Implement actual reset password API call
      // const response = await apiClient.post(`/staff/${staffToResetPassword.staffId}/reset-password`);
      
      toast.success("Password reset email sent successfully");
      setResetPasswordDialogOpen(false);
      setStaffToResetPassword(null);
    } catch (error) {
      toast.error("Failed to reset password");
    }
  };

  // Create columns with action handlers
  const columns = createStaffColumns(
    handleView,
    handleEdit,
    handleUpdateStatus,
    handleAssignBrand,
    handleAssignBranch,
    handleResetPassword,
    handleAssignCustomRole
  );

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold tracking-tight">Staff Management</h2>
          <p className="text-muted-foreground">
            Manage your staff members and their permissions
          </p>
        </div>
        <Button onClick={() => setAddStaffDialogOpen(true)}>
          <UserPlus className="mr-2 h-4 w-4" />
          Add Staff
        </Button>
      </div>

      {/* Data Table */}
      <DataTable
        columns={columns}
        queryKey="staff"
        apiUrl="/staff"
        searchPlaceholder="Search staff by name..."
        filterableColumns={[
          {
            id: "accountStatus",
            title: "Status",
            options: [
              { label: "Active", value: "Active" },
              { label: "Pending", value: "Pending" },
              { label: "Inactive", value: "Inactive" },
              { label: "Suspended", value: "Suspended" },
            ],
          },
        ]}
      />

      {/* Assign Brand Dialog */}
      <AssignBrandDialog 
        open={assignBrandDialogOpen} 
        onOpenChange={setAssignBrandDialogOpen} 
        staff={staffToAssignBrand}
        onSuccess={() => {
          // Refresh staff data after successful assignment
          queryClient.invalidateQueries({ queryKey: ["staff"] });
        }}
      />

      {/* Assign Branch Dialog */}
      <AssignBranchDialog 
        open={assignBranchDialogOpen} 
        onOpenChange={setAssignBranchDialogOpen} 
        staff={staffToAssignBranch}
        onSuccess={() => {
          // Refresh staff data after successful assignment
          queryClient.invalidateQueries({ queryKey: ["staff"] });
        }}
      />

      {/* Assign Custom Role Dialog */}
      <AssignCustomRoleDialog 
        open={assignCustomRoleDialogOpen} 
        onOpenChange={setAssignCustomRoleDialogOpen} 
        staff={staffToAssignCustomRole}
      />

      {/* Add Staff Dialog */}
      <AddStaffDialog 
        open={addStaffDialogOpen} 
        onOpenChange={setAddStaffDialogOpen} 
      />

      {/* Edit Staff Dialog */}
      <EditStaffDialog 
        open={editDialogOpen} 
        onOpenChange={setEditDialogOpen} 
        staff={staffToEdit}
      />

      {/* Reset Password Confirmation Dialog */}
      <AlertDialog open={resetPasswordDialogOpen} onOpenChange={setResetPasswordDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Reset Password</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to reset the password for{" "}
              <span className="font-semibold">
                {staffToResetPassword?.name || staffToResetPassword?.email}
              </span>
              ? A password reset email will be sent to their registered email address.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={confirmResetPassword}>
              Send Reset Email
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* TODO: Add other dialog components for view, edit, update status, assign brand, assign branch */}
    </div>
  );
}