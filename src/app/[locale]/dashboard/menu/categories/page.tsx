import { PermissionGuard } from "@/components/dashboard/auth/permission-guard";
import { MenuCategoriesList } from "@/components/dashboard/sections/menu/categories/menu-categories-list";

export default function MenuCategoriesPage() {
  return (
    <PermissionGuard module="BRAND" action="READ">
      <MenuCategoriesList />
    </PermissionGuard>
  );
}
