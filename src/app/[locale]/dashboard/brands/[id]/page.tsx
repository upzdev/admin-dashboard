import BrandDetail from "@/components/dashboard/sections/brands/brand-detail";

interface BrandDetailPageProps {
  params: Promise<{
    id: string;
    locale: string;
  }>;
}

export default async function BrandDetailPage({
  params,
}: BrandDetailPageProps) {
  const { id } = await params;
  return <BrandDetail brandId={id} />;
}
