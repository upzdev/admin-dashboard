"use client";

import { useState } from "react";
import { DataTable } from "@/components/ui/data-table/data-table";
import { createBrandCategoryColumns } from "./brand-categories-data-column";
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
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import apiClient from "@/lib/axios";
import { ViewCategoryDialog } from "./view-category-dialog";
import { EditCategoryDialog } from "./edit-category-dialog";
import { CreateCategoryDialog } from "./create-category-dialog";
import { CreateSubcategoryDialog } from "./create-subcategory-dialog";

interface BrandCategory {
  id: number;
  categoryName: string;
  isActive: boolean;
  description: string;
  logo: string;
  colors: string[];
}

export function BrandCategoriesTable() {
  const queryClient = useQueryClient();

  // Delete dialog state
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [categoryToDelete, setCategoryToDelete] =
    useState<BrandCategory | null>(null);

  // View dialog state
  const [viewDialogOpen, setViewDialogOpen] = useState(false);
  const [selectedCategoryId, setSelectedCategoryId] = useState<number | null>(
    null,
  );

  // Edit dialog state
  const [editDialogOpen, setEditDialogOpen] = useState(false);
  const [categoryToEdit, setCategoryToEdit] = useState<number | null>(null);

  // Create dialogs state
  const [createCategoryDialogOpen, setCreateCategoryDialogOpen] =
    useState(false);
  const [createSubcategoryDialogOpen, setCreateSubcategoryDialogOpen] =
    useState(false);

  const deleteMutation = useMutation({
    mutationFn: async (id: number) => {
      const response = await apiClient.delete(`/brand-categories/${id}`);

      if (response.data?.hasError === true) {
        throw new Error(
          response.data.messages?.[0] || "Failed to delete category",
        );
      }

      return response.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["brand-categories"] });
      toast.success("Category deleted successfully");
      setDeleteDialogOpen(false);
      setCategoryToDelete(null);
    },
    onError: () => {
      toast.error("Failed to delete category");
    },
  });

  const handleView = (id: number) => {
    setSelectedCategoryId(id);
    setViewDialogOpen(true);
  };

  const handleEdit = (id: number) => {
    setCategoryToEdit(id);
    setEditDialogOpen(true);
  };

  const handleDelete = (category: BrandCategory) => {
    setCategoryToDelete(category);
    setDeleteDialogOpen(true);
  };

  const confirmDelete = () => {
    if (categoryToDelete) {
      deleteMutation.mutate(categoryToDelete.id);
    }
  };

  const columns = createBrandCategoryColumns(
    handleView,
    handleEdit,
    handleDelete,
  );

  return (
    <>
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold">Brand Categories</h1>
            <p className="text-muted-foreground">
              Manage brand categories and subcategories
            </p>
          </div>
          <div className="flex gap-2">
            <Button
              variant="outline"
              onClick={() => setCreateSubcategoryDialogOpen(true)}
            >
              <Plus className="mr-2 h-4 w-4" />
              Add Subcategory
            </Button>
            <Button onClick={() => setCreateCategoryDialogOpen(true)}>
              <Plus className="mr-2 h-4 w-4" />
              Add Category
            </Button>
          </div>
        </div>

        <DataTable
          columns={columns}
          queryKey="brand-categories"
          apiUrl="/brand-categories"
          searchPlaceholder="Search categories..."
          filterableColumns={[]}
        />
      </div>

      {/* View Category Dialog */}
      <ViewCategoryDialog
        open={viewDialogOpen}
        onOpenChange={setViewDialogOpen}
        categoryId={selectedCategoryId}
      />

      {/* Create Category Dialog */}
      <CreateCategoryDialog
        open={createCategoryDialogOpen}
        onOpenChange={setCreateCategoryDialogOpen}
        onSuccess={() => {
          queryClient.invalidateQueries({ queryKey: ["brand-categories"] });
        }}
      />

      {/* Create Subcategory Dialog */}
      <CreateSubcategoryDialog
        open={createSubcategoryDialogOpen}
        onOpenChange={setCreateSubcategoryDialogOpen}
        onSuccess={() => {
          queryClient.invalidateQueries({ queryKey: ["brand-categories"] });
        }}
      />

      {/* Edit Category Dialog */}
      <EditCategoryDialog
        open={editDialogOpen}
        onOpenChange={setEditDialogOpen}
        categoryId={categoryToEdit}
        onSuccess={() => {
          queryClient.invalidateQueries({ queryKey: ["brand-categories"] });
        }}
      />

      {/* Delete Confirmation Dialog */}
      <AlertDialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Are you sure?</AlertDialogTitle>
            <AlertDialogDescription>
              This will permanently delete the category &quot;
              {categoryToDelete?.categoryName}&quot;. This action cannot be
              undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={confirmDelete}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}
