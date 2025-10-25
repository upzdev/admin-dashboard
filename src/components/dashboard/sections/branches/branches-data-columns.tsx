"use client";
import { ColumnDef } from "@tanstack/react-table";
import { DataTableColumnHeader } from "@/components/ui/data-table/column-header";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Branch } from "@/types/branch";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  DropdownMenuSeparator,
} from "@/components/ui/dropdown-menu";
import { Button } from "@/components/ui/button";
import { MoreHorizontal, Eye, Edit, MapPin, Trash2, Settings } from "lucide-react";

export const createBranchColumns = (
  onView?: (branchId: number) => void,
  onEdit?: (branchId: number) => void,
  onDelete?: (branch: Branch) => void,
  onChangeStatus?: (branchId: number) => void,
  showBrandInfo: boolean = true,
): ColumnDef<Branch>[] => {
  const columns: ColumnDef<Branch>[] = [];

  // Brand logo and name (only for super-admin viewing multiple brands)
  if (showBrandInfo) {
    columns.push(
      {
        accessorKey: "brandLogo",
        header: "Brand",
        cell: ({ row }) => {
          const logoUrl = row.getValue<string>("brandLogo");
          const brandName = row.original.brandName;

          return (
            <div className="flex items-center gap-2">
              <Avatar className="h-8 w-8">
                <AvatarImage src={logoUrl || undefined} alt={brandName} />
                <AvatarFallback>
                  {brandName?.slice(0, 2).toUpperCase() || "BR"}
                </AvatarFallback>
              </Avatar>
              <span className="font-medium">{brandName}</span>
            </div>
          );
        },
      },
    );
  }

  // Branch name
  columns.push({
    accessorKey: "branchName",
    header: ({ column }) => (
      <DataTableColumnHeader column={column} title="Branch Name" />
    ),
    cell: ({ row }) => {
      const branchName = row.getValue<string>("branchName");
      return <div className="font-medium">{branchName || "-"}</div>;
    },
  });

  // Location
  columns.push({
    id: "location",
    accessorFn: (row) => row.branchLocation,
    header: ({ column }) => (
      <DataTableColumnHeader column={column} title="Location" />
    ),
    cell: ({ row }) => {
      const location = row.original.branchLocation;
      return (
        <div className="flex items-start gap-1">
          <MapPin className="mt-0.5 h-4 w-4 text-muted-foreground" />
          <div className="flex flex-col">
            <span className="text-sm">
              {location.street}, {location.buildingNo}
            </span>
            <span className="text-muted-foreground text-xs">
              {location.country}
            </span>
          </div>
        </div>
      );
    },
  });

  // Operational Status
  columns.push({
    accessorKey: "operationalStatus",
    header: ({ column }) => (
      <DataTableColumnHeader column={column} title="Operational Status" />
    ),
    cell: ({ row }) => {
      const status = row.getValue<string>("operationalStatus");
      return (
        <Badge
          variant={
            status === "Active"
              ? "default"
              : status === "Inactive"
                ? "secondary"
                : "outline"
          }
        >
          {status}
        </Badge>
      );
    },
    filterFn: (row, id, value) => {
      return value.includes(row.getValue(id));
    },
  });

  // Account Status
  columns.push({
    accessorKey: "status",
    header: ({ column }) => (
      <DataTableColumnHeader column={column} title="Status" />
    ),
    cell: ({ row }) => {
      const status = row.getValue<string>("status");
      return (
        <Badge
          variant={
            status === "Active"
              ? "default"
              : status === "Pending"
                ? "secondary"
                : "outline"
          }
        >
          {status}
        </Badge>
      );
    },
    filterFn: (row, id, value) => {
      return value.includes(row.getValue(id));
    },
  });

  // Actions
  if (onView || onEdit || onChangeStatus) {
    columns.push({
      id: "actions",
      cell: ({ row }) => {
        const branch = row.original;

        return (
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" className="h-8 w-8 p-0">
                <span className="sr-only">Open menu</span>
                <MoreHorizontal className="h-4 w-4" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              {onView && (
                <DropdownMenuItem onClick={() => onView(branch.branchId)}>
                  <Eye className="mr-2 h-4 w-4" />
                  View details
                </DropdownMenuItem>
              )}
              {onEdit && (
                <DropdownMenuItem onClick={() => onEdit(branch.branchId)}>
                  <Edit className="mr-2 h-4 w-4" />
                  Edit
                </DropdownMenuItem>
              )}
              {onChangeStatus && (
                <DropdownMenuItem onClick={() => onChangeStatus(branch.branchId)}>
                  <Settings className="mr-2 h-4 w-4" />
                  Change Status
                </DropdownMenuItem>
              )}
              {onDelete && (
                <>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem 
                    onClick={() => onDelete(branch)}
                    className="text-destructive"
                  >
                    <Trash2 className="mr-2 h-4 w-4" />
                    Delete
                  </DropdownMenuItem>
                </>
              )}
            </DropdownMenuContent>
          </DropdownMenu>
        );
      },
    });
  }

  return columns;
};
