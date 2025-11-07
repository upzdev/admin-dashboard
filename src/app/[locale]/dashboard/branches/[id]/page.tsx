import { BranchDetail } from "@/components/dashboard/sections/branches/branch-detail";
import { PermissionGuard } from "@/components/dashboard/auth/permission-guard";

interface BranchDetailPageProps {
  params: Promise<{
    id: string;
    locale: string;
  }>;
}

export default async function BranchDetailPage({
  params,
}: BranchDetailPageProps) {
  const { id } = await params;
  const branchId = parseInt(id);

  return (
    <PermissionGuard module="BRANCHES" action="READ">
      <BranchDetail branchId={branchId} />
    </PermissionGuard>
  );
}
