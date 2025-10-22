import { BranchesList } from "@/components/dashboard/sections/branches/branches-list";
import { PermissionGuard } from "@/components/dashboard/auth/permission-guard";

export default function BranchesPage() {
  return (
    <PermissionGuard module="BRANCHES" action="READ">
      <BranchesList />
    </PermissionGuard>
  );
}
