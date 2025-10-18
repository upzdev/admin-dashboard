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
  ArrowUpDown,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";

interface OfferType {
  id: number;
  titleEn: string;
  titleAr: string | null;
  emoji: string | null;
  status: boolean;
}

export const createOfferTypeColumns = (
  onView: (id: number) => void,
  onEdit: (id: number) => void,
  onDelete: (offerType: OfferType) => void,
  onToggleStatus: (offerType: OfferType) => void,
): ColumnDef<OfferType>[] => [
  {
    accessorKey: "id",
    header: ({ column }) => {
      return (
        <Button
          variant="ghost"
          onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
        >
          ID
          <ArrowUpDown className="ml-2 h-4 w-4" />
        </Button>
      );
    },
    cell: ({ row }) => {
      return <span className="font-medium">{row.getValue("id")}</span>;
    },
  },
  {
    accessorKey: "emoji",
    header: "Emoji",
    cell: ({ row }) => {
      const emoji = row.getValue("emoji") as string | null;
      return (
        <div className="flex items-center justify-center">
          {emoji ? (
            <span className="text-2xl">{emoji}</span>
          ) : (
            <span className="text-muted-foreground text-sm">-</span>
          )}
        </div>
      );
    },
  },
  {
    accessorKey: "titleEn",
    header: ({ column }) => {
      return (
        <Button
          variant="ghost"
          onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
        >
          Title (English)
          <ArrowUpDown className="ml-2 h-4 w-4" />
        </Button>
      );
    },
    cell: ({ row }) => {
      return <span className="font-medium">{row.getValue("titleEn")}</span>;
    },
  },
  {
    accessorKey: "titleAr",
    header: "Title (Arabic)",
    cell: ({ row }) => {
      const titleAr = row.getValue("titleAr") as string | null;
      return titleAr ? (
        <span className="font-arabic text-right" dir="rtl">
          {titleAr}
        </span>
      ) : (
        <span className="text-muted-foreground text-sm">-</span>
      );
    },
  },
  {
    accessorKey: "status",
    header: "Status",
    cell: ({ row }) => {
      const status = row.getValue("status") as boolean;
      return (
        <Badge variant={status ? "default" : "secondary"}>
          {status ? "Active" : "Inactive"}
        </Badge>
      );
    },
  },
  {
    id: "actions",
    enableHiding: false,
    cell: ({ row }) => {
      const offerType = row.original;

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
            <DropdownMenuItem onClick={() => onView(offerType.id)}>
              <Eye className="mr-2 h-4 w-4" />
              View details
            </DropdownMenuItem>
            <DropdownMenuItem onClick={() => onEdit(offerType.id)}>
              <Pencil className="mr-2 h-4 w-4" />
              Edit offer type
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem onClick={() => onToggleStatus(offerType)}>
              <Power className="mr-2 h-4 w-4" />
              Toggle status
            </DropdownMenuItem>
            <DropdownMenuItem
              onClick={() => onDelete(offerType)}
              className="text-destructive"
            >
              <Trash2 className="mr-2 h-4 w-4" />
              Delete offer type
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      );
    },
  },
];
