"use client";

import { useQuery } from "@tanstack/react-query";
import apiClient from "@/lib/axios";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Calendar,
  CreditCard,
  Wallet,
  Clock,
  CheckCircle2,
  AlertCircle,
  RefreshCw,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { handleApiError } from "@/lib/error-handler";
import { toast } from "sonner";

interface SubscriptionStatusData {
  cumulativeSubAmount: number;
  lastPaymentDate: string;
  amountPaid: string;
  nexPaymentDate: string;
  expiryDate: string;
  daysLeftOffSubscription: string;
  lastPaymentMethod: string;
  status: string;
}

export function SubscriptionStatus({ brandId }: { brandId: string }) {
  const { data, isLoading, isError, error, refetch } = useQuery({
    queryKey: ["subscription-status", brandId],
    queryFn: async () => {
      try {
        if (!brandId) throw new Error("Brand ID is required");
        const res = await apiClient.get(`/subscriptions/status/${brandId}`);
        if (res.data?.hasError) {
          throw new Error(res.data.messages?.[0] || "Failed to fetch status");
        }
        return res.data.data as SubscriptionStatusData;
      } catch (err) {
        // Log securely if needed, but avoid logging PII
        throw err;
      }
    },
    enabled: !!brandId,
    retry: 2,
    staleTime: 30000, // 30 seconds
  });

  if (isLoading) {
    return (
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {[...Array(4)].map((_, i) => (
          <Card key={i}>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <Skeleton className="h-4 w-20" />
              <Skeleton className="h-4 w-4" />
            </CardHeader>
            <CardContent>
              <Skeleton className="mb-2 h-8 w-24" />
              <Skeleton className="h-3 w-32" />
            </CardContent>
          </Card>
        ))}
      </div>
    );
  }

  if (isError) {
    const errorMsg = error
      ? handleApiError(error).message
      : "Failed to load subscription status";

    return (
      <Alert variant="destructive">
        <AlertCircle className="h-4 w-4" />
        <AlertTitle>Error</AlertTitle>
        <AlertDescription className="flex items-center justify-between">
          <span>{errorMsg}</span>
          <Button
            variant="outline"
            size="sm"
            onClick={() => refetch()}
            className="bg-background text-foreground hover:bg-accent ml-2 h-7"
          >
            <RefreshCw className="mr-2 h-3 w-3" /> Retry
          </Button>
        </AlertDescription>
      </Alert>
    );
  }

  if (!data || Object.keys(data).length === 0) {
    return (
      <Alert
        variant="destructive"
        className="border-red-500 bg-red-50 text-red-900 dark:bg-red-950 dark:text-red-100"
      >
        <AlertCircle className="h-4 w-4" />
        <AlertTitle>Inactive Subscription</AlertTitle>
        <AlertDescription>
          This brand does not have an active subscription. Some features may be
          limited.
        </AlertDescription>
      </Alert>
    );
  }

  const isActive = data.status === "Active";

  return (
    <div className="space-y-4">
      {!isActive && (
        <Alert
          variant="destructive"
          className="border-red-500 bg-red-50 text-red-900 dark:bg-red-950 dark:text-red-100"
        >
          <AlertCircle className="h-4 w-4" />
          <AlertTitle>Inactive Subscription</AlertTitle>
          <AlertDescription>
            This brand does not have an active subscription. Some features may
            be limited.
          </AlertDescription>
        </Alert>
      )}

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {/* Status Card */}
        <Card
          className={cn(
            "border-l-4",
            isActive ? "border-l-green-500" : "border-l-red-500",
          )}
        >
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">
              Subscription Status
            </CardTitle>
            {isActive ? (
              <CheckCircle2 className="h-4 w-4 text-green-500" />
            ) : (
              <AlertCircle className="h-4 w-4 text-red-500" />
            )}
          </CardHeader>
          <CardContent>
            <div className="flex items-center gap-2">
              <div
                className={cn(
                  "text-2xl font-bold",
                  isActive ? "text-green-600" : "text-red-600",
                )}
              >
                {data.status}
              </div>
            </div>
            <p className="text-muted-foreground mt-1 flex items-center gap-1 text-xs">
              <Clock className="h-3 w-3" />
              {data.daysLeftOffSubscription} remaining
            </p>
          </CardContent>
        </Card>

        {/* Next Payment Card */}
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Next Payment</CardTitle>
            <Calendar className="text-muted-foreground h-4 w-4" />
          </CardHeader>
          <CardContent>
            <div
              className="truncate text-2xl font-bold"
              title={data.nexPaymentDate}
            >
              {data.nexPaymentDate?.split(" ")[0] || "N/A"}
            </div>
            <p className="text-muted-foreground mt-1 text-xs">
              Expires: {data.expiryDate?.split(" ")[0] || "N/A"}
            </p>
          </CardContent>
        </Card>

        {/* Last Payment Card */}
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Last Payment</CardTitle>
            <CreditCard className="text-muted-foreground h-4 w-4" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{data.amountPaid}</div>
            <p
              className="text-muted-foreground mt-1 truncate text-xs"
              title={`via ${data.lastPaymentMethod}`}
            >
              via {data.lastPaymentMethod}
            </p>
          </CardContent>
        </Card>

        {/* Lifetime Value Card */}
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">
              Lifetime Value
            </CardTitle>
            <Wallet className="text-muted-foreground h-4 w-4" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {(data.cumulativeSubAmount ?? 0).toFixed(2)} KWD
            </div>
            <p className="text-muted-foreground mt-1 text-xs">
              Total amount paid
            </p>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
