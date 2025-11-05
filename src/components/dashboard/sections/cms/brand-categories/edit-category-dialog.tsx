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
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { Skeleton } from "@/components/ui/skeleton";
import { toast } from "sonner";
import apiClient from "@/lib/axios";

interface EditCategoryDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  categoryId: number | null;
  onSuccess?: () => void;
}

interface CategoryResponse {
  data: {
    id: number;
    categoryName: string;
    isActive: boolean;
    description: string;
    logo: string;
    colors: string[];
  };
  success: boolean;
  hasError: boolean;
  messages: string[];
  code: number;
}

interface UpdateCategoryData {
  categoryName: string;
  description: string;
  isActive: boolean;
  logo: string;
  colors: string[];
}

export function EditCategoryDialog({
  open,
  onOpenChange,
  categoryId,
  onSuccess,
}: EditCategoryDialogProps) {
  const [formData, setFormData] = useState<UpdateCategoryData>({
    categoryName: "",
    description: "",
    isActive: true,
    logo: "",
    colors: ["", ""],
  });

  // Fetch category data
  const { data, isLoading } = useQuery({
    queryKey: ["brand-category", categoryId],
    queryFn: async () => {
      if (!categoryId) return null;
      const response = await apiClient.get<CategoryResponse>(
        `/brand-categories/${categoryId}`,
      );
      return response.data;
    },
    enabled: !!categoryId && open,
  });

  // Update form when data is loaded
  useEffect(() => {
    if (data?.data) {
      setFormData({
        categoryName: data.data.categoryName,
        description: data.data.description,
        isActive: data.data.isActive,
        logo: data.data.logo,
        colors: data.data.colors.length >= 2 ? data.data.colors : ["", ""],
      });
    }
  }, [data]);

  // Update mutation
  const updateMutation = useMutation({
    mutationFn: async (data: UpdateCategoryData) => {
      if (!categoryId) return;
      const response = await apiClient.put(
        `/brand-categories/${categoryId}`,
        data,
      );

      if (response.data?.hasError === true) {
        throw new Error(
          response.data.messages?.[0] || "Failed to update category",
        );
      }

      return response.data;
    },
    onSuccess: () => {
      toast.success("Category updated successfully");
      onOpenChange(false);
      onSuccess?.();
    },
    onError: () => {
      toast.error("Failed to update category");
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    // Basic validation
    if (!formData.categoryName.trim() || !formData.description.trim()) {
      toast.error("Please fill in all required fields");
      return;
    }

    if (!formData.logo.trim()) {
      toast.error("Please provide a logo URL");
      return;
    }

    if (formData.colors.some((color) => !color.trim())) {
      toast.error("Please provide both colors");
      return;
    }

    updateMutation.mutate(formData);
  };

  const handleChange = (
    field: keyof UpdateCategoryData,
    value: string | boolean | string[],
  ) => {
    setFormData((prev) => ({
      ...prev,
      [field]: value,
    }));
  };

  const handleColorChange = (index: number, value: string) => {
    const newColors = [...formData.colors];
    newColors[index] = value;
    setFormData((prev) => ({
      ...prev,
      colors: newColors,
    }));
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[500px]">
        <form onSubmit={handleSubmit}>
          <DialogHeader>
            <DialogTitle>Edit Category</DialogTitle>
            <DialogDescription>Update the category details</DialogDescription>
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
                <Skeleton className="h-20 w-full" />
              </div>
            </div>
          ) : (
            <div className="space-y-4 py-4">
              <div className="space-y-2">
                <Label htmlFor="categoryName">Category Name</Label>
                <Input
                  id="categoryName"
                  value={formData.categoryName}
                  onChange={(e) => handleChange("categoryName", e.target.value)}
                  placeholder="Enter category name"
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
                <Label htmlFor="logo">Logo URL</Label>
                <Input
                  id="logo"
                  value={formData.logo}
                  onChange={(e) => handleChange("logo", e.target.value)}
                  placeholder="Enter logo URL"
                />
              </div>

              <div className="space-y-2">
                <Label>Colors</Label>
                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <Input
                      type="text"
                      value={formData.colors[0]}
                      onChange={(e) => handleColorChange(0, e.target.value)}
                      placeholder="#4ECDC4"
                    />
                  </div>
                  <div>
                    <Input
                      type="text"
                      value={formData.colors[1]}
                      onChange={(e) => handleColorChange(1, e.target.value)}
                      placeholder="#556270"
                    />
                  </div>
                </div>
                <div className="mt-2 flex gap-2">
                  {formData.colors.map(
                    (color, index) =>
                      color && (
                        <div
                          key={index}
                          className="h-8 w-8 rounded border"
                          style={{ backgroundColor: color }}
                        />
                      ),
                  )}
                </div>
              </div>

              <div className="flex items-center justify-between">
                <Label htmlFor="isActive">Active Status</Label>
                <Switch
                  id="isActive"
                  checked={formData.isActive}
                  onCheckedChange={(checked) =>
                    handleChange("isActive", checked)
                  }
                />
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
