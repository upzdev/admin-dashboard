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

interface CreateOccupationDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSuccess?: () => void;
}

interface CreateOccupationData {
  nameEn: string;
  nameAr: string;
}

export function CreateOccupationDialog({
  open,
  onOpenChange,
  onSuccess,
}: CreateOccupationDialogProps) {
  const [formData, setFormData] = useState<CreateOccupationData>({
    nameEn: "",
    nameAr: "",
  });

  // Create mutation
  const createMutation = useMutation({
    mutationFn: async (data: CreateOccupationData) => {
      await apiClient.post("/cms/occupation", data);
    },
    onSuccess: () => {
      toast.success("Occupation created successfully");
      setFormData({ nameEn: "", nameAr: "" }); // Reset form
      onOpenChange(false);
      onSuccess?.();
    },
    onError: () => {
      toast.error("Failed to create occupation");
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    // Basic validation
    if (!formData.nameEn.trim() || !formData.nameAr.trim()) {
      toast.error("Please fill in all fields");
      return;
    }

    createMutation.mutate(formData);
  };

  const handleChange = (field: keyof CreateOccupationData, value: string) => {
    setFormData((prev) => ({
      ...prev,
      [field]: value,
    }));
  };

  const handleOpenChange = (newOpen: boolean) => {
    if (!newOpen && !createMutation.isPending) {
      // Reset form when closing
      setFormData({ nameEn: "", nameAr: "" });
    }
    onOpenChange(newOpen);
  };

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent className="sm:max-w-[425px]">
        <form onSubmit={handleSubmit}>
          <DialogHeader>
            <DialogTitle>Create Occupation</DialogTitle>
            <DialogDescription>
              Add a new occupation to the system
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="nameEn">Name (English)</Label>
              <Input
                id="nameEn"
                value={formData.nameEn}
                onChange={(e) => handleChange("nameEn", e.target.value)}
                placeholder="Enter English name"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="nameAr">Name (Arabic)</Label>
              <Input
                id="nameAr"
                value={formData.nameAr}
                onChange={(e) => handleChange("nameAr", e.target.value)}
                placeholder="Enter Arabic name"
                className="text-right"
                dir="rtl"
              />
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
