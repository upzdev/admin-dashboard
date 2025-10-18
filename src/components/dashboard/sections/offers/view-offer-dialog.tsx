"use client";

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Offer } from "./offers-data-column";
import { format, parseISO, isPast } from "date-fns";
import { Calendar, MapPin, Target, TrendingUp } from "lucide-react";

interface ViewOfferDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  offer: Offer | null;
}

export function ViewOfferDialog({
  open,
  onOpenChange,
  offer,
}: ViewOfferDialogProps) {
  if (!offer) return null;

  const expiryDate = parseISO(offer.expiry);
  const createdDate = parseISO(offer.createdDate);
  const isExpired = isPast(expiryDate);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[600px]">
        <DialogHeader>
          <DialogTitle>Offer Details</DialogTitle>
          <DialogDescription>
            View complete information about this offer
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-6 py-4">
          <div className="space-y-2">
            <Label>Offer Title</Label>
            <p className="text-sm font-medium">{offer.offerTitle}</p>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>Brand</Label>
              <p className="text-sm font-medium">{offer.brand}</p>
            </div>

            <div className="space-y-2">
              <Label>Offer Type</Label>
              <Badge variant="outline" className="font-medium">
                {offer.offerType}
              </Badge>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>Target Audience</Label>
              <div className="flex items-center gap-2">
                <Target className="text-muted-foreground h-4 w-4" />
                <p className="text-sm">{offer.target}</p>
              </div>
            </div>

            <div className="space-y-2">
              <Label>Assigned Branches</Label>
              <div className="flex items-center gap-2">
                <MapPin className="text-muted-foreground h-4 w-4" />
                <p className="text-sm">{offer.assignedBranchesCount}</p>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>Expiry Date</Label>
              <div className="flex items-center gap-2">
                <Calendar className="text-muted-foreground h-4 w-4" />
                <p className={`text-sm ${isExpired ? "text-destructive" : ""}`}>
                  {format(expiryDate, "MMM dd, yyyy")}
                </p>
              </div>
              {isExpired && (
                <Badge variant="destructive" className="w-fit text-xs">
                  Expired
                </Badge>
              )}
            </div>

            <div className="space-y-2">
              <Label>Created Date</Label>
              <div className="flex items-center gap-2">
                <Calendar className="text-muted-foreground h-4 w-4" />
                <p className="text-sm">{format(createdDate, "MMM dd, yyyy")}</p>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>Redemption Count</Label>
              <div className="flex items-center gap-2">
                <TrendingUp className="text-muted-foreground h-4 w-4" />
                <p className="text-sm font-medium">{offer.redemptionCount}</p>
              </div>
            </div>

            <div className="space-y-2">
              <Label>Remaining Count</Label>
              <Badge
                variant={
                  offer.remainingCount === 0 ? "destructive" : "secondary"
                }
                className="font-medium"
              >
                {offer.remainingCount}
              </Badge>
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
