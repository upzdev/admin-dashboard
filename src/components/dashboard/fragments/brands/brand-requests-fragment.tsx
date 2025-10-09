"use client";

import { useQuery } from "@tanstack/react-query";
import { DataTable } from "@/components/ui/data-table/data-table";
import { createColumns } from "@/components/dashboard/sections/brands/brand-request-data-column";
import { useRouter, useParams } from "next/navigation";
import apiClient from "@/lib/axios";
import { Skeleton } from "@/components/ui/skeleton";
import { Locale } from "@/lib/i18n/config";

interface StatusOption {
  name: string;
  code: number;
}

interface ApiResponse<T> {
  data: T;
  success: boolean;
  hasError: boolean;
  messages: string[];
}

export default function BrandRequestsPageFragment() {
  const router = useRouter();
  const params = useParams();
  const locale = params.locale as Locale;

  // Fetch statuses
  const { data: statuses } = useQuery({
    queryKey: ["waitlist-statuses"],
    queryFn: async () => {
      const response = await apiClient.get<ApiResponse<StatusOption[]>>(
        "/settings/waitList-statuses",
      );
      if (!response.data.success) throw new Error("Failed to fetch statuses");
      return response.data.data;
    },
  });

  // Fetch business types
  const { data: businessTypes } = useQuery({
    queryKey: ["business-types"],
    queryFn: async () => {
      const response = await apiClient.get<ApiResponse<string[]>>(
        "/waitList/business-types",
      );
      if (!response.data.success)
        throw new Error("Failed to fetch business types");
      return response.data.data;
    },
  });

  const handleView = (id: number) => {
    router.push(`/${locale}/dashboard/brands/requests/${id}`);
  };

  const columns = createColumns(handleView);

  const filterableColumns = [
    {
      id: "status",
      title: "Status",
      options:
        statuses?.map((status) => ({
          label: status.name,
          value: String(status.code),
        })) || [],
    },
    {
      id: "businessType",
      title: "Business Type",
      options:
        businessTypes?.map((type) => ({
          label: type.replace(/([A-Z])/g, " $1").trim(),
          value: type.toLowerCase(),
        })) || [],
    },
  ];

  // Show loading state while fetching filter options
  if (!statuses || !businessTypes) {
    return (
      <div className="space-y-4">
        <div>
          <h1 className="text-2xl font-bold">Brands</h1>
          <p className="text-muted-foreground">
            Manage brand registrations and requests
          </p>
        </div>
        <Skeleton className="h-96 w-full" />
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-2xl font-bold">Brands</h1>
        <p className="text-muted-foreground">
          Manage brand registrations and requests
        </p>
      </div>

      <DataTable
        columns={columns}
        queryKey="brands"
        apiUrl="/waitList/fetch-request-list"
        searchPlaceholder="Search brands..."
        filterableColumns={filterableColumns}
        dateRangeColumn="date"
      />
    </div>
  );
}
