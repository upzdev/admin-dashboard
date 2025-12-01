"use client";

import { ColumnDef } from "@tanstack/react-table";
import { DataTableColumnHeader } from "@/components/ui/data-table/column-header";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Eye, MoreHorizontal } from "lucide-react";

export interface Order {
  orderId: string;
  brandName: string;
  brandLogo?: string;
  branchName: string;
  subTotal: number;
  discount: number | null;
  points: number;
  reward: number;
  paymentMethod: string;
  orderStatus: string;
  transactionId: string;
}

export const createOrderColumns = (
  onViewDetails?: (order: Order) => void,
): ColumnDef<Order>[] => [
  {
    accessorKey: "transactionId",
    header: ({ column }) => (
      <DataTableColumnHeader column={column} title="Transaction ID" />
    ),
    cell: ({ row }) => {
      const id = row.getValue("transactionId") as string;
      return <span className="font-mono text-xs">{id}</span>;
    },
  },
  {
    accessorKey: "brandName",
    header: ({ column }) => (
      <DataTableColumnHeader column={column} title="Brand" />
    ),
    cell: ({ row }) => {
      const name = row.getValue("brandName") as string;
      const logo = row.original.brandLogo;
      const initials = (name || "-")
        .split(" ")
        .map((n) => n[0])
        .join("")
        .toUpperCase();
      return (
        <div className="flex items-center gap-2">
          <Avatar className="h-6 w-6">
            <AvatarImage src={logo || undefined} alt={name} />
            <AvatarFallback>{initials || "BR"}</AvatarFallback>
          </Avatar>
          <span className="font-medium">{name}</span>
        </div>
      );
    },
  },
  {
    accessorKey: "branchName",
    header: ({ column }) => (
      <DataTableColumnHeader column={column} title="Branch" />
    ),
  },
  {
    accessorKey: "subTotal",
    header: ({ column }) => (
      <DataTableColumnHeader column={column} title="Subtotal" />
    ),
    cell: ({ row }) => {
      const value = row.getValue("subTotal") as number;
      return <span className="font-medium">{value?.toFixed(2)}</span>;
    },
  },
  {
    accessorKey: "discount",
    header: ({ column }) => (
      <DataTableColumnHeader column={column} title="Discount" />
    ),
    cell: ({ row }) => {
      const value = row.getValue("discount") as number | null;
      return (
        <span className="text-muted-foreground">
          {value === null ? "—" : Number(value).toFixed(2)}
        </span>
      );
    },
  },
  {
    accessorKey: "points",
    header: ({ column }) => (
      <DataTableColumnHeader column={column} title="Points" />
    ),
    cell: ({ row }) => {
      const value = row.getValue("points") as number;
      return <span className="font-mono">{value?.toLocaleString()}</span>;
    },
  },
  {
    accessorKey: "reward",
    header: ({ column }) => (
      <DataTableColumnHeader column={column} title="Reward" />
    ),
    cell: ({ row }) => {
      const value = row.getValue("reward") as number;
      return <span className="font-medium">{Number(value).toFixed(2)}</span>;
    },
  },
  {
    accessorKey: "paymentMethod",
    header: ({ column }) => (
      <DataTableColumnHeader column={column} title="Payment" />
    ),
    cell: ({ row }) => {
      const method = row.getValue("paymentMethod") as string;
      return <Badge variant="outline">{method}</Badge>;
    },
  },
  {
    accessorKey: "orderStatus",
    header: ({ column }) => (
      <DataTableColumnHeader column={column} title="Status" />
    ),
    cell: ({ row }) => {
      const status = row.getValue("orderStatus") as string;
      return (
        <Badge
          variant={
            status === "Paid"
              ? "default"
              : status === "Pending"
                ? "secondary"
                : status === "Cancelled"
                  ? "destructive"
                  : "outline"
          }
        >
          {status}
        </Badge>
      );
    },
  },
  {
    id: "actions",
    header: "",
    meta: { className: "w-[60px]" },
    cell: ({ row }) => {
      const order = row.original;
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
            {onViewDetails && (
              <DropdownMenuItem onClick={() => onViewDetails(order)}>
                <Eye className="mr-2 h-4 w-4" />
                View order details
              </DropdownMenuItem>
            )}
            <DropdownMenuSeparator />
          </DropdownMenuContent>
        </DropdownMenu>
      );
    },
  },
];
