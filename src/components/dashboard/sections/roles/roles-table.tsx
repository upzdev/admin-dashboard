"use client";

import { useState } from "react";
import { DataTable } from "@/components/ui/data-table/data-table";
import { createRolesColumns } from "./roles-data-column";
import { ViewRoleDialog } from "./view-role-dialog";
import { CreateRoleDialog } from "./create-role-dialog";
import { EditRoleDialog } from "./edit-role-dialog";
import { Button } from "@/components/ui/button";
import { Plus, Shield } from "lucide-react";

export function RolesTable() {
  // Dialog states
  const [viewDialogOpen, setViewDialogOpen] = useState(false);
  const [createDialogOpen, setCreateDialogOpen] = useState(false);
  const [editDialogOpen, setEditDialogOpen] = useState(false);
  const [selectedRoleId, setSelectedRoleId] = useState<number | null>(null);

  // Handle view role
  const handleView = (roleId: number) => {
    setSelectedRoleId(roleId);
    setViewDialogOpen(true);
  };

  // Handle edit role
  const handleEdit = (roleId: number) => {
    setSelectedRoleId(roleId);
    setEditDialogOpen(true);
  };

  // Handle create role
  const handleCreate = () => {
    setCreateDialogOpen(true);
  };

  const columns = createRolesColumns(handleView, handleEdit);

  return (
    <>
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <div className="flex items-center gap-2">
              <Shield className="text-primary h-6 w-6" />
              <h1 className="text-2xl font-bold">Roles & Permissions</h1>
            </div>
            <p className="text-muted-foreground">
              Manage user roles and their module permissions
            </p>
          </div>
          <Button onClick={handleCreate}>
            <Plus className="mr-2 h-4 w-4" />
            Add Role
          </Button>
        </div>

        <DataTable
          columns={columns}
          queryKey="roles"
          apiUrl="/grants/roles"
          searchPlaceholder="Search roles..."
          filterableColumns={[
            {
              id: "roleName",
              title: "Role Name",
              options: [],
            },
          ]}
        />
      </div>

      {/* View Role Dialog */}
      <ViewRoleDialog
        open={viewDialogOpen}
        onOpenChange={setViewDialogOpen}
        roleId={selectedRoleId}
      />

      {/* Create Role Dialog */}
      <CreateRoleDialog
        open={createDialogOpen}
        onOpenChange={setCreateDialogOpen}
      />

      {/* Edit Role Dialog */}
      <EditRoleDialog
        open={editDialogOpen}
        onOpenChange={setEditDialogOpen}
        roleId={selectedRoleId}
      />
    </>
  );
}
