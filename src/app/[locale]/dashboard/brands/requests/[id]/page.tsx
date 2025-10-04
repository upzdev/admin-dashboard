import BrandRequestDetail from '@/components/dashboard/fragments/brands/brand-request-detail-fragment';

interface PageProps {
  params: Promise<{
    locale: string;
    id: string;
  }>;
}

export default async function BrandRequestDetailPage({ params }: PageProps) {
  const { id } = await params;
  
  return <BrandRequestDetail brandId={id} />;
}