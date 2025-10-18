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
  Maximize2,
  ArrowUpDown,
  Target,
  ArrowUpNarrowWide,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import Image from "next/image";

export interface Banner {
  id?: number;
  bannerUrl: string;
  target: string;
  active: boolean;
  segment: string;
  width?: number;
  height?: number;
  order?: number;
  dimension?: number;
}

export const createBannerColumns = (
  onView: (banner: Banner) => void,
  onEdit: (banner: Banner) => void,
  onDelete: (banner: Banner) => void,
  onToggleStatus: (banner: Banner) => void,
  onSetDimensions: (banner: Banner) => void,
  onAssignTarget: (banner: Banner) => void,
  onOrderBanner: (banner: Banner) => void,
): ColumnDef<Banner>[] => [
  {
    accessorKey: "bannerUrl",
    header: "Preview",
    cell: ({ row }) => {
      return (
        <div className="relative h-16 w-24 overflow-hidden rounded-md border">
          <Image
            src={row.getValue("bannerUrl")}
            alt="Banner preview"
            fill
            className="object-cover"
            sizes="96px"
          />
        </div>
      );
    },
  },
  {
    accessorKey: "segment",
    header: ({ column }) => {
      return (
        <Button
          variant="ghost"
          onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
        >
          Segment
          <ArrowUpDown className="ml-2 h-4 w-4" />
        </Button>
      );
    },
    cell: ({ row }) => {
      return <span className="font-medium">{row.getValue("segment")}</span>;
    },
  },
  {
    accessorKey: "target",
    header: "Target",
    cell: ({ row }) => {
      return (
        <Badge variant="outline" className="font-normal">
          {row.getValue("target")}
        </Badge>
      );
    },
  },
  {
    accessorKey: "active",
    header: "Status",
    cell: ({ row }) => {
      const isActive = row.getValue("active") as boolean;
      return (
        <Badge variant={isActive ? "default" : "secondary"}>
          {isActive ? "Active" : "Inactive"}
        </Badge>
      );
    },
  },
  {
    accessorKey: "dimensions",
    header: "Dimensions",
    cell: ({ row }) => {
      const banner = row.original;
      if (banner.width && banner.height) {
        return (
          <span className="text-muted-foreground text-sm">
            {banner.width} × {banner.height}
          </span>
        );
      }
      return <span className="text-muted-foreground text-sm">Not set</span>;
    },
  },
  {
    id: "actions",
    enableHiding: false,
    cell: ({ row }) => {
      const banner = row.original;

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
            <DropdownMenuItem onClick={() => onView(banner)}>
              <Eye className="mr-2 h-4 w-4" />
              View details
            </DropdownMenuItem>
            <DropdownMenuItem onClick={() => onEdit(banner)}>
              <Pencil className="mr-2 h-4 w-4" />
              Edit banner
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem onClick={() => onToggleStatus(banner)}>
              <Power className="mr-2 h-4 w-4" />
              {banner.active ? "Deactivate" : "Activate"}
            </DropdownMenuItem>
            <DropdownMenuItem onClick={() => onSetDimensions(banner)}>
              <Maximize2 className="mr-2 h-4 w-4" />
              Set dimensions
            </DropdownMenuItem>
            <DropdownMenuItem onClick={() => onAssignTarget(banner)}>
              <Target className="mr-2 h-4 w-4" />
              Assign target
            </DropdownMenuItem>
            <DropdownMenuItem onClick={() => onOrderBanner(banner)}>
              <ArrowUpNarrowWide className="mr-2 h-4 w-4" />
              Order banner
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem
              onClick={() => onDelete(banner)}
              className="text-destructive"
            >
              <Trash2 className="mr-2 h-4 w-4" />
              Delete banner
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      );
    },
  },
];
