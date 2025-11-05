import CustomerDetail from "@/components/dashboard/sections/customers/customer-detail";

interface CustomerDetailsPageProps {
  params: Promise<{ customerId: string; locale: string }>;
}

export default async function CustomerDetailsPage({
  params,
}: CustomerDetailsPageProps) {
  const { customerId } = await params;
  return <CustomerDetail customerId={customerId} />;
}
