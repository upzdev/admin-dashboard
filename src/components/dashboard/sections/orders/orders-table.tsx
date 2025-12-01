"use client";

import { useMemo, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { DataTable } from "@/components/ui/data-table/data-table";
import { createOrderColumns } from "./orders-columns";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Building2 } from "lucide-react";
import { BrandSelector } from "@/components/dashboard/sections/branches/brand-selector";
import { useAuthStore } from "@/store/auth-store";
import { Button } from "@/components/ui/button";
import { Plus } from "lucide-react";
import { usePermissions } from "@/components/dashboard/auth/permission-guard";

export function OrdersTable() {
  const params = useParams();
  const router = useRouter();
  const locale = (params.locale as string) || "en";

  const user = useAuthStore((state) => state.user);
  const isLoading = useAuthStore((state) => state.isLoading);
  const { can } = usePermissions();

  const isSuperAdmin = useMemo(() => {
    const isAdmin = user?.roles.some((role) => role === "SUPER-ADMIN");
    return isAdmin;
  }, [user?.roles]);

  const [selectedBrandId, setSelectedBrandId] = useState<string | null>(null);

  const apiUrl = useMemo(() => {
    if (isSuperAdmin) {
      if (!selectedBrandId) return null;
      return `/orders?brandId=${selectedBrandId}`;
    }
    return "/orders";
  }, [isSuperAdmin, selectedBrandId]);

  const columns = useMemo(
    () =>
      createOrderColumns((order) => {
        const orderId = order.orderId;
        router.push(`/${locale}/dashboard/orders/${orderId}`);
      }),
    [router, locale],
  );

  if (isLoading) {
    return (
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-bold">Orders</h1>
          <p className="text-muted-foreground">Loading...</p>
        </div>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-bold">Orders</h1>
          <Alert>
            <AlertDescription>
              Unable to load user information. Please try logging in again.
            </AlertDescription>
          </Alert>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Orders</h1>
        <p className="text-muted-foreground">View and manage orders</p>
      </div>

      {isSuperAdmin && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Building2 className="h-5 w-5" />
              Select Brand
            </CardTitle>
            <CardDescription>
              Choose a brand to view orders for that brand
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
            Please select a brand above to view its orders.
          </AlertDescription>
        </Alert>
      ) : (
        <DataTable
          columns={columns}
          queryKey={isSuperAdmin ? `orders-${selectedBrandId}` : "orders"}
          apiUrl={apiUrl!}
          searchPlaceholder="Search orders..."
          zeroBasedPagination={true}
          actions={
            can("ORDERS", "CREATE") && (
              <Button
                size="sm"
                onClick={() => {
                  if (isSuperAdmin && selectedBrandId) {
                    router.push(
                      `/${locale}/dashboard/orders/create?brandId=${selectedBrandId}`,
                    );
                  } else {
                    router.push(`/${locale}/dashboard/orders/create`);
                  }
                }}
              >
                <Plus className="mr-2 h-4 w-4" />
                Create Order
              </Button>
            )
          }
        />
      )}
    </div>
  );
}
