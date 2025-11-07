import { ColumnDef } from "@tanstack/react-table";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  ArrowUpDown,
  Shield,
  Users,
  MoreHorizontal,
  Eye,
  Edit,
} from "lucide-react";
import { Role } from "@/types/role";

export const createRolesColumns = (
  onView: (roleId: number) => void,
  onEdit: (roleId: number) => void,
): ColumnDef<Role>[] => [
  {
    accessorKey: "roleName",
    header: ({ column }) => {
      return (
        <Button
          variant="ghost"
          onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
        >
          Role Name
          <ArrowUpDown className="ml-2 h-4 w-4" />
        </Button>
      );
    },
    cell: ({ row }) => {
      const roleName = row.getValue("roleName") as string;
      return (
        <div className="flex items-center gap-2">
          <Shield className="text-primary h-4 w-4" />
          <span className="font-medium">{roleName}</span>
        </div>
      );
    },
  },
  {
    accessorKey: "modules",
    header: "Modules",
    cell: ({ row }) => {
      const modules = row.getValue("modules") as Role["modules"];
      return (
        <div className="flex items-center gap-2">
          <Users className="text-muted-foreground h-4 w-4" />
          <span className="text-sm">{modules.length} modules</span>
        </div>
      );
    },
  },
  {
    id: "permissions",
    header: "Permissions",
    cell: ({ row }) => {
      const modules = row.getValue("modules") as Role["modules"];
      const totalPermissions = modules.reduce(
        (total, module) => total + module.permissionResponse.length,
        0,
      );
      return (
        <Badge variant="secondary" className="font-medium">
          {totalPermissions} permissions
        </Badge>
      );
    },
  },
  {
    id: "modulesList",
    header: "Module Access",
    cell: ({ row }) => {
      const modules = row.getValue("modules") as Role["modules"];
      const moduleNames = modules.map((module) => module.moduleName);

      return (
        <div className="flex max-w-md flex-wrap gap-1">
          {moduleNames.slice(0, 3).map((moduleName) => (
            <Badge key={moduleName} variant="outline" className="text-xs">
              {moduleName}
            </Badge>
          ))}
          {moduleNames.length > 3 && (
            <Badge variant="outline" className="text-xs">
              +{moduleNames.length - 3} more
            </Badge>
          )}
        </div>
      );
    },
  },
  {
    id: "actions",
    header: "Actions",
    cell: ({ row }) => {
      const role = row.original;

      return (
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" className="h-8 w-8 p-0">
              <span className="sr-only">Open menu</span>
              <MoreHorizontal className="h-4 w-4" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuLabel>Actions</DropdownMenuLabel>
            <DropdownMenuSeparator />
            <DropdownMenuItem onClick={() => onView(role.id)}>
              <Eye className="mr-2 h-4 w-4" />
              View Details
            </DropdownMenuItem>
            <DropdownMenuItem onClick={() => onEdit(role.id)}>
              <Edit className="mr-2 h-4 w-4" />
              Edit Role
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      );
    },
  },
];
