"use client";

import Image from "next/image";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Banner } from "./banners-data-column";

interface ViewBannerDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  banner: Banner | null;
}

export function ViewBannerDialog({
  open,
  onOpenChange,
  banner,
}: ViewBannerDialogProps) {
  if (!banner) return null;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-[700px]">
        <DialogHeader>
          <DialogTitle>Banner Details</DialogTitle>
          <DialogDescription>
            View complete information about this banner
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-6 py-4">
          <div className="space-y-2">
            <Label>Banner Preview</Label>
            <div className="relative w-full overflow-hidden rounded-lg border">
              <div className="relative h-64 w-full">
                <Image
                  src={banner.bannerUrl}
                  alt="Banner"
                  fill
                  className="object-contain"
                />
              </div>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>Segment</Label>
              <p className="text-sm font-medium">{banner.segment}</p>
            </div>

            <div className="space-y-2">
              <Label>Target</Label>
              <Badge variant="outline">{banner.target}</Badge>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>Status</Label>
              <Badge variant={banner.active ? "default" : "secondary"}>
                {banner.active ? "Active" : "Inactive"}
              </Badge>
            </div>

            <div className="space-y-2">
              <Label>Display Order</Label>
              <p className="text-sm">{banner.order || "Not set"}</p>
            </div>
          </div>

          {(banner.width || banner.height) && (
            <div className="space-y-2">
              <Label>Dimensions</Label>
              <p className="text-sm">
                {banner.width && banner.height
                  ? `${banner.width} × ${banner.height} pixels`
                  : banner.width
                    ? `Width: ${banner.width}px`
                    : `Height: ${banner.height}px`}
              </p>
            </div>
          )}

          <div className="space-y-2">
            <Label>Banner URL</Label>
            <p className="text-muted-foreground text-sm break-all">
              {banner.bannerUrl}
            </p>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
