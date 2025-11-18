import { PermissionGuard } from "@/components/dashboard/auth/permission-guard";
import { AddOnGroupsList } from "@/components/dashboard/sections/menu/addons/add-on-groups-list";

export default function AddOnGroupsPage() {
  return (
    <PermissionGuard module="BRAND" action="READ">
      <AddOnGroupsList />
    </PermissionGuard>
  );
}
