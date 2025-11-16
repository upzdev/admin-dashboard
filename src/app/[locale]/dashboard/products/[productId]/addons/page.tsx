import { PermissionGuard } from "@/components/dashboard/auth/permission-guard";
import ProductAddons from "@/components/dashboard/sections/products/product-addons";

export default function ProductAddonsPage({
  params,
}: {
  params: { productId: string; locale: string };
}) {
  const { productId } = params;
  return (
    <PermissionGuard module="BRAND" action="READ">
      <ProductAddons productId={productId} />
    </PermissionGuard>
  );
}
