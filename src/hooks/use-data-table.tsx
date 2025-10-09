/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import { useQuery, keepPreviousData } from "@tanstack/react-query";
import { useState, useCallback, useMemo } from "react";
import type {
  ColumnDef,
  SortingState,
  ColumnFiltersState,
  VisibilityState,
  PaginationState,
} from "@tanstack/react-table";
import apiClient from "@/lib/axios";

interface UseDataTableProps<TData> {
  queryKey: string;
  apiUrl: string;
  columns: ColumnDef<TData, any>[];
  initialPageSize?: number;
}

interface ApiResponse<T> {
  data: T[];
  timestamp: string;
  success: boolean;
  hasError: boolean;
  messages: string[];
  code: number;
  isLastPage: boolean;
  isFirstPage: boolean;
  totalElements: number;
  totalPages: number;
  pageNumber: number;
  pageSize: number;
  paginated: boolean;
}

export function useDataTable<TData>({
  queryKey,
  apiUrl,
  columns,
  initialPageSize = 10,
}: UseDataTableProps<TData>) {
  const [sorting, setSorting] = useState<SortingState>([]);
  const [columnFilters, setColumnFilters] = useState<ColumnFiltersState>([]);
  const [columnVisibility, setColumnVisibility] = useState<VisibilityState>({});
  const [rowSelection, setRowSelection] = useState({});
  const [globalFilter, setGlobalFilter] = useState("");
  const [pagination, setPagination] = useState<PaginationState>({
    pageIndex: 0,
    pageSize: initialPageSize,
  });

  // Build query params
  const queryParams = useMemo(() => {
    const params = new URLSearchParams();

    // Pagination - API is 1-indexed, React Table is 0-indexed
    // So we add 1 to the pageIndex when sending to API
    params.append("page", String(pagination.pageIndex + 1));
    params.append("pageSize", String(pagination.pageSize));

    // Add debug logging
    console.log("Query params:", {
      reactTablePage: pagination.pageIndex,
      apiPage: pagination.pageIndex + 1,
      size: pagination.pageSize,
      fullUrl: `${apiUrl}?${params.toString()}`,
    });

    // Sorting
    if (sorting.length > 0) {
      params.append(
        "sort",
        `${sorting[0].id},${sorting[0].desc ? "desc" : "asc"}`,
      );
    }

    // Global search
    if (globalFilter) {
      params.append("search", globalFilter);
    }

    // Column filters
    columnFilters.forEach((filter) => {
      if (
        filter.value !== undefined &&
        filter.value !== null &&
        filter.value !== ""
      ) {
        if (Array.isArray(filter.value)) {
          filter.value.forEach((val) => params.append(filter.id, String(val)));
        } else {
          params.append(filter.id, String(filter.value));
        }
      }
    });

    return params.toString();
  }, [pagination, sorting, globalFilter, columnFilters, apiUrl]);

  // Fetch data
  const { data, isLoading, error, refetch, isFetching } = useQuery({
    queryKey: [queryKey, queryParams],
    queryFn: async () => {
      const response = await apiClient.get<ApiResponse<TData>>(
        `${apiUrl}?${queryParams}`,
      );

      console.log("API Response:", {
        pageNumber: response.data.pageNumber,
        totalPages: response.data.totalPages,
        dataLength: response.data.data.length,
        isFirstPage: response.data.isFirstPage,
        isLastPage: response.data.isLastPage,
      });

      if (!response.data.success) {
        throw new Error(
          response.data.messages.join(", ") || "Failed to fetch data",
        );
      }

      return response.data;
    },
    // placeholderData: keepPreviousData,
  });

  // Reset pagination when filters change
  const setColumnFiltersWithReset = useCallback(
    (
      filters:
        | ColumnFiltersState
        | ((old: ColumnFiltersState) => ColumnFiltersState),
    ) => {
      setColumnFilters(filters);
      setPagination((prev) => ({ ...prev, pageIndex: 0 }));
    },
    [],
  );

  const setGlobalFilterWithReset = useCallback((filter: string) => {
    setGlobalFilter(filter);
    setPagination((prev) => ({ ...prev, pageIndex: 0 }));
  }, []);

  // Reset functions
  const resetFilters = useCallback(() => {
    setColumnFilters([]);
    setGlobalFilter("");
  }, []);

  const resetPagination = useCallback(() => {
    setPagination({ pageIndex: 0, pageSize: initialPageSize });
  }, [initialPageSize]);

  const resetSorting = useCallback(() => {
    setSorting([]);
  }, []);

  const resetSelection = useCallback(() => {
    setRowSelection({});
  }, []);

  const resetAll = useCallback(() => {
    resetFilters();
    resetPagination();
    resetSorting();
    resetSelection();
  }, [resetFilters, resetPagination, resetSorting, resetSelection]);

  return {
    // Data
    data: data?.data || [],
    pageCount: data?.totalPages || 0,
    totalItems: data?.totalElements || 0,
    isFirstPage: data?.isFirstPage ?? true,
    isLastPage: data?.isLastPage ?? true,

    // Loading states
    isLoading,
    isFetching,
    error: error?.message,

    // Table states
    sorting,
    setSorting,
    columnFilters,
    setColumnFilters: setColumnFiltersWithReset,
    columnVisibility,
    setColumnVisibility,
    rowSelection,
    setRowSelection,
    globalFilter,
    setGlobalFilter: setGlobalFilterWithReset,
    pagination,
    setPagination,

    // Actions
    refetch,
    resetFilters,
    resetPagination,
    resetSorting,
    resetSelection,
    resetAll,
  };
}
