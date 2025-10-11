"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { DataTable } from "@/components/ui/data-table/data-table";
import { createOccupationColumns } from "./occupations-data-column";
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
import { ViewOccupationDialog } from "./view-occupation-dialog";
import { EditOccupationDialog } from "./edit-occupation-dialog";
import { CreateOccupationDialog } from "./create-occupation-dialog";

interface Occupation {
  id: number;
  nameEn: string;
  nameAr: string;
}

export function OccupationsTable() {
  const router = useRouter();
  const queryClient = useQueryClient();

  // Delete dialog state
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [occupationToDelete, setOccupationToDelete] =
    useState<Occupation | null>(null);

  // View dialog state
  const [viewDialogOpen, setViewDialogOpen] = useState(false);
  const [selectedOccupationId, setSelectedOccupationId] = useState<
    number | null
  >(null);

  // Edit dialog state
  const [editDialogOpen, setEditDialogOpen] = useState(false);
  const [occupationToEdit, setOccupationToEdit] = useState<number | null>(null);

  // Create dialog state
  const [createDialogOpen, setCreateDialogOpen] = useState(false);

  const deleteMutation = useMutation({
    mutationFn: async (id: number) => {
      await apiClient.delete(`/cms/occupation/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["occupations"] });
      toast.success("Occupation deleted successfully");
      setDeleteDialogOpen(false);
      setOccupationToDelete(null);
    },
    onError: () => {
      toast.error("Failed to delete occupation");
    },
  });

  const handleView = (id: number) => {
    setSelectedOccupationId(id);
    setViewDialogOpen(true);
  };

  const handleEdit = (id: number) => {
    setOccupationToEdit(id);
    setEditDialogOpen(true);
  };

  const handleDelete = (occupation: Occupation) => {
    setOccupationToDelete(occupation);
    setDeleteDialogOpen(true);
  };

  const confirmDelete = () => {
    if (occupationToDelete) {
      deleteMutation.mutate(occupationToDelete.id);
    }
  };

  const columns = createOccupationColumns(handleView, handleEdit, handleDelete);

  return (
    <>
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold">Occupations</h1>
            <p className="text-muted-foreground">
              Manage occupations for your application
            </p>
          </div>
          <Button onClick={() => setCreateDialogOpen(true)}>
            <Plus className="mr-2 h-4 w-4" />
            Add Occupation
          </Button>
        </div>

        <DataTable
          columns={columns}
          queryKey="occupations"
          apiUrl="/cms/occupations"
          searchPlaceholder="Search occupations..."
          filterableColumns={[]}
        />
      </div>

      {/* View Occupation Dialog */}
      <ViewOccupationDialog
        open={viewDialogOpen}
        onOpenChange={setViewDialogOpen}
        occupationId={selectedOccupationId}
      />

      {/* Create Occupation Dialog */}
      <CreateOccupationDialog
        open={createDialogOpen}
        onOpenChange={setCreateDialogOpen}
        onSuccess={() => {
          queryClient.invalidateQueries({ queryKey: ["occupations"] });
        }}
      />

      {/* Edit Occupation Dialog */}
      <EditOccupationDialog
        open={editDialogOpen}
        onOpenChange={setEditDialogOpen}
        occupationId={occupationToEdit}
        onSuccess={() => {
          queryClient.invalidateQueries({ queryKey: ["occupations"] });
        }}
      />

      {/* Delete Confirmation Dialog */}
      <AlertDialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Are you sure?</AlertDialogTitle>
            <AlertDialogDescription>
              This will permanently delete the occupation &quot;
              {occupationToDelete?.nameEn}&quot;. This action cannot be undone.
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
