"use client";

import { useState } from "react";
import { DataTable } from "@/components/ui/data-table/data-table";
import { createOfferColumns, Offer } from "./offers-data-column";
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
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import apiClient from "@/lib/axios";
import { ViewOfferDialog } from "./view-offer-dialog";
import { EditOfferDialog } from "./edit-offer-dialog";
import { CreateOfferDialog } from "./create-offer-dialog";
import { ViewBranchesDialog } from "./view-branches-dialog";

interface Brand {
  brandId: string;
  brandName: string;
}

export function OffersTable() {
  const queryClient = useQueryClient();

  // Fetch brands for filter options
  const { data: brands } = useQuery({
    queryKey: ["brands"],
    queryFn: async () => {
      const response = await apiClient.get("/brand/list");
      return response.data?.data || [];
    },
  });

  // Delete dialog state
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [offerToDelete, setOfferToDelete] = useState<Offer | null>(null);

  // View dialog state
  const [viewDialogOpen, setViewDialogOpen] = useState(false);
  const [selectedOffer, setSelectedOffer] = useState<Offer | null>(null);

  // Edit dialog state
  const [editDialogOpen, setEditDialogOpen] = useState(false);
  const [offerToEdit, setOfferToEdit] = useState<Offer | null>(null);

  // Create dialog state
  const [createDialogOpen, setCreateDialogOpen] = useState(false);

  // View branches dialog state
  const [branchesDialogOpen, setBranchesDialogOpen] = useState(false);
  const [offerForBranches, setOfferForBranches] = useState<Offer | null>(null);

  const deleteMutation = useMutation({
    mutationFn: async (offer: Offer) => {
      const response = await apiClient.delete(
        `/offer/delete?offerTitle=${encodeURIComponent(offer.offerTitle)}`,
      );

      if (response.data.hasError) {
        const errorMessage =
          response.data.messages?.join(", ") || "Failed to delete offer";
        throw new Error(errorMessage);
      }

      return response.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["offers"] });
      toast.success("Offer deleted successfully");
      setDeleteDialogOpen(false);
      setOfferToDelete(null);
    },
    onError: (error: Error) => {
      toast.error(error.message || "Failed to delete offer");
    },
  });

  const toggleStatusMutation = useMutation({
    mutationFn: async (offer: Offer) => {
      const response = await apiClient.patch(
        `/offer/toggle-status?offerTitle=${encodeURIComponent(offer.offerTitle)}`,
      );

      if (response.data.hasError) {
        const errorMessage =
          response.data.messages?.join(", ") || "Failed to update offer status";
        throw new Error(errorMessage);
      }

      return response.data;
    },
    onSuccess: (_, offer) => {
      queryClient.invalidateQueries({ queryKey: ["offers"] });
      toast.success(
        `Offer ${offer.active ? "deactivated" : "activated"} successfully`,
      );
    },
    onError: (error: Error) => {
      toast.error(error.message || "Failed to update offer status");
    },
  });

  const handleView = (offer: Offer) => {
    setSelectedOffer(offer);
    setViewDialogOpen(true);
  };

  const handleEdit = (offer: Offer) => {
    setOfferToEdit(offer);
    setEditDialogOpen(true);
  };

  const handleDelete = (offer: Offer) => {
    setOfferToDelete(offer);
    setDeleteDialogOpen(true);
  };

  const handleToggleStatus = (offer: Offer) => {
    toggleStatusMutation.mutate(offer);
  };

  const handleViewBranches = (offer: Offer) => {
    setOfferForBranches(offer);
    setBranchesDialogOpen(true);
  };

  const confirmDelete = () => {
    if (offerToDelete) {
      deleteMutation.mutate(offerToDelete);
    }
  };

  const columns = createOfferColumns(
    handleView,
    handleEdit,
    handleDelete,
    handleToggleStatus,
    handleViewBranches,
  );

  return (
    <>
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold">Offers Manager</h1>
            <p className="text-muted-foreground">
              Manage offers and promotional deals
            </p>
          </div>
          <Button onClick={() => setCreateDialogOpen(true)}>
            <Plus className="mr-2 h-4 w-4" />
            Add Offer
          </Button>
        </div>

        <DataTable
          columns={columns}
          queryKey="offers"
          apiUrl="/offer/fetchAll"
          searchPlaceholder="Search offers..."
          filterableColumns={[
            {
              id: "brandName",
              title: "Brand",
              options:
                (Array.isArray(brands) ? brands : [])?.map((brand: Brand) => ({
                  label: brand.brandName,
                  value: brand.brandName,
                })) || [],
            },
            {
              id: "offerType",
              title: "Type",
              options: [
                { label: "Offer", value: "OFFER" },
                { label: "Deal", value: "DEAL" },
                { label: "Promotion", value: "PROMOTION" },
              ],
            },
            {
              id: "target",
              title: "Target",
              options: [
                { label: "All", value: "All" },
                { label: "Specific", value: "Specific" },
              ],
            },
          ]}
        />
      </div>

      {/* View Offer Dialog */}
      <ViewOfferDialog
        open={viewDialogOpen}
        onOpenChange={setViewDialogOpen}
        offer={selectedOffer}
      />

      {/* Edit Offer Dialog */}
      <EditOfferDialog
        open={editDialogOpen}
        onOpenChange={setEditDialogOpen}
        offer={offerToEdit}
        onSuccess={() => {
          queryClient.invalidateQueries({ queryKey: ["offers"] });
        }}
      />

      {/* Create Offer Dialog */}
      <CreateOfferDialog
        open={createDialogOpen}
        onOpenChange={setCreateDialogOpen}
        onSuccess={() => {
          queryClient.invalidateQueries({ queryKey: ["offers"] });
        }}
      />

      {/* View Branches Dialog */}
      <ViewBranchesDialog
        open={branchesDialogOpen}
        onOpenChange={setBranchesDialogOpen}
        offer={offerForBranches}
      />

      {/* Delete Confirmation Dialog */}
      <AlertDialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Are you sure?</AlertDialogTitle>
            <AlertDialogDescription>
              This will permanently delete the offer &quot;
              {offerToDelete?.offerTitle}&quot;. This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={confirmDelete}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              {deleteMutation.isPending ? "Deleting..." : "Delete"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}
