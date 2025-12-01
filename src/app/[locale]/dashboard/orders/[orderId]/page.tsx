import OrderDetail from "@/components/dashboard/sections/orders/order-detail";

interface PageProps {
  params: Promise<{ locale: string; orderId: string }>;
}

export default async function OrderDetailPage({ params }: PageProps) {
  const { orderId } = await params;
  return <OrderDetail orderId={orderId} />;
}
