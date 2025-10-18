import { useQuery } from "@tanstack/react-query";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Skeleton } from "@/components/ui/skeleton";
import { Badge } from "@/components/ui/badge";
import apiClient from "@/lib/axios";

interface ViewCategoryDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  categoryId: number | null;
}

interface SubCategory {
  id: number;
  nameAr: string;
  nameEn: string;
}

interface CategoryData {
  id: number;
  categoryName: string;
  categoryNameAr: string;
  isActive: boolean;
}

interface SubCategoriesResponse {
  data: {
    category: CategoryData;
    subCategories: SubCategory[];
  };
  success: boolean;
  hasError: boolean;
  messages: string[];
  code: number;
}

export function ViewCategoryDialog({
  open,
  onOpenChange,
  categoryId,
}: ViewCategoryDialogProps) {
  const { data, isLoading } = useQuery({
    queryKey: ["brand-category-subcategories", categoryId],
    queryFn: async () => {
      if (!categoryId) return null;
      const response = await apiClient.get<SubCategoriesResponse>(
        `/brand-categories/subcategories-of-category/${categoryId}`,
      );
      return response.data;
    },
    enabled: !!categoryId && open,
  });

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[600px]">
        <DialogHeader>
          <DialogTitle>View Category</DialogTitle>
          <DialogDescription>
            Category details and subcategories
          </DialogDescription>
        </DialogHeader>

        {isLoading ? (
          <div className="space-y-4">
            <div className="space-y-2">
              <Skeleton className="h-4 w-24" />
              <Skeleton className="h-8 w-full" />
            </div>
            <div className="space-y-2">
              <Skeleton className="h-4 w-24" />
              <Skeleton className="h-8 w-full" />
            </div>
            <div className="space-y-2">
              <Skeleton className="h-4 w-32" />
              <Skeleton className="h-20 w-full" />
            </div>
          </div>
        ) : data?.data?.category ? (
          <div className="space-y-6">
            {/* Category Info */}
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="text-muted-foreground text-sm font-medium">
                  ID
                </label>
                <p className="text-lg font-medium">{data.data.category.id}</p>
              </div>
              <div>
                <label className="text-muted-foreground text-sm font-medium">
                  Status
                </label>
                <div className="mt-1">
                  <Badge
                    variant={
                      data.data.category.isActive ? "default" : "secondary"
                    }
                  >
                    {data.data.category.isActive ? "Active" : "Inactive"}
                  </Badge>
                </div>
              </div>
            </div>

            <div>
              <label className="text-muted-foreground text-sm font-medium">
                Category Name (English)
              </label>
              <p className="text-lg">{data.data.category.categoryName}</p>
            </div>

            <div>
              <label className="text-muted-foreground text-sm font-medium">
                Category Name (Arabic)
              </label>
              <p className="font-arabic text-right text-lg" dir="rtl">
                {data.data.category.categoryNameAr}
              </p>
            </div>

            {/* Subcategories */}
            <div>
              <label className="text-muted-foreground mb-3 block text-sm font-medium">
                Subcategories ({data.data.subCategories?.length || 0})
              </label>
              {data.data.subCategories && data.data.subCategories.length > 0 ? (
                <div className="max-h-60 space-y-2 overflow-y-auto rounded-md border p-3">
                  {data.data.subCategories.map((subCategory) => (
                    <div
                      key={subCategory.id}
                      className="bg-muted/50 flex items-center justify-between rounded-md border p-3"
                    >
                      <div className="flex-1">
                        <p className="font-medium">{subCategory.nameEn}</p>
                        <p
                          className="font-arabic text-muted-foreground text-sm"
                          dir="rtl"
                        >
                          {subCategory.nameAr}
                        </p>
                      </div>
                      <Badge variant="outline">ID: {subCategory.id}</Badge>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-muted-foreground text-center text-sm">
                  No subcategories found
                </p>
              )}
            </div>
          </div>
        ) : (
          <p className="text-muted-foreground text-center">
            Failed to load category details
          </p>
        )}
      </DialogContent>
    </Dialog>
  );
}
