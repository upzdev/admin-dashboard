"use client";

import { useState } from "react";
import { useRouter, useParams } from "next/navigation";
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
import { ViewBranchesDialog } from "./view-branches-dialog";
import { ChangeOfferStatusDialog } from "./change-offer-status-dialog";
import { OfferStatusesApiResponse } from "@/types/offer";
import { useLocalizedPath } from "@/lib/navigation-config";

interface Brand {
  brandId: string;
  brandName: string;
}

interface OfferType {
  id: number;
  titleEn: string;
  titleAr: string | null;
  emoji: string | null;
  status: boolean;
}

interface TargetOption {
  name: string;
  code: number;
}

export function OffersTable() {
  const queryClient = useQueryClient();
  const router = useRouter();
  const params = useParams();
  const locale = params.locale || "en";
  const localizedAddPath = useLocalizedPath("/dashboard/offers/add");

  // Fetch brands for filter options
  const { data: brands } = useQuery({
    queryKey: ["brands"],
    queryFn: async () => {
      const response = await apiClient.get("/brand/list");
      return response.data?.data || [];
    },
  });

  // Fetch offer statuses for filter options
  const { data: offerStatuses } = useQuery({
    queryKey: ["offer-statuses"],
    queryFn: async () => {
      const response = await apiClient.get<OfferStatusesApiResponse>(
        "/settings/offer-statuses",
      );
      return response.data?.data?.map((item) => item.name) || [];
    },
  });

  // Fetch offer types for filter options
  const { data: offerTypes } = useQuery({
    queryKey: ["offer-types"],
    queryFn: async () => {
      const response = await apiClient.get("/cms/offer-type");
      if (response.data.hasError) {
        throw new Error(
          response.data.messages?.join(", ") || "Failed to fetch offer types",
        );
      }
      return response.data.data || [];
    },
  });

  // Fetch target options for filter options
  const { data: targetOptions } = useQuery({
    queryKey: ["target-options"],
    queryFn: async () => {
      const response = await apiClient.get("/settings/target");
      if (response.data.hasError) {
        throw new Error(
          response.data.messages?.join(", ") ||
            "Failed to fetch target options",
        );
      }
      return response.data.data || [];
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

  // View branches dialog state
  const [branchesDialogOpen, setBranchesDialogOpen] = useState(false);
  const [offerForBranches, setOfferForBranches] = useState<Offer | null>(null);

  // Change status dialog state
  const [changeStatusDialogOpen, setChangeStatusDialogOpen] = useState(false);
  const [offerToChangeStatus, setOfferToChangeStatus] = useState<Offer | null>(
    null,
  );

  const deleteMutation = useMutation({
    mutationFn: async (offer: Offer) => {
      const response = await apiClient.delete(
        `/offer/delete?offerId=${offer.id}`,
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

  const handleView = (offer: Offer) => {
    setSelectedOffer(offer);
    setViewDialogOpen(true);
  };

  const handleEdit = (offer: Offer) => {
    const localizedEditPath = `/${locale}/dashboard/offers/edit/${offer.id}`;
    router.push(localizedEditPath);
  };

  const handleDelete = (offer: Offer) => {
    setOfferToDelete(offer);
    setDeleteDialogOpen(true);
  };

  const handleChangeStatus = (offer: Offer) => {
    setOfferToChangeStatus(offer);
    setChangeStatusDialogOpen(true);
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
    handleChangeStatus,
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
          <Button onClick={() => router.push(localizedAddPath)}>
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
              id: "status",
              title: "Status",
              options:
                Array.from(
                  new Set(Array.isArray(offerStatuses) ? offerStatuses : []),
                )?.map((status: string) => ({
                  label: status,
                  value: status,
                })) || [],
            },
            {
              id: "offerType",
              title: "Type",
              options:
                (Array.isArray(offerTypes) ? offerTypes : [])?.map(
                  (type: OfferType) => ({
                    label: type.titleEn,
                    value: type.titleEn,
                  }),
                ) || [],
            },
            {
              id: "target",
              title: "Target",
              options:
                (Array.isArray(targetOptions) ? targetOptions : [])?.map(
                  (target: TargetOption) => ({
                    label: target.name,
                    value: target.name,
                  }),
                ) || [],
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

      {/* Change Offer Status Dialog */}
      <ChangeOfferStatusDialog
        open={changeStatusDialogOpen}
        onOpenChange={setChangeStatusDialogOpen}
        offer={offerToChangeStatus}
        onSuccess={() => {
          queryClient.invalidateQueries({ queryKey: ["offers"] });
        }}
      />
    </>
  );
}
