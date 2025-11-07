"use client";

import { useState, useMemo } from "react";
import { useParams, useRouter } from "next/navigation";
import { useQueryClient } from "@tanstack/react-query";
import { DataTable } from "@/components/ui/data-table/data-table";
import { createBranchColumns } from "./branches-data-columns";
import { Button } from "@/components/ui/button";
import { Plus, Building2 } from "lucide-react";
import { usePermissions } from "@/hooks/use-auth";
import { useAuthStore } from "@/store/auth-store";
import { BrandSelector } from "./brand-selector";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { EditBranchDialog } from "./edit-branch-dialog";
import { CreateBranchDialog } from "./create-branch-dialog";
import { DeleteBranchDialog } from "./delete-branch-dialog";
import { ChangeBranchStatusDialog } from "./change-branch-status-dialog";
import { Branch } from "@/types/branch";

export function BranchesList() {
  const params = useParams();
  const router = useRouter();
  const locale = (params.locale as string) || "en";
  const { can } = usePermissions();
  const user = useAuthStore((state) => state.user);
  const isLoading = useAuthStore((state) => state.isLoading);
  const queryClient = useQueryClient();

  // Modal states
  const [editDialogOpen, setEditDialogOpen] = useState(false);
  const [createDialogOpen, setCreateDialogOpen] = useState(false);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [changeStatusDialogOpen, setChangeStatusDialogOpen] = useState(false);

  // Selected branch states
  const [selectedBranchId, setSelectedBranchId] = useState<number | null>(null);
  const [branchToDelete, setBranchToDelete] = useState<Branch | null>(null);

  // Determine if user is super-admin
  const isSuperAdmin = useMemo(() => {
    const isAdmin = user?.roles.some((role) => role === "SUPER-ADMIN");
    return isAdmin;
  }, [user?.roles]);

  // State for selected brand (only for super-admin)
  const [selectedBrandId, setSelectedBrandId] = useState<string | null>(null);

  // Determine API URL based on role
  const apiUrl = useMemo(() => {
    if (isSuperAdmin) {
      // Super-admin needs to select a brand first
      if (!selectedBrandId) return null;
      return `/branch/list-branch/${selectedBrandId}`;
    }
    // Manager uses the default endpoint
    return "/branch/list-branch";
  }, [isSuperAdmin, selectedBrandId]);

  const handleView = (branchId: number) => {
    router.push(`/${locale}/dashboard/branches/${branchId}`);
  };

  const handleEdit = (branchId: number) => {
    setSelectedBranchId(branchId);
    setEditDialogOpen(true);
  };

  const handleDelete = (branch: Branch) => {
    setBranchToDelete(branch);
    setDeleteDialogOpen(true);
  };

  const handleChangeStatus = (branchId: number) => {
    setSelectedBranchId(branchId);
    setChangeStatusDialogOpen(true);
  };

  const handleAddBranch = () => {
    setCreateDialogOpen(true);
  };

  const columns = createBranchColumns(
    handleView,
    handleEdit,
    handleDelete,
    handleChangeStatus,
    isSuperAdmin, // Show brand info only for super-admin
  );

  const filterableColumns = [
    {
      id: "operationalStatus",
      title: "Operational Status",
      options: [
        { label: "Active", value: "Active" },
        { label: "Inactive", value: "Inactive" },
      ],
    },
    {
      id: "status",
      title: "Status",
      options: [
        { label: "Active", value: "Active" },
        { label: "Pending", value: "Pending" },
        { label: "Inactive", value: "Inactive" },
      ],
    },
  ];

  // Show loading state
  if (isLoading) {
    return (
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-bold">Branches</h1>
          <p className="text-muted-foreground">Loading...</p>
        </div>
      </div>
    );
  }

  // Show error if no user
  if (!user) {
    return (
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-bold">Branches</h1>
          <Alert variant="destructive">
            <AlertDescription>
              Unable to load user information. Please try logging in again.
            </AlertDescription>
          </Alert>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Branches</h1>
        <p className="text-muted-foreground">
          Manage branches and their locations
        </p>
      </div>

      {/* Brand Selector for Super-Admin */}
      {isSuperAdmin && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Building2 className="h-5 w-5" />
              Select Brand
            </CardTitle>
            <CardDescription>
              Choose a brand to view and manage its branches
            </CardDescription>
          </CardHeader>
          <CardContent>
            <BrandSelector
              selectedBrandId={selectedBrandId}
              onBrandChange={setSelectedBrandId}
            />
          </CardContent>
        </Card>
      )}

      {/* Show alert if super-admin hasn't selected a brand */}
      {isSuperAdmin && !selectedBrandId ? (
        <Alert>
          <Building2 className="h-4 w-4" />
          <AlertDescription>
            Please select a brand above to view its branches.
          </AlertDescription>
        </Alert>
      ) : (
        <DataTable
          columns={columns}
          queryKey={isSuperAdmin ? `branches-${selectedBrandId}` : "branches"}
          apiUrl={apiUrl!}
          searchPlaceholder="Search branches..."
          filterableColumns={filterableColumns}
          zeroBasedPagination={true}
          actions={
            can("BRANCHES", "CREATE") && (
              <Button size="sm" onClick={handleAddBranch}>
                <Plus className="mr-2 h-4 w-4" />
                Add Branch
              </Button>
            )
          }
        />
      )}

      {/* Modal Components */}
      <EditBranchDialog
        open={editDialogOpen}
        onOpenChange={setEditDialogOpen}
        branchId={selectedBranchId}
        onSuccess={() => {
          queryClient.invalidateQueries({
            queryKey: isSuperAdmin
              ? [`branches-${selectedBrandId}`]
              : ["branches"],
          });
        }}
      />

      <CreateBranchDialog
        open={createDialogOpen}
        onOpenChange={setCreateDialogOpen}
        brandId={isSuperAdmin ? selectedBrandId || undefined : undefined}
        onSuccess={() => {
          queryClient.invalidateQueries({
            queryKey: isSuperAdmin
              ? [`branches-${selectedBrandId}`]
              : ["branches"],
          });
        }}
      />

      <DeleteBranchDialog
        open={deleteDialogOpen}
        onOpenChange={setDeleteDialogOpen}
        branch={branchToDelete}
        onSuccess={() => {
          queryClient.invalidateQueries({
            queryKey: isSuperAdmin
              ? [`branches-${selectedBrandId}`]
              : ["branches"],
          });
        }}
      />

      <ChangeBranchStatusDialog
        open={changeStatusDialogOpen}
        onOpenChange={setChangeStatusDialogOpen}
        branchId={selectedBranchId}
        onSuccess={() => {
          queryClient.invalidateQueries({
            queryKey: isSuperAdmin
              ? [`branches-${selectedBrandId}`]
              : ["branches"],
          });
        }}
      />
    </div>
  );
}
