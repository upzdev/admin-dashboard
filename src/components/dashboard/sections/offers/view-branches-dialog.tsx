"use client";

import { useQuery } from "@tanstack/react-query";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Offer } from "./offers-data-column";
import apiClient from "@/lib/axios";
import { MapPin, AlertCircle } from "lucide-react";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { AssignedBranch, AssignedBranchesApiResponse } from "@/types/branch";

interface ViewBranchesDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  offer: Offer | null;
}

export function ViewBranchesDialog({
  open,
  onOpenChange,
  offer,
}: ViewBranchesDialogProps) {
  const { data, isLoading, error } = useQuery({
    queryKey: ["offer-assigned-branches", offer?.id],
    queryFn: async () => {
      if (!offer) return null;

      const response = await apiClient.get<AssignedBranchesApiResponse>(
        `/offer/assigned-branches?offerId=${offer.id}`,
      );

      if (response.data.hasError) {
        const errorMessage =
          response.data.messages?.join(", ") ||
          "Failed to fetch assigned branches";
        throw new Error(errorMessage);
      }

      return response.data;
    },
    enabled: open && !!offer,
  });

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[600px]">
        <DialogHeader>
          <DialogTitle>Assigned Branches</DialogTitle>
          <DialogDescription>
            Branches where &quot;{offer?.offerTitle}&quot; is available
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4 py-4">
          {isLoading && (
            <div className="space-y-3">
              {[1, 2, 3].map((i) => (
                <Skeleton key={i} className="h-16 w-full" />
              ))}
            </div>
          )}

          {error && (
            <Alert variant="destructive">
              <AlertCircle className="h-4 w-4" />
              <AlertDescription>
                {error instanceof Error
                  ? error.message
                  : "Failed to load assigned branches"}
              </AlertDescription>
            </Alert>
          )}

          {!isLoading && !error && data?.data && data.data.length === 0 && (
            <Alert>
              <AlertCircle className="h-4 w-4" />
              <AlertDescription>
                No branches assigned to this offer yet.
              </AlertDescription>
            </Alert>
          )}

          {!isLoading && !error && data?.data && data.data.length > 0 && (
            <div className="space-y-3">
              {data.data.map((branch: AssignedBranch, index: number) => (
                <div
                  key={index}
                  className="flex items-center justify-between rounded-lg border p-4"
                >
                  <div className="flex items-start gap-3">
                    <MapPin className="text-muted-foreground mt-1 h-5 w-5" />
                    <div>
                      <p className="font-medium">{branch.branchName}</p>
                      {branch.operationalStatus && (
                        <p className="text-muted-foreground text-sm">
                          Operational: {branch.operationalStatus}
                        </p>
                      )}
                    </div>
                  </div>
                  <Badge
                    variant={
                      branch.status === "Active" ? "default" : "secondary"
                    }
                  >
                    {branch.status}
                  </Badge>
                </div>
              ))}
            </div>
          )}

          {!isLoading && !error && data?.data && (
            <div className="bg-muted mt-4 rounded-lg p-3">
              <p className="text-muted-foreground text-sm">
                Total assigned branches:{" "}
                <span className="font-medium">{data.data.length}</span>
              </p>
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
