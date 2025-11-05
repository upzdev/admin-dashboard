"use client";

import { useState } from "react";
import { useRouter, useParams } from "next/navigation";
import { DataTable } from "@/components/ui/data-table/data-table";
import { createCustomerColumns } from "./customers-data-column";
import { Button } from "@/components/ui/button";
import { Users, UserPlus, Search } from "lucide-react";
import { Customer } from "@/types/customer";
import { useLocalizedPath } from "@/lib/navigation-config";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { deleteCustomer } from "@/services/customer-service";
import { EditCustomerDialog } from "./edit-customer-dialog";
import { SubscribeToOfferDialog } from "./subscribe-to-offer-dialog";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";

export function CustomersTable() {
  const router = useRouter();
  const params = useParams();
  const locale = params.locale as string;
  const queryClient = useQueryClient();
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [customerToDelete, setCustomerToDelete] = useState<Customer | null>(
    null,
  );
  const [editDialogOpen, setEditDialogOpen] = useState(false);
  const [customerToEdit, setCustomerToEdit] = useState<Customer | null>(null);
  const [subscribeDialogOpen, setSubscribeDialogOpen] = useState(false);
  const [customerToSubscribe, setCustomerToSubscribe] =
    useState<Customer | null>(null);

  // Action handlers
  const handleView = (customer: Customer) => {
    // Navigate to dynamic customer details route using customerId
    router.push(`/${locale}/dashboard/customers/${customer.customerId}`);
  };

  const handleDelete = (customer: Customer) => {
    setCustomerToDelete(customer);
    setDeleteDialogOpen(true);
  };

  const handleEdit = (customer: Customer) => {
    setCustomerToEdit(customer);
    setEditDialogOpen(true);
  };

  const handleSubscribe = (customer: Customer) => {
    setCustomerToSubscribe(customer);
    setSubscribeDialogOpen(true);
  };

  const deleteMutation = useMutation({
    mutationFn: async (cust: Customer) => {
      return await deleteCustomer(cust.customerId);
    },
    onSuccess: (data) => {
      if (data?.hasError || data?.success === false) {
        toast.error(data?.messages?.join(", ") || "Failed to delete customer");
      } else {
        toast.success("Customer deleted successfully");
        queryClient.invalidateQueries({ queryKey: ["customers"] });
      }
      setDeleteDialogOpen(false);
      setCustomerToDelete(null);
    },
    onError: (error: unknown) => {
      const message =
        error instanceof Error ? error.message : "Failed to delete customer";
      toast.error(message);
      setDeleteDialogOpen(false);
    },
  });

  const confirmDelete = () => {
    if (customerToDelete) {
      deleteMutation.mutate(customerToDelete);
    }
  };

  // Create columns with action handlers
  const columns = createCustomerColumns(
    handleView,
    handleEdit,
    handleSubscribe,
    handleDelete,
  );

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold tracking-tight">
            Customer Management
          </h2>
          <p className="text-muted-foreground">
            View and manage customer accounts and wallets
          </p>
        </div>
      </div>

      {/* Data Table */}
      <DataTable
        columns={columns}
        queryKey="customers"
        apiUrl="/customers/fetch-customers"
        searchPlaceholder="Search customers by name or email..."
        filterableColumns={[
          {
            id: "status",
            title: "Status",
            options: [
              { label: "Active", value: "Active" },
              { label: "Inactive", value: "Inactive" },
              { label: "Suspended", value: "Suspended" },
              { label: "Pending", value: "Pending" },
            ],
          },
        ]}
        dateRangeColumn="registeredAt"
        zeroBasedPagination={false}
      />

      {/* Delete Confirmation Dialog */}
      <AlertDialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete customer?</AlertDialogTitle>
            <AlertDialogDescription>
              This action cannot be undone. This will permanently delete{" "}
              <span className="font-medium">
                {customerToDelete?.fullName || customerToDelete?.customerId}
              </span>{" "}
              from your system.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel onClick={() => setDeleteDialogOpen(false)}>
              Cancel
            </AlertDialogCancel>
            <AlertDialogAction
              onClick={confirmDelete}
              className="bg-red-600 hover:bg-red-700"
            >
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* Edit Customer Dialog */}
      <EditCustomerDialog
        open={editDialogOpen}
        onOpenChange={setEditDialogOpen}
        customer={customerToEdit}
        onSuccess={() => {
          queryClient.invalidateQueries({ queryKey: ["customers"] });
        }}
      />

      {/* Subscribe to Offer Dialog */}
      <SubscribeToOfferDialog
        open={subscribeDialogOpen}
        onOpenChange={setSubscribeDialogOpen}
        customer={customerToSubscribe}
        onSuccess={() => {
          queryClient.invalidateQueries({ queryKey: ["customers"] });
        }}
      />
    </div>
  );
}
