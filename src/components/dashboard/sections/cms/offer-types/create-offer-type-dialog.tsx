import { useState } from "react";
import { useMutation } from "@tanstack/react-query";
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
import { toast } from "sonner";
import apiClient from "@/lib/axios";

interface CreateOfferTypeDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSuccess?: () => void;
}

interface CreateOfferTypeData {
  titleEn: string;
  titleAr: string;
  emojiCode: string;
}

export function CreateOfferTypeDialog({
  open,
  onOpenChange,
  onSuccess,
}: CreateOfferTypeDialogProps) {
  const [formData, setFormData] = useState<CreateOfferTypeData>({
    titleEn: "",
    titleAr: "",
    emojiCode: "",
  });

  // Create mutation
  const createMutation = useMutation({
    mutationFn: async (data: CreateOfferTypeData) => {
      const response = await apiClient.post("/cms/offer-type", data);

      if (response.data?.hasError === true) {
        throw new Error(
          response.data.messages?.[0] || "Failed to create offer type",
        );
      }

      return response.data;
    },
    onSuccess: () => {
      toast.success("Offer type created successfully");
      setFormData({ titleEn: "", titleAr: "", emojiCode: "" });
      onOpenChange(false);
      onSuccess?.();
    },
    onError: () => {
      toast.error("Failed to create offer type");
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    // Basic validation
    if (!formData.titleEn.trim()) {
      toast.error("Please enter an English title");
      return;
    }

    createMutation.mutate(formData);
  };

  const handleChange = (field: keyof CreateOfferTypeData, value: string) => {
    setFormData((prev) => ({
      ...prev,
      [field]: value,
    }));
  };

  const handleOpenChange = (newOpen: boolean) => {
    if (!newOpen && !createMutation.isPending) {
      // Reset form when closing
      setFormData({ titleEn: "", titleAr: "", emojiCode: "" });
    }
    onOpenChange(newOpen);
  };

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent className="sm:max-w-[425px]">
        <form onSubmit={handleSubmit}>
          <DialogHeader>
            <DialogTitle>Create Offer Type</DialogTitle>
            <DialogDescription>
              Add a new offer type to the system
            </DialogDescription>
          </DialogHeader>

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

          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => handleOpenChange(false)}
              disabled={createMutation.isPending}
            >
              Cancel
            </Button>
            <Button type="submit" disabled={createMutation.isPending}>
              {createMutation.isPending ? "Creating..." : "Create"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
