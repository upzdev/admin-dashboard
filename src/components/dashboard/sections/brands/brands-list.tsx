"use client";

import { useState } from "react";
import { useRouter, useParams } from "next/navigation";
import { DataTable } from "@/components/ui/data-table/data-table";
import { createBrandColumns } from "./brands-data-columns";
import { Button } from "@/components/ui/button";
import { Plus } from "lucide-react";
import { usePermissions } from "@/hooks/use-auth";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import apiClient from "@/lib/axios";
import { ToggleStatusDialog } from "./toggle-status-dialog";
import { Brand } from "@/types/brand";

interface AccountStatus {
  name: string;
  code: number;
}

interface BrandCategory {
  id: number;
  categoryName: string;
  isActive: boolean;
  description: string;
  logo: string;
  colors: string[];
}

export function BrandsList() {
  const router = useRouter();
  const params = useParams();
  const locale = (params.locale as string) || "en";
  const { can } = usePermissions();
  const queryClient = useQueryClient();

  // Toggle status dialog state
  const [toggleStatusDialogOpen, setToggleStatusDialogOpen] = useState(false);
  const [selectedBrand, setSelectedBrand] = useState<Brand | null>(null);

  // Fetch account statuses
  const { data: accountStatuses } = useQuery({
    queryKey: ["accountStatuses"],
    queryFn: async () => {
      const response = await apiClient.get("/settings/account-statuses");
      return response.data?.data || [];
    },
    // staleTime: 5 * 60 * 1000, // Cache for 5 minutes
  });

  // Fetch brand categories
  const { data: brandCategories } = useQuery({
    queryKey: ["brandCategories"],
    queryFn: async () => {
      const response = await apiClient.get("/brand-categories");
      return response.data?.data || [];
    },
    // staleTime: 5 * 60 * 1000, // Cache for 5 minutes
  });

  const handleView = (brandId: string) => {
    router.push(`/${locale}/dashboard/brands/${brandId}`);
  };

  const handleEdit = (brandId: string) => {
    router.push(`/${locale}/dashboard/brands/${brandId}/edit`);
  };

  const handleAddBrand = () => {
    router.push(`/${locale}/dashboard/brands/new`);
  };

  const handleToggleStatus = (brand: Brand) => {
    setSelectedBrand(brand);
    setToggleStatusDialogOpen(true);
  };

  const columns = createBrandColumns(
    handleView,
    handleEdit,
    handleToggleStatus,
  );

  // If your API expects different parameter names, adjust the 'id' field accordingly
  const filterableColumns = [
    {
      id: "status",
      title: "Status",
      options:
        accountStatuses?.map((status: AccountStatus) => ({
          label: status.name,
          value: String(status.code),
        })) || [],
    },
    {
      id: "categoryId",
      title: "Category",
      options:
        brandCategories
          ?.filter((category: BrandCategory) => category.isActive)
          ?.map((category: BrandCategory) => ({
            label: category.categoryName,
            value: category.id.toString(),
          })) || [],
    },
  ];

  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-2xl font-bold">Brands</h1>
        <p className="text-muted-foreground">
          Manage your brands and their details
        </p>
      </div>

      <DataTable
        columns={columns}
        queryKey="brands"
        apiUrl="/brand/list"
        searchPlaceholder="Search brands..."
        filterableColumns={filterableColumns}
        // dateRangeColumn="createdDate"
        actions={
          can("BRAND", "CREATE") && (
            <Button size="sm" onClick={handleAddBrand}>
              <Plus className="mr-2 h-4 w-4" />
              Add Brand
            </Button>
          )
        }
      />

      {/* Toggle Status Dialog */}
      <ToggleStatusDialog
        open={toggleStatusDialogOpen}
        onOpenChange={setToggleStatusDialogOpen}
        brandId={selectedBrand?.brandId || null}
        currentStatus={selectedBrand?.accountStatus}
        onSuccess={() => {
          queryClient.invalidateQueries({ queryKey: ["brands"] });
        }}
      />
    </div>
  );
}
