import { RolesTable } from "@/components/dashboard/sections/roles";
import { PermissionGuard } from "@/components/dashboard/auth/permission-guard";

export default function RolesPage() {
  return (
    <PermissionGuard module="ACCOUNT" action="CREATE">
      <RolesTable />
    </PermissionGuard>
  );
}
