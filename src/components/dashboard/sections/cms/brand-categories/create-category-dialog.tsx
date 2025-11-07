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
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { toast } from "sonner";
import apiClient from "@/lib/axios";

interface CreateCategoryDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSuccess?: () => void;
}

interface CreateCategoryData {
  categoryNameEn: string;
  categoryNameAr: string;
  description: string;
  activate: boolean;
  logo: File | null;
  primaryBackGround: string;
  secondaryBackGround: string;
}

export function CreateCategoryDialog({
  open,
  onOpenChange,
  onSuccess,
}: CreateCategoryDialogProps) {
  const [formData, setFormData] = useState<CreateCategoryData>({
    categoryNameEn: "",
    categoryNameAr: "",
    description: "",
    activate: true,
    logo: null,
    primaryBackGround: "",
    secondaryBackGround: "",
  });

  // Create mutation
  const createMutation = useMutation({
    mutationFn: async (data: CreateCategoryData) => {
      const formDataToSend = new FormData();
      formDataToSend.append("categoryNameEn", data.categoryNameEn);
      formDataToSend.append("categoryNameAr", data.categoryNameAr);
      formDataToSend.append("description", data.description);
      formDataToSend.append("activate", String(data.activate));
      formDataToSend.append("primaryBackGround", data.primaryBackGround);
      formDataToSend.append("secondaryBackGround", data.secondaryBackGround);

      if (data.logo) {
        formDataToSend.append("logo", data.logo);
      }

      const response = await apiClient.post(
        "/brand-categories",
        formDataToSend,
        {
          headers: {
            "Content-Type": "multipart/form-data",
          },
        },
      );

      if (response.data?.hasError === true) {
        throw new Error(
          response.data.messages?.[0] || "Failed to create category",
        );
      }

      return response.data;
    },
    onSuccess: () => {
      toast.success("Category created successfully");
      setFormData({
        categoryNameEn: "",
        categoryNameAr: "",
        description: "",
        activate: true,
        logo: null,
        primaryBackGround: "",
        secondaryBackGround: "",
      });
      onOpenChange(false);
      onSuccess?.();
    },
    onError: () => {
      toast.error("Failed to create category");
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    // Basic validation
    if (!formData.categoryNameEn.trim() || !formData.categoryNameAr.trim()) {
      toast.error("Please fill in category names");
      return;
    }

    if (!formData.logo) {
      toast.error("Please upload a logo");
      return;
    }

    if (
      !formData.primaryBackGround.trim() ||
      !formData.secondaryBackGround.trim()
    ) {
      toast.error("Please provide both colors");
      return;
    }

    createMutation.mutate(formData);
  };

  const handleChange = (
    field: keyof CreateCategoryData,
    value: string | boolean | File | null,
  ) => {
    setFormData((prev) => ({
      ...prev,
      [field]: value,
    }));
  };

  const handleColorChange = (
    field: "primaryBackGround" | "secondaryBackGround",
    value: string,
  ) => {
    setFormData((prev) => ({
      ...prev,
      [field]: value,
    }));
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setFormData((prev) => ({
        ...prev,
        logo: file,
      }));
    }
  };

  const handleOpenChange = (newOpen: boolean) => {
    if (!newOpen && !createMutation.isPending) {
      // Reset form when closing
      setFormData({
        categoryNameEn: "",
        categoryNameAr: "",
        description: "",
        activate: true,
        logo: null,
        primaryBackGround: "",
        secondaryBackGround: "",
      });
    }
    onOpenChange(newOpen);
  };

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent className="sm:max-w-[500px]">
        <form onSubmit={handleSubmit}>
          <DialogHeader>
            <DialogTitle>Create Category</DialogTitle>
            <DialogDescription>
              Add a new brand category to the system
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="categoryNameEn">Category Name (English)</Label>
              <Input
                id="categoryNameEn"
                value={formData.categoryNameEn}
                onChange={(e) => handleChange("categoryNameEn", e.target.value)}
                placeholder="Enter English category name"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="categoryNameAr">Category Name (Arabic)</Label>
              <Input
                id="categoryNameAr"
                value={formData.categoryNameAr}
                onChange={(e) => handleChange("categoryNameAr", e.target.value)}
                placeholder="Enter Arabic category name"
                className="text-right"
                dir="rtl"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="description">Description</Label>
              <Textarea
                id="description"
                value={formData.description}
                onChange={(e) => handleChange("description", e.target.value)}
                placeholder="Enter description"
                rows={3}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="logo">Logo</Label>
              <Input
                id="logo"
                type="file"
                accept=".png,.jpg,.jpeg,image/png,image/jpeg"
                onChange={handleFileChange}
              />
              {formData.logo && (
                <p className="text-muted-foreground text-sm">
                  Selected: {formData.logo.name}
                </p>
              )}
            </div>

            <div className="space-y-2">
              <Label>Colors</Label>
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <Label className="text-muted-foreground text-xs">
                    Primary
                  </Label>
                  <Input
                    type="text"
                    value={formData.primaryBackGround}
                    onChange={(e) =>
                      handleColorChange("primaryBackGround", e.target.value)
                    }
                    placeholder="#4ECDC4"
                  />
                </div>
                <div>
                  <Label className="text-muted-foreground text-xs">
                    Secondary
                  </Label>
                  <Input
                    type="text"
                    value={formData.secondaryBackGround}
                    onChange={(e) =>
                      handleColorChange("secondaryBackGround", e.target.value)
                    }
                    placeholder="#556270"
                  />
                </div>
              </div>
              <div className="mt-2 flex gap-2">
                {formData.primaryBackGround && (
                  <div
                    className="h-8 w-8 rounded border"
                    style={{ backgroundColor: formData.primaryBackGround }}
                  />
                )}
                {formData.secondaryBackGround && (
                  <div
                    className="h-8 w-8 rounded border"
                    style={{ backgroundColor: formData.secondaryBackGround }}
                  />
                )}
              </div>
            </div>

            <div className="flex items-center justify-between">
              <Label htmlFor="activate">Active Status</Label>
              <Switch
                id="activate"
                checked={formData.activate}
                onCheckedChange={(checked) => handleChange("activate", checked)}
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
