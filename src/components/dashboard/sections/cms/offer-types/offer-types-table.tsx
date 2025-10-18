"use client";

import { useState } from "react";
import { DataTable } from "@/components/ui/data-table/data-table";
import { createOfferTypeColumns } from "./offer-types-data-column";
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
import { ViewOfferTypeDialog } from "./view-offer-type-dialog";
import { EditOfferTypeDialog } from "./edit-offer-type-dialog";
import { CreateOfferTypeDialog } from "./create-offer-type-dialog";

interface OfferType {
  id: number;
  titleEn: string;
  titleAr: string | null;
  emoji: string | null;
  status: boolean;
}

export function OfferTypesTable() {
  const queryClient = useQueryClient();

  // Delete dialog state
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [offerTypeToDelete, setOfferTypeToDelete] = useState<OfferType | null>(
    null,
  );

  // View dialog state
  const [viewDialogOpen, setViewDialogOpen] = useState(false);
  const [selectedOfferTypeId, setSelectedOfferTypeId] = useState<number | null>(
    null,
  );

  // Edit dialog state
  const [editDialogOpen, setEditDialogOpen] = useState(false);
  const [offerTypeToEdit, setOfferTypeToEdit] = useState<number | null>(null);

  // Create dialog state
  const [createDialogOpen, setCreateDialogOpen] = useState(false);

  // Delete mutation
  const deleteMutation = useMutation({
    mutationFn: async (id: number) => {
      const response = await apiClient.delete(`/cms/offer-type/${id}`);

      if (response.data?.hasError === true) {
        throw new Error(
          response.data.messages?.[0] || "Failed to delete offer type",
        );
      }

      return response.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["offer-types"] });
      toast.success("Offer type deleted successfully");
      setDeleteDialogOpen(false);
      setOfferTypeToDelete(null);
    },
    onError: () => {
      toast.error("Failed to delete offer type");
    },
  });

  // Toggle status mutation
  const toggleStatusMutation = useMutation({
    mutationFn: async (id: number) => {
      const response = await apiClient.put(
        `/cms/offer-type/toggle-status/${id}`,
      );

      if (response.data?.hasError === true) {
        throw new Error(
          response.data.messages?.[0] || "Failed to update status",
        );
      }

      return response.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["offer-types"] });
      toast.success("Status updated successfully");
    },
    onError: () => {
      toast.error("Failed to update status");
    },
  });

  const handleView = (id: number) => {
    setSelectedOfferTypeId(id);
    setViewDialogOpen(true);
  };

  const handleEdit = (id: number) => {
    setOfferTypeToEdit(id);
    setEditDialogOpen(true);
  };

  const handleDelete = (offerType: OfferType) => {
    setOfferTypeToDelete(offerType);
    setDeleteDialogOpen(true);
  };

  const handleToggleStatus = (offerType: OfferType) => {
    toggleStatusMutation.mutate(offerType.id);
  };

  const confirmDelete = () => {
    if (offerTypeToDelete) {
      deleteMutation.mutate(offerTypeToDelete.id);
    }
  };

  const columns = createOfferTypeColumns(
    handleView,
    handleEdit,
    handleDelete,
    handleToggleStatus,
  );

  return (
    <>
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold">Offer Types</h1>
            <p className="text-muted-foreground">
              Manage offer types for your application
            </p>
          </div>
          <Button onClick={() => setCreateDialogOpen(true)}>
            <Plus className="mr-2 h-4 w-4" />
            Add Offer Type
          </Button>
        </div>

        <DataTable
          columns={columns}
          queryKey="offer-types"
          apiUrl="/cms/offer-type"
          searchPlaceholder="Search offer types..."
          filterableColumns={[]}
        />
      </div>

      {/* View Offer Type Dialog */}
      <ViewOfferTypeDialog
        open={viewDialogOpen}
        onOpenChange={setViewDialogOpen}
        offerTypeId={selectedOfferTypeId}
      />

      {/* Create Offer Type Dialog */}
      <CreateOfferTypeDialog
        open={createDialogOpen}
        onOpenChange={setCreateDialogOpen}
        onSuccess={() => {
          queryClient.invalidateQueries({ queryKey: ["offer-types"] });
        }}
      />

      {/* Edit Offer Type Dialog */}
      <EditOfferTypeDialog
        open={editDialogOpen}
        onOpenChange={setEditDialogOpen}
        offerTypeId={offerTypeToEdit}
        onSuccess={() => {
          queryClient.invalidateQueries({ queryKey: ["offer-types"] });
        }}
      />

      {/* Delete Confirmation Dialog */}
      <AlertDialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Are you sure?</AlertDialogTitle>
            <AlertDialogDescription>
              This will permanently delete the offer type &quot;
              {offerTypeToDelete?.titleEn}&quot;. This action cannot be undone.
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
