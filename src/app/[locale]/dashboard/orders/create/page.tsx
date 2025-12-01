import CreateOrderForm from "@/components/dashboard/sections/orders/create-order-form";
import { PermissionGuard } from "@/components/dashboard/auth/permission-guard";

export default function CreateOrderPage() {
  return (
    <PermissionGuard module="ORDERS" action="CREATE">
      <CreateOrderForm />
    </PermissionGuard>
  );
}
