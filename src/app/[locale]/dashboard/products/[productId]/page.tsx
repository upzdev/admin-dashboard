import { PermissionGuard } from "@/components/dashboard/auth/permission-guard";
import ProductDetail from "@/components/dashboard/sections/products/product-detail";

export default function ProductDetailsPage({
  params,
}: {
  params: { productId: string; locale: string };
}) {
  const { productId } = params;
  return (
    <PermissionGuard module="BRAND" action="READ">
      <ProductDetail productId={productId} />
    </PermissionGuard>
  );
}
