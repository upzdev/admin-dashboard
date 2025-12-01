import { OrdersTable } from "@/components/dashboard/sections/orders/orders-table";
import { PermissionGuard } from "@/components/dashboard/auth/permission-guard";

export default function OrdersPage() {
  return (
    <PermissionGuard module="ORDERS" action="READ">
      <OrdersTable />
    </PermissionGuard>
  );
}
