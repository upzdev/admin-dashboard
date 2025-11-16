import { PermissionGuard } from "@/components/dashboard/auth/permission-guard";
import { ProductsList } from "@/components/dashboard/sections/products/products-list";

export default function ProductsPage() {
  return (
    <PermissionGuard module="BRAND" action="READ">
      <ProductsList />
    </PermissionGuard>
  );
}
