"use client";

import { useMemo, useState } from "react";
import { DataTable } from "@/components/ui/data-table/data-table";
import {
  MenuCategory,
  createMenuCategoryColumns,
} from "./menu-categories-columns";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Building2 } from "lucide-react";
import { useAuthStore } from "@/store/auth-store";
import { BrandSelector } from "@/components/dashboard/sections/branches/brand-selector";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import apiClient from "@/lib/axios";
import { toast } from "sonner";
import { EditMenuCategoryDialog } from "./edit-menu-category-dialog";
import { ChangeCategoryStatusDialog } from "./change-category-status-dialog";
import { CreateMenuCategoryDialog } from "./create-menu-category-dialog";
import { Button } from "@/components/ui/button";
import { Plus } from "lucide-react";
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

export function MenuCategoriesList() {
  const user = useAuthStore((state) => state.user);

  const isSuperAdmin = useMemo(() => {
    return user?.roles?.some((r) => r === "SUPER-ADMIN") || false;
  }, [user?.roles]);

  console.log("isSuperAdmin", isSuperAdmin);

  const [selectedBrandId, setSelectedBrandId] = useState<string | null>(null);

  const apiUrl = useMemo(() => {
    if (isSuperAdmin) {
      if (!selectedBrandId) return null;
      return `/menu/categories?brandId=${selectedBrandId}`;
    }
    return "/menu/categories";
  }, [isSuperAdmin, selectedBrandId]);

  const queryClient = useQueryClient();

  const [editDialogOpen, setEditDialogOpen] = useState(false);
  const [statusDialogOpen, setStatusDialogOpen] = useState(false);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [createDialogOpen, setCreateDialogOpen] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState<MenuCategory | null>(
    null,
  );
  // Status selection moved into ChangeCategoryStatusDialog

  const tableQueryKey = isSuperAdmin
    ? `menu-categories-${selectedBrandId}`
    : "menu-categories";

  // Status fetching and mutation live in ChangeCategoryStatusDialog

  const deleteMutation = useMutation({
    mutationFn: async (category: MenuCategory) => {
      return apiClient.delete(`/menu/category/${category.id}`);
    },
    onSuccess: () => {
      toast.success("Category deleted");
      setDeleteDialogOpen(false);
      queryClient.invalidateQueries({ queryKey: [tableQueryKey] });
    },
    onError: () => {
      toast.error("Failed to delete category");
    },
  });

  const handleEdit = (category: MenuCategory) => {
    setSelectedCategory(category);
    setEditDialogOpen(true);
  };

  const handleChangeStatus = (category: MenuCategory) => {
    setSelectedCategory(category);
    setStatusDialogOpen(true);
  };

  // Default selection handled inside ChangeCategoryStatusDialog

  const handleDelete = (category: MenuCategory) => {
    setSelectedCategory(category);
    setDeleteDialogOpen(true);
  };

  const columns = createMenuCategoryColumns(
    isSuperAdmin,
    handleEdit,
    handleDelete,
    handleChangeStatus,
  );

  const filterableColumns = [
    {
      id: "status",
      title: "Status",
      options: [
        { label: "Active", value: "Active" },
        { label: "Inactive", value: "Inactive" },
      ],
    },
  ];

  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-2xl font-bold">Menu Categories</h1>
        <p className="text-muted-foreground">
          View categories for a brand and their statuses
        </p>
      </div>

      {isSuperAdmin && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Building2 className="h-5 w-5" />
              Select Brand
            </CardTitle>
            <CardDescription>
              Choose a brand to view its categories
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
            Please select a brand above to view its categories.
          </AlertDescription>
        </Alert>
      ) : (
        <DataTable
          columns={columns}
          queryKey={tableQueryKey}
          apiUrl={apiUrl!}
          searchPlaceholder="Search categories..."
          filterableColumns={filterableColumns}
          zeroBasedPagination={false}
          actions={
            <Button
              size="sm"
              onClick={() => setCreateDialogOpen(true)}
              disabled={isSuperAdmin && !selectedBrandId}
            >
              <Plus className="mr-2 h-4 w-4" />
              Create Category
            </Button>
          }
        />
      )}

      {/* Edit Category Dialog (standalone component) */}
      <EditMenuCategoryDialog
        open={editDialogOpen}
        onOpenChange={setEditDialogOpen}
        category={selectedCategory}
        brandId={selectedBrandId || selectedCategory?.brandId || null}
        queryKeyToInvalidate={tableQueryKey}
      />

      {/* Change Status Dialog (standalone component) */}
      <ChangeCategoryStatusDialog
        open={statusDialogOpen}
        onOpenChange={setStatusDialogOpen}
        category={selectedCategory}
        queryKeyToInvalidate={tableQueryKey}
      />

      {/* Create Category Dialog (standalone component) */}
      <CreateMenuCategoryDialog
        open={createDialogOpen}
        onOpenChange={setCreateDialogOpen}
        brandId={isSuperAdmin ? selectedBrandId : null}
        queryKeyToInvalidate={tableQueryKey}
      />

      {/* Delete Confirmation Dialog */}
      <AlertDialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete category?</AlertDialogTitle>
            <AlertDialogDescription>
              This action cannot be undone. This will permanently delete the
              category.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={() => {
                if (!selectedCategory) return;
                const count = selectedCategory.numberOfAssignedItems;
                if (typeof count === "number" && count > 0) {
                  toast.error(
                    `Cannot delete: category has ${count} assigned item${count === 1 ? "" : "s"}.`,
                  );
                  return;
                }
                deleteMutation.mutate(selectedCategory);
              }}
            >
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
