import { PermissionGuard } from "@/components/dashboard/auth/permission-guard";
import ProductDetail from "@/components/dashboard/sections/products/product-detail";

interface ProductDetailsPageProps {
  params: Promise<{ productId: string; locale: string }>;
}

export default async function ProductDetailsPage({
  params,
}: ProductDetailsPageProps) {
  const { productId } = await params;
  return (
    <PermissionGuard module="BRAND" action="READ">
      <ProductDetail productId={productId} />
    </PermissionGuard>
  );
}
