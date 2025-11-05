"use client";

import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Loader2, AlertCircle } from "lucide-react";
import { toast } from "sonner";
import apiClient from "@/lib/axios";

interface BranchStatus {
  name: string;
  code: number;
}

interface BranchStatusesResponse {
  data: BranchStatus[];
  timestamp: string;
  success: boolean;
  hasError: boolean;
  messages: string[];
  code: number;
  paginated: boolean;
}

interface ChangeBranchStatusDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  branchId: number | null;
  currentStatus?: string;
  currentOperationalStatus?: string;
  onSuccess?: () => void;
}

const formSchema = z
  .object({
    status: z.string().optional(),
    operationalStatus: z.string().optional(),
  })
  .refine(
    (data) =>
      (data.status && data.status !== "no-change") ||
      (data.operationalStatus && data.operationalStatus !== "no-change"),
    {
      message: "At least one status must be selected",
      path: ["status"],
    },
  );

type FormData = z.infer<typeof formSchema>;

export function ChangeBranchStatusDialog({
  open,
  onOpenChange,
  branchId,
  currentStatus,
  currentOperationalStatus,
  onSuccess,
}: ChangeBranchStatusDialogProps) {
  const queryClient = useQueryClient();
  const [error, setError] = useState<string | null>(null);

  const form = useForm<FormData>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      status: "",
      operationalStatus: "",
    },
  });

  // Fetch branch statuses
  const { data: statusesData, isLoading: statusesLoading } =
    useQuery<BranchStatusesResponse>({
      queryKey: ["branch-statuses"],
      queryFn: async () => {
        const response = await apiClient.get("/settings/branch-statuses");

        if (response.data?.hasError === true) {
          throw new Error(
            response.data.messages?.[0] || "Failed to fetch branch statuses",
          );
        }

        return response.data;
      },
    });

  // Update branch status mutation
  const updateStatusMutation = useMutation({
    mutationFn: async (data: FormData) => {
      if (!branchId) throw new Error("Branch ID is required");

      const payload: { status?: number; operationalStatus?: number } = {};

      if (data.status && data.status !== "no-change") {
        payload.status = parseInt(data.status);
      }

      if (data.operationalStatus && data.operationalStatus !== "no-change") {
        payload.operationalStatus = parseInt(data.operationalStatus);
      }

      const response = await apiClient.put(
        `/branch/change-brand-statuses/${branchId}`,
        payload,
      );

      if (response.data?.hasError === true) {
        throw new Error(
          response.data.messages?.[0] || "Failed to update branch status",
        );
      }

      return response.data;
    },
    onSuccess: () => {
      toast.success("Branch status updated successfully");

      // Invalidate relevant queries
      queryClient.invalidateQueries({ queryKey: ["branches"] });
      queryClient.invalidateQueries({ queryKey: ["branch-detail", branchId] });

      onSuccess?.();
      onOpenChange(false);
      form.reset();
      setError(null);
    },
    onError: (error: Error) => {
      setError(error.message);
      toast.error("Failed to update branch status");
    },
  });

  const onSubmit = (data: FormData) => {
    setError(null);
    updateStatusMutation.mutate(data);
  };

  const handleClose = () => {
    if (!updateStatusMutation.isPending) {
      onOpenChange(false);
      form.reset();
      setError(null);
    }
  };

  const statuses = statusesData?.data || [];

  // Get status name by code
  const getStatusName = (code: string | undefined) => {
    if (!code) return undefined;
    const status = statuses.find(
      (s) => s.name.toLowerCase() === code.toLowerCase(),
    );
    return status?.code.toString();
  };

  return (
    <Dialog open={open} onOpenChange={handleClose}>
      <DialogContent className="mx-4 w-[95vw] max-w-md sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Change Branch Status</DialogTitle>
          <DialogDescription>
            Update the status or operational status for this branch. You can
            change one or both statuses.
          </DialogDescription>
        </DialogHeader>

        {error && (
          <Alert variant="destructive">
            <AlertCircle className="h-4 w-4" />
            <AlertDescription>{error}</AlertDescription>
          </Alert>
        )}

        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            <div className="grid gap-4">
              {/* Current Status Display */}
              {(currentStatus || currentOperationalStatus) && (
                <div className="bg-muted/50 rounded-lg border p-3">
                  <h4 className="mb-2 text-sm font-medium">Current Status</h4>
                  <div className="text-muted-foreground space-y-1 text-sm">
                    {currentStatus && (
                      <div>
                        Status:{" "}
                        <span className="font-medium">{currentStatus}</span>
                      </div>
                    )}
                    {currentOperationalStatus && (
                      <div>
                        Operational Status:{" "}
                        <span className="font-medium">
                          {currentOperationalStatus}
                        </span>
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* Status Field */}
              <FormField
                control={form.control}
                name="status"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Status</FormLabel>
                    <Select
                      onValueChange={field.onChange}
                      value={field.value}
                      disabled={
                        statusesLoading || updateStatusMutation.isPending
                      }
                    >
                      <FormControl>
                        <SelectTrigger className="w-full">
                          <SelectValue placeholder="Select new status (optional)" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        <SelectItem value="no-change">No change</SelectItem>
                        {statuses.map((status) => (
                          <SelectItem
                            key={status.code}
                            value={status.code.toString()}
                          >
                            {status.name}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />

              {/* Operational Status Field */}
              <FormField
                control={form.control}
                name="operationalStatus"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Operational Status</FormLabel>
                    <Select
                      onValueChange={field.onChange}
                      value={field.value}
                      disabled={
                        statusesLoading || updateStatusMutation.isPending
                      }
                    >
                      <FormControl>
                        <SelectTrigger className="w-full">
                          <SelectValue placeholder="Select new operational status (optional)" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        <SelectItem value="no-change">No change</SelectItem>
                        {statuses.map((status) => (
                          <SelectItem
                            key={status.code}
                            value={status.code.toString()}
                          >
                            {status.name}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            <DialogFooter className="flex-col gap-2 sm:flex-row sm:gap-0">
              <Button
                type="button"
                variant="outline"
                onClick={handleClose}
                disabled={updateStatusMutation.isPending}
                className="w-full sm:w-auto"
              >
                Cancel
              </Button>
              <Button
                type="submit"
                disabled={statusesLoading || updateStatusMutation.isPending}
                className="w-full sm:w-auto"
              >
                {updateStatusMutation.isPending && (
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                )}
                Update Status
              </Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
