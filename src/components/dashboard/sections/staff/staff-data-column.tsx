import { ColumnDef } from "@tanstack/react-table";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Button } from "@/components/ui/button";
import {
  MoreHorizontal,
  Eye,
  Pencil,
  UserCheck,
  Building2,
  MapPin,
  KeyRound,
  ArrowUpDown,
  Shield,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { format, parseISO } from "date-fns";
import { Staff } from "@/types/staff";

export const createStaffColumns = (
  onView: (staff: Staff) => void,
  onEdit: (staff: Staff) => void,
  onUpdateStatus: (staff: Staff) => void,
  onAssignBrand: (staff: Staff) => void,
  onAssignBranch: (staff: Staff) => void,
  onResetPassword: (staff: Staff) => void,
  onAssignCustomRole: (staff: Staff) => void,
): ColumnDef<Staff>[] => [
  {
    accessorKey: "name",
    header: ({ column }) => {
      return (
        <Button
          variant="ghost"
          onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
        >
          Name
          <ArrowUpDown className="ml-2 h-4 w-4" />
        </Button>
      );
    },
    cell: ({ row }) => {
      const name = row.getValue("name") as string;
      return (
        <div className="min-w-0 max-w-[200px]" title={name || "N/A"}>
          <span className="font-medium truncate block">
            {name || "N/A"}
          </span>
        </div>
      );
    },
  },
  {
    accessorKey: "assignedBrandId",
    header: "Assigned Brand",
    cell: ({ row }) => {
      const brandId = row.getValue("assignedBrandId") as string;
      return (
        <div className="min-w-0 max-w-[150px]">
          {brandId ? (
            <Badge variant="outline" className="text-xs">
              <Building2 className="mr-1 h-3 w-3" />
              {brandId.split('@')[0] || brandId}
            </Badge>
          ) : (
            <span className="text-xs text-muted-foreground">Not assigned</span>
          )}
        </div>
      );
    },
  },
  {
    accessorKey: "assignedBranchId",
    header: "Assigned Branch",
    cell: ({ row }) => {
      const branchId = row.getValue("assignedBranchId") as number;
      return (
        <div className="min-w-0 max-w-[120px]">
          {branchId ? (
            <Badge variant="outline" className="text-xs">
              <MapPin className="mr-1 h-3 w-3" />
              Branch {branchId}
            </Badge>
          ) : (
            <span className="text-xs text-muted-foreground">Not assigned</span>
          )}
        </div>
      );
    },
  },
  {
    accessorKey: "email",
    header: ({ column }) => {
      return (
        <Button
          variant="ghost"
          onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
        >
          Email
          <ArrowUpDown className="ml-2 h-4 w-4" />
        </Button>
      );
    },
    cell: ({ row }) => {
      const email = row.getValue("email") as string;
      return (
        <div className="min-w-0 max-w-[250px]" title={email}>
          <span className="text-sm truncate block">
            {email}
          </span>
        </div>
      );
    },
  },
  {
    id: "accountStatus",
    accessorKey: "accountStatus",
    header: "Status",
    cell: ({ row }) => {
      const status = row.getValue("accountStatus") as string;
      
      // Determine badge variant based on status
      let variant: "default" | "destructive" | "secondary" | "outline" = "default";

      switch (status) {
        case "Active":
          variant = "default";
          break;
        case "Pending":
          variant = "secondary";
          break;
        case "Inactive":
          variant = "outline";
          break;
        case "Suspended":
          variant = "destructive";
          break;
        default:
          variant = "outline";
      }

      return (
        <Badge variant={variant}>
          {status}
        </Badge>
      );
    },
  },
  {
    accessorKey: "mobile",
    header: "Mobile",
    cell: ({ row }) => {
      const mobile = row.getValue("mobile") as string;
      return (
        <div className="font-mono text-sm">
          {mobile}
        </div>
      );
    },
  },
  {
    accessorKey: "joinDate",
    header: ({ column }) => {
      return (
        <Button
          variant="ghost"
          onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
        >
          Join Date
          <ArrowUpDown className="ml-2 h-4 w-4" />
        </Button>
      );
    },
    cell: ({ row }) => {
      const joinDate = row.getValue("joinDate") as string;
      
      try {
        // Parse the date string (format: "2025-09-09 08:36PM")
        const dateStr = joinDate.replace(/(\d{4}-\d{2}-\d{2}) (\d{2}:\d{2})(AM|PM)/, '$1T$2:00');
        const date = new Date(dateStr);
        
        if (isNaN(date.getTime())) {
          return <span className="text-sm text-muted-foreground">{joinDate}</span>;
        }
        
        return (
          <div className="text-sm">
            {format(date, "MMM dd, yyyy")}
          </div>
        );
      } catch (error) {
        return <span className="text-sm text-muted-foreground">{joinDate}</span>;
      }
    },
  },
  {
    id: "actions",
    enableHiding: false,
    cell: ({ row }) => {
      const staff = row.original;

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
            <DropdownMenuItem onClick={() => onView(staff)}>
              <Eye className="mr-2 h-4 w-4" />
              View Staff
            </DropdownMenuItem>
            <DropdownMenuItem onClick={() => onEdit(staff)}>
              <Pencil className="mr-2 h-4 w-4" />
              Edit Details
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem onClick={() => onUpdateStatus(staff)}>
              <UserCheck className="mr-2 h-4 w-4" />
              Update Status
            </DropdownMenuItem>
            <DropdownMenuItem onClick={() => onAssignBrand(staff)}>
              <Building2 className="mr-2 h-4 w-4" />
              Assign to Brand
            </DropdownMenuItem>
            <DropdownMenuItem onClick={() => onAssignBranch(staff)}>
              <MapPin className="mr-2 h-4 w-4" />
              Assign to Branch
            </DropdownMenuItem>
            {/* <DropdownMenuItem onClick={() => onAssignCustomRole(staff)}>
              <Shield className="mr-2 h-4 w-4" />
              Assign Custom Role
            </DropdownMenuItem> */}
            <DropdownMenuSeparator />
            <DropdownMenuItem 
              onClick={() => onResetPassword(staff)}
              className="text-orange-600 focus:text-orange-600"
            >
              <KeyRound className="mr-2 h-4 w-4" />
              Reset Password
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      );
    },
  },
];