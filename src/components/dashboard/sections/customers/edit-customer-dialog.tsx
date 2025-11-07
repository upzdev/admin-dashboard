"use client";

import { useEffect, useMemo, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { toast } from "sonner";
import { Customer } from "@/types/customer";
import { editCustomer, EditCustomerRequest } from "@/services/customer-service";
import { fetchCountries, Country } from "@/services/countries-service";
import apiClient from "@/lib/axios";

interface EditCustomerDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  customer: Customer | null;
  onSuccess?: () => void;
}

const MOBILE_REGEX = /^\+?[1-9]\d{1,14}$/;

export function EditCustomerDialog({
  open,
  onOpenChange,
  customer,
  onSuccess,
}: EditCustomerDialogProps) {
  const queryClient = useQueryClient();
  const [fullName, setFullName] = useState("");
  const [mobileNo, setMobileNo] = useState("");
  const [emailNo, setEmailNo] = useState("");
  const [dob, setDob] = useState("");
  // Store status code as string for the Select; convert to integer in payload
  const [statusCode, setStatusCode] = useState<string>("");
  const [gender, setGender] = useState<string>("");
  const [nationality, setNationality] = useState<string>("");

  const { data: countries, isLoading: isLoadingCountries } = useQuery<
    Country[]
  >({
    queryKey: ["countries"],
    queryFn: fetchCountries,
    enabled: open,
  });

  const customerId = useMemo(
    () => customer?.customerId ?? "",
    [customer?.customerId],
  );

  useEffect(() => {
    if (customer) {
      setFullName(customer.fullName || "");
      setMobileNo(customer.mobileNo || "");
      setEmailNo("");
      setDob("");
      // statusCode mapped after statuses load
      setStatusCode("");
      setGender(customer.gender || "");
      setNationality(customer.nationality || "");
    }
  }, [customer]);

  // Fetch account statuses from /v1 settings
  interface AccountStatusOption {
    name: string;
    code: number;
  }
  const { data: accountStatuses, isLoading: isLoadingStatuses } = useQuery<
    AccountStatusOption[]
  >({
    queryKey: ["account-statuses", open],
    queryFn: async () => {
      const res = await apiClient.get("/settings/account-statuses");
      return res.data?.data || [];
    },
    enabled: open,
  });

  // Map current status name to code when data available
  useEffect(() => {
    if (!open) return;
    if (!customer?.status) return;
    if (!accountStatuses || accountStatuses.length === 0) return;
    const match = accountStatuses.find((s) => s.name === customer.status);
    if (match) setStatusCode(String(match.code));
  }, [open, customer?.status, accountStatuses]);

  const mutation = useMutation({
    mutationFn: async (payload: EditCustomerRequest) => {
      const res = await editCustomer(payload);
      if (res.hasError || !res.success) {
        throw new Error(res.messages?.join(", ") || "Failed to edit customer");
      }
      return res.data;
    },
    onSuccess: () => {
      toast.success("Customer updated successfully");
      // Refresh customers table
      queryClient.invalidateQueries({ queryKey: ["customers"] });
      onOpenChange(false);
      onSuccess?.();
    },
    onError: (error: Error) => {
      toast.error(error.message || "Failed to update customer");
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!customerId) {
      toast.error("Missing customer ID");
      return;
    }
    // Validate mobile only if provided
    if (mobileNo && !MOBILE_REGEX.test(mobileNo)) {
      toast.error("Invalid mobile number format. E.164 required.");
      return;
    }

    const payload: EditCustomerRequest = { id: customerId };
    if (fullName) payload.fullName = fullName;
    if (mobileNo) payload.mobileNo = mobileNo;
    if (emailNo) payload.emailNo = emailNo;
    if (dob) payload.dob = dob;
    if (statusCode) payload.status = parseInt(statusCode, 10);
    if (gender) payload.gender = gender;
    if (nationality) payload.nationality = nationality;
    mutation.mutate(payload);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>Edit Customer</DialogTitle>
          <DialogDescription>
            Update core customer information. Mobile must match E.164 format.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="fullName">Full Name</Label>
              <Input
                id="fullName"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="Enter full name"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="mobileNo">Mobile Number *</Label>
              <Input
                id="mobileNo"
                value={mobileNo}
                onChange={(e) => setMobileNo(e.target.value)}
                placeholder="e.g. +971501234567"
                pattern={MOBILE_REGEX.source}
                title="Must be E.164 format (e.g. +971501234567)"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="emailNo">Email</Label>
              <Input
                id="emailNo"
                type="email"
                value={emailNo}
                onChange={(e) => setEmailNo(e.target.value)}
                placeholder="Enter email"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="dob">Date of Birth</Label>
              <Input
                id="dob"
                type="date"
                value={dob}
                onChange={(e) => setDob(e.target.value)}
              />
            </div>
            <div className="space-y-2">
              <Label>Status</Label>
              <Select value={statusCode} onValueChange={setStatusCode}>
                <SelectTrigger className="w-full">
                  <SelectValue
                    placeholder={
                      isLoadingStatuses
                        ? "Loading statuses..."
                        : "Select status"
                    }
                  />
                </SelectTrigger>
                <SelectContent>
                  {Array.isArray(accountStatuses) &&
                  accountStatuses.length > 0 ? (
                    accountStatuses.map((s) => (
                      <SelectItem key={s.code} value={String(s.code)}>
                        {s.name}
                      </SelectItem>
                    ))
                  ) : isLoadingStatuses ? (
                    <SelectItem value="__loading__" disabled>
                      Loading...
                    </SelectItem>
                  ) : (
                    <SelectItem value="__no_statuses__" disabled>
                      No statuses found
                    </SelectItem>
                  )}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>Gender</Label>
              <Select value={gender || ""} onValueChange={setGender}>
                <SelectTrigger className="w-full">
                  <SelectValue placeholder="Select gender" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Male">Male</SelectItem>
                  <SelectItem value="Female">Female</SelectItem>
                  <SelectItem value="Other">Other</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>Nationality</Label>
              <Select value={nationality || ""} onValueChange={setNationality}>
                <SelectTrigger className="w-full">
                  <SelectValue
                    placeholder={
                      isLoadingCountries
                        ? "Loading countries..."
                        : "Select nationality"
                    }
                  />
                </SelectTrigger>
                <SelectContent className="max-h-64">
                  {Array.isArray(countries) && countries.length > 0 ? (
                    countries.map((c) => (
                      <SelectItem key={c.code} value={c.name}>
                        {c.name}
                      </SelectItem>
                    ))
                  ) : isLoadingCountries ? (
                    <SelectItem value="__loading__" disabled>
                      Loading...
                    </SelectItem>
                  ) : (
                    <SelectItem value="__no_countries__" disabled>
                      No countries found
                    </SelectItem>
                  )}
                </SelectContent>
              </Select>
            </div>
          </div>

          <DialogFooter className="gap-2">
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
              disabled={mutation.isPending}
            >
              Cancel
            </Button>
            <Button type="submit" disabled={mutation.isPending}>
              {mutation.isPending ? "Saving..." : "Save Changes"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
