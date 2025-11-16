"use client";

import { useMemo, useState } from "react";
import { DataTable } from "@/components/ui/data-table/data-table";
import { Product, createProductColumns } from "./products-columns";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Building2 } from "lucide-react";
import { useAuthStore } from "@/store/auth-store";
import { BrandSelector } from "@/components/dashboard/sections/branches/brand-selector";
import { useParams, useRouter } from "next/navigation";
import { ChangeProductStatusDialog } from "./change-product-status-dialog";
import { useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Plus } from "lucide-react";
import { CreateProductDialog } from "./create-product-dialog";
import { EditProductDialog } from "./edit-product-dialog";

export function ProductsList() {
  const user = useAuthStore((state) => state.user);

  const isSuperAdmin = useMemo(() => {
    return user?.roles?.some((r) => r === "SUPER-ADMIN") || false;
  }, [user?.roles]);

  const [selectedBrandId, setSelectedBrandId] = useState<string | null>(null);
  const [statusDialogOpen, setStatusDialogOpen] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [createDialogOpen, setCreateDialogOpen] = useState(false);
  const router = useRouter();
  const params = useParams();
  const locale = (params?.locale as string) || "en";
  const queryClient = useQueryClient();

  const apiUrl = useMemo(() => {
    if (isSuperAdmin) {
      if (!selectedBrandId) return null;
      return `/product?brandId=${selectedBrandId}`;
    }
    return "/product";
  }, [isSuperAdmin, selectedBrandId]);

  const handleViewDetails = (product: Product) => {
    router.push(`/${locale}/dashboard/products/${product.id}`);
  };

  const handleViewOptions = (product: Product) => {
    router.push(`/${locale}/dashboard/products/${product.id}/addons`);
  };

  const handleChangeStatus = (product: Product) => {
    setSelectedProduct(product);
    setStatusDialogOpen(true);
  };

  const [editDialogOpen, setEditDialogOpen] = useState(false);
  const [editedProduct, setEditedProduct] = useState<Product | null>(null);

  const handleEditProduct = (product: Product) => {
    setEditedProduct(product);
    setEditDialogOpen(true);
  };

  const columns = createProductColumns(
    handleViewDetails,
    handleViewOptions,
    handleChangeStatus,
    handleEditProduct,
  );

  const tableQueryKey = isSuperAdmin
    ? `products-${selectedBrandId}`
    : "products";

  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-2xl font-bold">Products</h1>
        <p className="text-muted-foreground">
          View products for a brand and their statuses
        </p>
      </div>

      {isSuperAdmin && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Building2 className="h-5 w-5" />
              Select Brand
            </CardTitle>
            <CardDescription>
              Choose a brand to view its products
            </CardDescription>
          </CardHeader>
          <CardContent>
            <BrandSelector
              selectedBrandId={selectedBrandId}
              onBrandChange={setSelectedBrandId}
            />
          </CardContent>
        </Card>
      )}

      {isSuperAdmin && !selectedBrandId ? (
        <Alert>
          <Building2 className="h-4 w-4" />
          <AlertDescription>
            Please select a brand above to view its products.
          </AlertDescription>
        </Alert>
      ) : (
        <DataTable
          columns={columns}
          queryKey={tableQueryKey}
          apiUrl={apiUrl!}
          searchPlaceholder="Search products..."
          filterableColumns={[
            {
              id: "status",
              title: "Status",
              options: [
                { label: "Active", value: "Active" },
                { label: "Inactive", value: "Inactive" },
              ],
            },
          ]}
          zeroBasedPagination={true}
          actions={
            <Button
              size="sm"
              onClick={() => setCreateDialogOpen(true)}
              disabled={isSuperAdmin && !selectedBrandId}
            >
              <Plus className="mr-2 h-4 w-4" />
              Create Product
            </Button>
          }
        />
      )}

      <ChangeProductStatusDialog
        open={statusDialogOpen}
        onOpenChange={setStatusDialogOpen}
        product={selectedProduct}
        queryKeyToInvalidate={tableQueryKey}
      />

      <CreateProductDialog
        open={createDialogOpen}
        onOpenChange={setCreateDialogOpen}
        brandId={isSuperAdmin ? selectedBrandId : null}
        queryKeyToInvalidate={tableQueryKey}
      />

      {editedProduct && (
        <EditProductDialog
          open={editDialogOpen}
          onOpenChange={(open: boolean) => {
            setEditDialogOpen(open);
            if (!open) setEditedProduct(null);
          }}
          brandId={isSuperAdmin ? selectedBrandId : null}
          product={editedProduct}
          queryKeyToInvalidate={tableQueryKey}
        />
      )}
    </div>
  );
}
