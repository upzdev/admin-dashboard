import { useState, useEffect } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";
import { toast } from "sonner";
import apiClient from "@/lib/axios";

interface EditOfferTypeDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  offerTypeId: number | null;
  onSuccess?: () => void;
}

interface OfferTypeResponse {
  data: {
    id: number;
    titleEn: string;
    titleAr: string | null;
    emoji: string | null;
    status: boolean;
  };
  success: boolean;
  hasError: boolean;
  messages: string[];
  code: number;
}

interface UpdateOfferTypeData {
  titleEn: string;
  titleAr: string;
  emojiCode: string;
}

export function EditOfferTypeDialog({
  open,
  onOpenChange,
  offerTypeId,
  onSuccess,
}: EditOfferTypeDialogProps) {
  const [formData, setFormData] = useState<UpdateOfferTypeData>({
    titleEn: "",
    titleAr: "",
    emojiCode: "",
  });

  // Fetch offer type data
  const { data, isLoading } = useQuery({
    queryKey: ["offer-type", offerTypeId],
    queryFn: async () => {
      if (!offerTypeId) return null;
      const response = await apiClient.get<OfferTypeResponse>(
        `/cms/offer-type/${offerTypeId}`,
      );
      return response.data;
    },
    enabled: !!offerTypeId && open,
  });

  // Update form when data is loaded
  useEffect(() => {
    if (data?.data) {
      setFormData({
        titleEn: data.data.titleEn,
        titleAr: data.data.titleAr || "",
        emojiCode: data.data.emoji || "",
      });
    }
  }, [data]);

  // Update mutation
  const updateMutation = useMutation({
    mutationFn: async (data: UpdateOfferTypeData) => {
      if (!offerTypeId) return;
      const response = await apiClient.put(
        `/cms/offer-type/${offerTypeId}`,
        data,
      );

      if (response.data?.hasError === true) {
        throw new Error(
          response.data.messages?.[0] || "Failed to update offer type",
        );
      }

      return response.data;
    },
    onSuccess: () => {
      toast.success("Offer type updated successfully");
      onOpenChange(false);
      onSuccess?.();
    },
    onError: () => {
      toast.error("Failed to update offer type");
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    // Basic validation
    if (!formData.titleEn.trim()) {
      toast.error("Please enter an English title");
      return;
    }

    updateMutation.mutate(formData);
  };

  const handleChange = (field: keyof UpdateOfferTypeData, value: string) => {
    setFormData((prev) => ({
      ...prev,
      [field]: value,
    }));
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[425px]">
        <form onSubmit={handleSubmit}>
          <DialogHeader>
            <DialogTitle>Edit Offer Type</DialogTitle>
            <DialogDescription>Update the offer type details</DialogDescription>
          </DialogHeader>

          {isLoading ? (
            <div className="space-y-4 py-4">
              <div className="space-y-2">
                <Skeleton className="h-4 w-24" />
                <Skeleton className="h-10 w-full" />
              </div>
              <div className="space-y-2">
                <Skeleton className="h-4 w-24" />
                <Skeleton className="h-10 w-full" />
              </div>
              <div className="space-y-2">
                <Skeleton className="h-4 w-24" />
                <Skeleton className="h-10 w-full" />
              </div>
            </div>
          ) : (
            <div className="space-y-4 py-4">
              <div className="space-y-2">
                <Label htmlFor="titleEn">Title (English)</Label>
                <Input
                  id="titleEn"
                  value={formData.titleEn}
                  onChange={(e) => handleChange("titleEn", e.target.value)}
                  placeholder="Enter English title"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="titleAr">Title (Arabic)</Label>
                <Input
                  id="titleAr"
                  value={formData.titleAr}
                  onChange={(e) => handleChange("titleAr", e.target.value)}
                  placeholder="Enter Arabic title"
                  className="text-right"
                  dir="rtl"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="emojiCode">Emoji</Label>
                <Input
                  id="emojiCode"
                  value={formData.emojiCode}
                  onChange={(e) => handleChange("emojiCode", e.target.value)}
                  placeholder="Enter emoji (e.g., 🎁)"
                />
                {formData.emojiCode && (
                  <div className="mt-2 flex items-center gap-2">
                    <span className="text-muted-foreground text-sm">
                      Preview:
                    </span>
                    <span className="text-3xl">{formData.emojiCode}</span>
                  </div>
                )}
              </div>
            </div>
          )}

          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              disabled={isLoading || updateMutation.isPending}
            >
              {updateMutation.isPending ? "Saving..." : "Save Changes"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
