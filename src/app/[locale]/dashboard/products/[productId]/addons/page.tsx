import { PermissionGuard } from "@/components/dashboard/auth/permission-guard";
import ProductAddons from "@/components/dashboard/sections/products/product-addons";

interface ProductAddonsPageProps {
  params: Promise<{ productId: string; locale: string }>;
}

export default async function ProductAddonsPage({
  params,
}: ProductAddonsPageProps) {
  const { productId } = await params;
  return (
    <PermissionGuard module="BRAND" action="READ">
      <ProductAddons productId={productId} />
    </PermissionGuard>
  );
}
