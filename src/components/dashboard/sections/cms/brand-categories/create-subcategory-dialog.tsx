import { useState } from "react";
import { useMutation, useQuery } from "@tanstack/react-query";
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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { toast } from "sonner";
import apiClient from "@/lib/axios";

interface CreateSubcategoryDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSuccess?: () => void;
}

interface CreateSubcategoryData {
  categoryNameEn: string;
  categoryNameAr: string;
  categoryId: number;
}

interface Category {
  id: number;
  categoryName: string;
  isActive: boolean;
}

interface CategoriesResponse {
  data: Category[];
  success: boolean;
  hasError: boolean;
  messages: string[];
  code: number;
}

export function CreateSubcategoryDialog({
  open,
  onOpenChange,
  onSuccess,
}: CreateSubcategoryDialogProps) {
  const [formData, setFormData] = useState<CreateSubcategoryData>({
    categoryNameEn: "",
    categoryNameAr: "",
    categoryId: 0,
  });

  // Fetch categories for dropdown
  const { data: categoriesData } = useQuery({
    queryKey: ["brand-categories-list"],
    queryFn: async () => {
      const response =
        await apiClient.get<CategoriesResponse>("/brand-categories");
      return response.data;
    },
    enabled: open,
  });

  // Create mutation
  const createMutation = useMutation({
    mutationFn: async (data: CreateSubcategoryData) => {
      const response = await apiClient.post(
        `/brand-categories/subcategories/${data.categoryId}`,
        [
          {
            categoryNameEn: data.categoryNameEn,
            categoryNameAr: data.categoryNameAr,
          },
        ],
      );

      if (response.data?.hasError === true) {
        throw new Error(
          response.data.messages?.[0] || "Failed to create subcategory",
        );
      }

      return response.data;
    },
    onSuccess: () => {
      toast.success("Subcategory created successfully");
      setFormData({
        categoryNameEn: "",
        categoryNameAr: "",
        categoryId: 0,
      });
      onOpenChange(false);
      onSuccess?.();
    },
    onError: () => {
      toast.error("Failed to create subcategory");
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    // Basic validation
    if (!formData.categoryNameEn.trim() || !formData.categoryNameAr.trim()) {
      toast.error("Please fill in all fields");
      return;
    }

    if (!formData.categoryId || formData.categoryId === 0) {
      toast.error("Please select a category");
      return;
    }

    createMutation.mutate(formData);
  };

  const handleChange = (
    field: keyof CreateSubcategoryData,
    value: string | number,
  ) => {
    setFormData((prev) => ({
      ...prev,
      [field]: value,
    }));
  };

  const handleOpenChange = (newOpen: boolean) => {
    if (!newOpen && !createMutation.isPending) {
      // Reset form when closing
      setFormData({
        categoryNameEn: "",
        categoryNameAr: "",
        categoryId: 0,
      });
    }
    onOpenChange(newOpen);
  };

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent className="sm:max-w-[425px]">
        <form onSubmit={handleSubmit}>
          <DialogHeader>
            <DialogTitle>Create Subcategory</DialogTitle>
            <DialogDescription>
              Add a new subcategory to a brand category
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="category">Category</Label>
              <Select
                value={formData.categoryId.toString()}
                onValueChange={(value) =>
                  handleChange("categoryId", parseInt(value))
                }
              >
                <SelectTrigger className="w-full">
                  <SelectValue placeholder="Select a category" />
                </SelectTrigger>
                <SelectContent>
                  {categoriesData?.data?.map((category) => (
                    <SelectItem
                      key={category.id}
                      value={category.id.toString()}
                    >
                      {category.categoryName}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="categoryNameEn">Name (English)</Label>
              <Input
                id="categoryNameEn"
                value={formData.categoryNameEn}
                onChange={(e) => handleChange("categoryNameEn", e.target.value)}
                placeholder="Enter English name"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="categoryNameAr">Name (Arabic)</Label>
              <Input
                id="categoryNameAr"
                value={formData.categoryNameAr}
                onChange={(e) => handleChange("categoryNameAr", e.target.value)}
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
