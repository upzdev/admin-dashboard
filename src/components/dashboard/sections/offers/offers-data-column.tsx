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
  Trash2,
  Power,
  MapPin,
  ArrowUpDown,
  Calendar,
  Target,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { format, isPast, parseISO, differenceInDays } from "date-fns";

export interface Offer {
  offerTitle: string;
  brand: string;
  offerType: string;
  expiry: string;
  redemptionCount: number;
  remainingCount: number;
  target: string;
  createdDate: string;
  assignedBranchesCount: number;
  active?: boolean;
}

export const createOfferColumns = (
  onView: (offer: Offer) => void,
  onEdit: (offer: Offer) => void,
  onDelete: (offer: Offer) => void,
  onToggleStatus: (offer: Offer) => void,
  onViewBranches: (offer: Offer) => void,
): ColumnDef<Offer>[] => [
  {
    accessorKey: "offerTitle",
    header: ({ column }) => {
      return (
        <Button
          variant="ghost"
          onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
        >
          Offer Title
          <ArrowUpDown className="ml-2 h-4 w-4" />
        </Button>
      );
    },
    cell: ({ row }) => {
      const title = row.getValue("offerTitle") as string;
      return <span className="font-medium">{title}</span>;
    },
  },
  {
    id: "status",
    header: "Status",
    cell: ({ row }) => {
      const expiryDate = parseISO(row.original.expiry);
      const isExpired = isPast(expiryDate);
      const daysUntilExpiry = differenceInDays(expiryDate, new Date());

      // Determine status and color
      let variant: "default" | "destructive" | "secondary" = "default";
      let label = "Active";
      let className = "bg-green-500 hover:bg-green-600 text-white";

      if (isExpired) {
        variant = "destructive";
        label = "Expired";
        className = "bg-red-500 hover:bg-red-600 text-white";
      } else if (daysUntilExpiry <= 7) {
        variant = "secondary";
        label = "Expiring Soon";
        className = "bg-amber-500 hover:bg-amber-600 text-white";
      }

      return (
        <Badge variant={variant} className={className}>
          {label}
        </Badge>
      );
    },
  },
  {
    id: "brandName",
    accessorKey: "brand",
    header: ({ column }) => {
      return (
        <Button
          variant="ghost"
          onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
        >
          Brand
          <ArrowUpDown className="ml-2 h-4 w-4" />
        </Button>
      );
    },
    cell: ({ row }) => {
      return <span className="font-medium">{row.getValue("brandName")}</span>;
    },
  },
  {
    accessorKey: "offerType",
    header: "Type",
    cell: ({ row }) => {
      const type = row.getValue("offerType") as string;
      return (
        <Badge variant="outline" className="font-medium">
          {type}
        </Badge>
      );
    },
  },
  {
    accessorKey: "target",
    header: "Target",
    cell: ({ row }) => {
      const target = row.getValue("target") as string;
      return (
        <div className="flex items-center gap-2">
          <Target className="text-muted-foreground h-4 w-4" />
          <span className="text-sm">{target}</span>
        </div>
      );
    },
  },
  {
    accessorKey: "expiry",
    header: ({ column }) => {
      return (
        <Button
          variant="ghost"
          onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
        >
          Expiry Date
          <ArrowUpDown className="ml-2 h-4 w-4" />
        </Button>
      );
    },
    cell: ({ row }) => {
      const expiryDate = parseISO(row.getValue("expiry"));
      const isExpired = isPast(expiryDate);
      return (
        <div className="flex items-center gap-2">
          <Calendar className="text-muted-foreground h-4 w-4" />
          <span className={isExpired ? "text-destructive" : ""}>
            {format(expiryDate, "MMM dd, yyyy")}
          </span>
        </div>
      );
    },
  },
  {
    accessorKey: "redemptionCount",
    header: ({ column }) => {
      return (
        <Button
          variant="ghost"
          onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
        >
          Redeemed
          <ArrowUpDown className="ml-2 h-4 w-4" />
        </Button>
      );
    },
    cell: ({ row }) => {
      return (
        <span className="font-medium">{row.getValue("redemptionCount")}</span>
      );
    },
  },
  {
    accessorKey: "remainingCount",
    header: ({ column }) => {
      return (
        <Button
          variant="ghost"
          onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
        >
          Remaining
          <ArrowUpDown className="ml-2 h-4 w-4" />
        </Button>
      );
    },
    cell: ({ row }) => {
      const remaining = row.getValue("remainingCount") as number;
      return (
        <Badge
          variant={remaining === 0 ? "destructive" : "secondary"}
          className="font-medium"
        >
          {remaining}
        </Badge>
      );
    },
  },
  {
    accessorKey: "assignedBranchesCount",
    header: "Branches",
    cell: ({ row }) => {
      const count = row.getValue("assignedBranchesCount") as number;
      return (
        <div className="flex items-center gap-2">
          <MapPin className="text-muted-foreground h-4 w-4" />
          <span className="text-sm">{count}</span>
        </div>
      );
    },
  },
  {
    id: "actions",
    cell: ({ row }) => {
      const offer = row.original;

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
            <DropdownMenuItem onClick={() => onView(offer)}>
              <Eye className="mr-2 h-4 w-4" />
              View details
            </DropdownMenuItem>
            <DropdownMenuItem onClick={() => onEdit(offer)}>
              <Pencil className="mr-2 h-4 w-4" />
              Edit offer
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem onClick={() => onToggleStatus(offer)}>
              <Power className="mr-2 h-4 w-4" />
              {offer.active ? "Deactivate" : "Activate"}
            </DropdownMenuItem>
            <DropdownMenuItem onClick={() => onViewBranches(offer)}>
              <MapPin className="mr-2 h-4 w-4" />
              View branches
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem
              onClick={() => onDelete(offer)}
              className="text-destructive"
            >
              <Trash2 className="mr-2 h-4 w-4" />
              Delete offer
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      );
    },
  },
];
