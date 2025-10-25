import { BranchDetail } from "@/components/dashboard/sections/branches/branch-detail";
import { PermissionGuard } from "@/components/dashboard/auth/permission-guard";

interface BranchDetailPageProps {
  params: {
    id: string;
    locale: string;
  };
}

export default function BranchDetailPage({ params }: BranchDetailPageProps) {
  const branchId = parseInt(params.id);

  return (
    <PermissionGuard module="BRANCHES" action="READ">
      <BranchDetail branchId={branchId} />
    </PermissionGuard>
  );
}