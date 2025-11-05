"use client";

import { ColumnDef } from "@tanstack/react-table";
import { DataTableColumnHeader } from "@/components/ui/data-table/column-header";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Customer } from "@/types/customer";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  DropdownMenuSeparator,
} from "@/components/ui/dropdown-menu";
import { Button } from "@/components/ui/button";
import {
  MoreHorizontal,
  Eye,
  Edit,
  Wallet,
  Mail,
  Phone,
  CheckCircle,
  XCircle,
  Clock,
  Trash2,
  Ticket,
} from "lucide-react";
import { format, parseISO } from "date-fns";

export const createCustomerColumns = (
  onView: (customer: Customer) => void,
  onEdit?: (customer: Customer) => void,
  onSubscribe?: (customer: Customer) => void,
  onDelete?: (customer: Customer) => void,
): ColumnDef<Customer>[] => [
  {
    accessorKey: "fullName",
    header: ({ column }) => (
      <DataTableColumnHeader column={column} title="Customer" />
    ),
    cell: ({ row }) => {
      const customer = row.original;
      const initials = (() => {
        const name = customer.fullName?.trim() ?? "";
        if (!name) return "??";
        const words = name.split(/\s+/).filter(Boolean);
        if (words.length >= 2) {
          return (words[0][0] + words[1][0]).toUpperCase();
        }
        const first = words[0];
        if (!first) return "??";
        const two = first.slice(0, 2);
        const result = two.length === 2 ? two : two[0] + two[0];
        return result.toUpperCase();
      })();

      return (
        <div className="flex items-center gap-3">
          <Avatar className="h-8 w-8">
            <AvatarFallback className="text-xs">{initials}</AvatarFallback>
          </Avatar>
          <div className="flex flex-col">
            <span className="font-medium">{customer.fullName || "N/A"}</span>
            {/* <span className="text-xs text-muted-foreground">
              {customer.customerId}
            </span> */}
          </div>
        </div>
      );
    },
  },
  // Contact column removed per API returning null for mobileNo
  {
    accessorKey: "pointsBalance",
    header: ({ column }) => (
      <DataTableColumnHeader column={column} title="Available Points" />
    ),
    cell: ({ row }) => {
      const customer = row.original;
      const points = customer.pointsBalance ?? 0;

      return (
        <div className="flex items-center gap-1">
          <span className="font-medium text-blue-600">
            {points.toLocaleString()}
          </span>
          <span className="text-muted-foreground text-xs">
            {points > 1 ? "points" : "point"}
          </span>
        </div>
      );
    },
  },
  {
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
              : status === "Suspended"
                ? "destructive"
                : "secondary"
          }
        >
          {status}
        </Badge>
      );
    },
    filterFn: (row, id, value) => {
      return value.includes(row.getValue(id));
    },
  },
  {
    accessorKey: "registeredAt",
    header: ({ column }) => (
      <DataTableColumnHeader column={column} title="Joined" />
    ),
    cell: ({ row }) => {
      const date = row.getValue<string>("registeredAt");
      if (!date) return <span className="text-muted-foreground">N/A</span>;

      try {
        return (
          <span className="text-sm">
            {format(parseISO(date), "MMM dd, yyyy")}
          </span>
        );
      } catch {
        return <span className="text-muted-foreground">Invalid date</span>;
      }
    },
  },
  {
    id: "actions",
    cell: ({ row }) => {
      const customer = row.original;

      return (
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" className="h-8 w-8 p-0">
              <span className="sr-only">Open menu</span>
              <MoreHorizontal className="h-4 w-4" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuItem onClick={() => onView(customer)}>
              <Eye className="mr-2 h-4 w-4" />
              View Details
            </DropdownMenuItem>
            {onEdit && (
              <>
                <DropdownMenuSeparator />
                <DropdownMenuItem onClick={() => onEdit(customer)}>
                  <Edit className="mr-2 h-4 w-4" />
                  Edit Customer
                </DropdownMenuItem>
              </>
            )}
            {onSubscribe && (
              <>
                <DropdownMenuSeparator />
                <DropdownMenuItem onClick={() => onSubscribe(customer)}>
                  <Ticket className="mr-2 h-4 w-4" />
                  Subscribe to Offer
                </DropdownMenuItem>
              </>
            )}
            {onDelete && (
              <>
                <DropdownMenuSeparator />
                <DropdownMenuItem
                  onClick={() => onDelete(customer)}
                  className="text-red-600 focus:text-red-600"
                >
                  <Trash2 className="mr-2 h-4 w-4" />
                  Delete Customer
                </DropdownMenuItem>
              </>
            )}
          </DropdownMenuContent>
        </DropdownMenu>
      );
    },
  },
];
