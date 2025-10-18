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

interface ViewBranchesDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  offer: Offer | null;
}

interface Branch {
  branchId: string;
  branchName: string;
  location: string;
  active: boolean;
}

interface BranchesResponse {
  data: Branch[];
  timestamp: string;
  success: boolean;
  hasError: boolean;
  messages: string[];
  code: number;
}

export function ViewBranchesDialog({
  open,
  onOpenChange,
  offer,
}: ViewBranchesDialogProps) {
  const { data, isLoading, error } = useQuery({
    queryKey: ["offer-branches", offer?.offerTitle],
    queryFn: async () => {
      if (!offer) return null;

      const response = await apiClient.get<BranchesResponse>(
        `/offer/branches?offerTitle=${encodeURIComponent(offer.offerTitle)}`,
      );

      if (response.data.hasError) {
        const errorMessage =
          response.data.messages?.join(", ") || "Failed to fetch branches";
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
                  : "Failed to load branches"}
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
              {data.data.map((branch, index) => (
                <div
                  key={index}
                  className="flex items-center justify-between rounded-lg border p-4"
                >
                  <div className="flex items-start gap-3">
                    <MapPin className="text-muted-foreground mt-1 h-5 w-5" />
                    <div>
                      <p className="font-medium">{branch.branchName}</p>
                      <p className="text-muted-foreground text-sm">
                        {branch.location}
                      </p>
                    </div>
                  </div>
                  <Badge variant={branch.active ? "default" : "secondary"}>
                    {branch.active ? "Active" : "Inactive"}
                  </Badge>
                </div>
              ))}
            </div>
          )}

          {!isLoading && !error && offer && (
            <div className="bg-muted mt-4 rounded-lg p-3">
              <p className="text-muted-foreground text-sm">
                Total branches:{" "}
                <span className="font-medium">
                  {offer.assignedBranchesCount}
                </span>
              </p>
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
