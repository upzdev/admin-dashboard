/* eslint-disable @typescript-eslint/no-explicit-any */
'use client';

import { useQuery, keepPreviousData } from '@tanstack/react-query';
import { useState, useCallback, useMemo } from 'react';
import type {
  ColumnDef,
  SortingState,
  ColumnFiltersState,
  VisibilityState,
  PaginationState,
} from '@tanstack/react-table';
import apiClient from '@/lib/axios';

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
  const [globalFilter, setGlobalFilter] = useState('');
  const [pagination, setPagination] = useState<PaginationState>({
    pageIndex: 0,
    pageSize: initialPageSize,
  });

  // Build query params
  const queryParams = useMemo(() => {
    const params = new URLSearchParams();
    
    // Pagination - your API uses 0-based page numbering
    params.append('page', String(pagination.pageIndex));
    params.append('size', String(pagination.pageSize));
    
    // Sorting
    if (sorting.length > 0) {
      params.append('sort', `${sorting[0].id},${sorting[0].desc ? 'desc' : 'asc'}`);
    }
    
    // Global search
    if (globalFilter) {
      params.append('search', globalFilter);
    }
    
    // Column filters
    columnFilters.forEach(filter => {
      if (filter.value) {
        // Handle array values for faceted filters
        if (Array.isArray(filter.value)) {
          filter.value.forEach(val => params.append(filter.id, String(val)));
        } else {
          params.append(filter.id, String(filter.value));
        }
      }
    });
    
    return params.toString();
  }, [pagination, sorting, globalFilter, columnFilters]);

  // Fetch data
  const { data, isLoading, error, refetch } = useQuery({
    queryKey: [queryKey, queryParams],
    queryFn: async () => {
      const response = await apiClient.get<ApiResponse<TData>>(
        `${apiUrl}?${queryParams}`
      );
      
      // Check for API errors
      if (!response.data.success) {
        throw new Error(response.data.messages.join(', ') || 'Failed to fetch data');
      }
      
      return {
        items: response.data.data,
        total: response.data.totalElements,
        page: response.data.pageNumber,
        pageSize: response.data.pageSize,
        totalPages: response.data.totalPages,
        isLastPage: response.data.isLastPage,
        isFirstPage: response.data.isFirstPage,
      };
    },
    placeholderData: keepPreviousData,
  });

  // Reset functions
  const resetFilters = useCallback(() => {
    setColumnFilters([]);
    setGlobalFilter('');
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
    data: data?.items || [],
    pageCount: data?.totalPages || 0,
    totalItems: data?.total || 0,
    isFirstPage: data?.isFirstPage || true,
    isLastPage: data?.isLastPage || true,
    
    // Loading states
    isLoading,
    error: error?.message,
    
    // Table states
    sorting,
    setSorting,
    columnFilters,
    setColumnFilters,
    columnVisibility,
    setColumnVisibility,
    rowSelection,
    setRowSelection,
    globalFilter,
    setGlobalFilter,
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