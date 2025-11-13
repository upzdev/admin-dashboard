"use client";

import { useMemo, useState } from "react";
import { DataTable } from "@/components/ui/data-table/data-table";
import { Building2 } from "lucide-react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { useAuthStore } from "@/store/auth-store";
import { BrandSelector } from "@/components/dashboard/sections/branches/brand-selector";
import { AddOnGroup, createAddOnGroupsColumns } from "./add-on-groups-columns";
import { toast } from "sonner";
import { EditAddOnGroupDialog } from "./edit-add-on-group-dialog";
import ViewAddOnGroupItemsDialog from "./view-add-on-group-items-dialog";

export function AddOnGroupsList() {
  const user = useAuthStore((state) => state.user);

  const isSuperAdmin = useMemo(() => {
    return user?.roles?.some((r) => r === "SUPER-ADMIN") || false;
  }, [user?.roles]);

  const [selectedBrandId, setSelectedBrandId] = useState<string | null>(null);

  const apiUrl = useMemo(() => {
    if (isSuperAdmin) {
      if (!selectedBrandId) return null;
      return `/add-on/groups?brandId=${selectedBrandId}`;
    }
    return "/add-on/groups";
  }, [isSuperAdmin, selectedBrandId]);

  const queryKey = isSuperAdmin
    ? `add-on-groups-${selectedBrandId}`
    : "add-on-groups";

  const [editDialogOpen, setEditDialogOpen] = useState(false);
  const [selectedGroup, setSelectedGroup] = useState<AddOnGroup | null>(null);
  const [itemsDialogOpen, setItemsDialogOpen] = useState(false);
  const [groupForItems, setGroupForItems] = useState<AddOnGroup | null>(null);
  const [createDialogOpen, setCreateDialogOpen] = useState(false);

  const filterableColumns = [
    {
      id: "status",
      title: "Status",
      options: [
        { label: "Active", value: "Active" },
        { label: "Inactive", value: "Inactive" },
      ],
    },
    {
      id: "productType",
      title: "Type",
      options: [
        { label: "Addons", value: "Addons" },
        { label: "Options", value: "Options" },
      ],
    },
  ];

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Add-on Groups</h1>
          <p className="text-muted-foreground">
            View add-on groups and their statuses
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Button
            onClick={() => {
              if (isSuperAdmin && !selectedBrandId) {
                toast.error("Please select a brand before creating a group");
                return;
              }
              setSelectedGroup(null);
              setCreateDialogOpen(true);
            }}
          >
            Create Group
          </Button>
        </div>
      </div>

      {isSuperAdmin && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Building2 className="h-5 w-5" />
              Select Brand
            </CardTitle>
            <CardDescription>
              Choose a brand to view its add-on groups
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

      {isSuperAdmin && !selectedBrandId ? (
        <Alert>
          <Building2 className="h-4 w-4" />
          <AlertDescription>
            Please select a brand above to view its add-on groups.
          </AlertDescription>
        </Alert>
      ) : (
        <DataTable
          columns={createAddOnGroupsColumns(
            isSuperAdmin,
            // onEditGroup
            (group) => {
              setSelectedGroup(group);
              setEditDialogOpen(true);
            },
            // onViewItems
            (group) => {
              setGroupForItems(group);
              setItemsDialogOpen(true);
            },
            // onAddItem
            (group) => {
              toast.info("Add addon/option to group", {
                description: `Group: ${group.nameEn}`,
              });
            },
            // onEditItem
            (group) => {
              toast.info("Edit addon/option (group item)", {
                description: `Group: ${group.nameEn}`,
              });
            },
            // onRemoveItem
            (group) => {
              toast.info("Remove group item", {
                description: `Group: ${group.nameEn}`,
              });
            },
          )}
          queryKey={queryKey}
          apiUrl={apiUrl!}
          searchPlaceholder="Search add-on groups..."
          filterableColumns={filterableColumns}
          zeroBasedPagination={false}
        />
      )}

      {/* Edit Add-on Group Dialog */}
      <EditAddOnGroupDialog
        open={editDialogOpen}
        onOpenChange={setEditDialogOpen}
        group={selectedGroup}
        brandId={
          isSuperAdmin ? selectedBrandId : (selectedGroup?.brandId ?? null)
        }
        queryKeyToInvalidate={queryKey}
        mode="edit"
      />
      <EditAddOnGroupDialog
        open={createDialogOpen}
        onOpenChange={setCreateDialogOpen}
        group={null}
        brandId={
          isSuperAdmin ? selectedBrandId : (selectedGroup?.brandId ?? null)
        }
        queryKeyToInvalidate={queryKey}
        mode="create"
      />
      <ViewAddOnGroupItemsDialog
        open={itemsDialogOpen}
        onOpenChange={setItemsDialogOpen}
        group={groupForItems}
      />
    </div>
  );
}
