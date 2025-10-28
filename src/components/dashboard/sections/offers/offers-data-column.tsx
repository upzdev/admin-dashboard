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
  id: number;
  offerTitle: string;
  brand: string;
  offerType: string;
  expiry: string;
  redemptionCount: number;
  remainingCount: number;
  target: string;
  createdDate: string;
  assignedBranchesCount: number;
  status: string;
}

export const createOfferColumns = (
  onView: (offer: Offer) => void,
  onEdit: (offer: Offer) => void,
  onDelete: (offer: Offer) => void,
  onChangeStatus: (offer: Offer) => void,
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
      return (
        <div className="min-w-0 max-w-[250px]" title={title}>
          <span className="font-medium truncate block">{title}</span>
        </div>
      );
    },
  },
  {
    id: "status",
    header: "Status",
    cell: ({ row }) => {
      const status = row.original.status;
      
      // Determine badge variant based on status
      let variant: "default" | "destructive" | "secondary" = "default";

      if (status === "Expired") {
        variant = "destructive";
      } else if (status === "Created") {
        variant = "secondary";
      } else if (status === "Active") {
        variant = "default";
      }

      return (
        <Badge variant={variant}>
          {status}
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
    meta: {
      className: "hidden sm:table-cell",
    },
    cell: ({ row }) => {
      const brand = row.getValue("brandName") as string;
      return (
        <div className="min-w-0 max-w-[120px]" title={brand}>
          <span className="font-medium truncate block">{brand}</span>
        </div>
      );
    },
  },
  {
    accessorKey: "offerType",
    header: "Type",
    meta: {
      className: "hidden md:table-cell",
    },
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
    meta: {
      className: "hidden lg:table-cell",
    },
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
          Expiry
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
          <span className={`text-sm ${isExpired ? "text-destructive" : ""}`}>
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
    meta: {
      className: "hidden lg:table-cell",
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
    meta: {
      className: "hidden lg:table-cell",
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
    meta: {
      className: "hidden md:table-cell",
    },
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
    header: "",
    meta: {
      className: "w-[60px]",
    },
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
          <DropdownMenuContent align="end" className="w-48">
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
            <DropdownMenuItem onClick={() => onChangeStatus(offer)}>
              <Power className="mr-2 h-4 w-4" />
              Change Status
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
