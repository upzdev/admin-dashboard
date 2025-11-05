"use client";

import { useEffect, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Separator } from "@/components/ui/separator";
import { Skeleton } from "@/components/ui/skeleton";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  User,
  Mail,
  Wallet,
  Calendar,
  AlertCircle,
  RefreshCcw,
  ArrowLeft,
} from "lucide-react";
import Image from "next/image";
import { useRouter, useParams } from "next/navigation";
import { format, parseISO } from "date-fns";
import { toast } from "sonner";
import { Customer } from "@/types/customer";
import {
  fetchCustomerById,
  fetchCustomerOrderMetrics,
  fetchCustomerBrandMetrics,
  fetchCustomerRewards,
  fetchCustomerRewardMetrics,
  CustomersApiResponse,
  CustomerOrderMetricsResponse,
  CustomerBrandMetricsResponse,
  CustomerBrandMetric,
  CustomerRewardsResponse,
  CustomerReward,
  CustomerRewardMetricsResponse,
  CustomerRewardMetric,
  fetchCustomerVisitedBranches,
  CustomerVisitedBranchesResponse,
  CustomerVisitedBranch,
} from "@/services/customer-service";

interface CustomerDetailProps {
  customerId: string;
}

export default function CustomerDetail({ customerId }: CustomerDetailProps) {
  const router = useRouter();
  const params = useParams();
  const locale = (params?.locale as string) || "en";
  const [customer, setCustomer] = useState<Customer | null>(null);
  const [orderMetrics, setOrderMetrics] = useState<{
    totalOrders: number;
    totalAmount: number;
  } | null>(null);
  const [brandMetrics, setBrandMetrics] = useState<
    CustomerBrandMetric[] | null
  >(null);
  const [rewards, setRewards] = useState<CustomerReward[] | null>(null);
  const [rewardMetrics, setRewardMetrics] = useState<
    CustomerRewardMetric[] | null
  >(null);
  const [visitedBranches, setVisitedBranches] = useState<
    CustomerVisitedBranch[] | null
  >(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [metricsLoading, setMetricsLoading] = useState<boolean>(true);
  const [brandMetricsLoading, setBrandMetricsLoading] = useState<boolean>(true);
  const [rewardsLoading, setRewardsLoading] = useState<boolean>(true);
  const [rewardMetricsLoading, setRewardMetricsLoading] =
    useState<boolean>(true);
  const [visitedBranchesLoading, setVisitedBranchesLoading] =
    useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  const loadData = async () => {
    setError(null);
    setLoading(true);
    setMetricsLoading(true);
    setBrandMetricsLoading(true);
    setRewardsLoading(true);
    setRewardMetricsLoading(true);
    setVisitedBranchesLoading(true);

    try {
      const customerRes: CustomersApiResponse =
        await fetchCustomerById(customerId);
      if (customerRes.hasError || !customerRes.success) {
        const msg =
          customerRes.messages?.join(", ") || "Failed to fetch customer.";
        throw new Error(msg);
      }
      const data = Array.isArray(customerRes.data) ? customerRes.data : [];
      if (data.length === 0) {
        throw new Error("No customer found for the provided ID.");
      }
      const first = data[0];
      setCustomer(first);

      const [
        orderMetricsSettled,
        brandMetricsSettled,
        rewardsSettled,
        rewardMetricsSettled,
        visitedBranchesSettled,
      ] = await Promise.allSettled([
        fetchCustomerOrderMetrics(customerId),
        fetchCustomerBrandMetrics(customerId),
        fetchCustomerRewards(customerId),
        fetchCustomerRewardMetrics(customerId),
        fetchCustomerVisitedBranches(customerId),
      ]);

      // Handle order metrics
      if (orderMetricsSettled.status === "fulfilled") {
        const metricsRes: CustomerOrderMetricsResponse =
          orderMetricsSettled.value;
        if (metricsRes.hasError || !metricsRes.success) {
          const msg =
            metricsRes.messages?.join(", ") || "Failed to fetch order metrics.";
          toast.error(msg);
          setOrderMetrics(null);
        } else {
          setOrderMetrics(metricsRes.data || null);
        }
      } else {
        const msg =
          orderMetricsSettled.reason instanceof Error
            ? orderMetricsSettled.reason.message
            : "Failed to fetch order metrics.";
        toast.error(msg);
        setOrderMetrics(null);
      }

      // Handle brand metrics
      if (brandMetricsSettled.status === "fulfilled") {
        const bmRes: CustomerBrandMetricsResponse = brandMetricsSettled.value;
        if (bmRes.hasError || !bmRes.success) {
          const msg =
            bmRes.messages?.join(", ") || "Failed to fetch brand metrics.";
          toast.error(msg);
          setBrandMetrics(null);
        } else {
          const list = Array.isArray(bmRes.data) ? bmRes.data : [];
          setBrandMetrics(list.length ? list : []);
        }
      } else {
        const msg =
          brandMetricsSettled.reason instanceof Error
            ? brandMetricsSettled.reason.message
            : "Failed to fetch brand metrics.";
        toast.error(msg);
        setBrandMetrics(null);
      }

      // Handle rewards
      if (rewardsSettled.status === "fulfilled") {
        const rwRes: CustomerRewardsResponse = rewardsSettled.value;
        if (rwRes.hasError || !rwRes.success) {
          const msg = rwRes.messages?.join(", ") || "Failed to fetch rewards.";
          toast.error(msg);
          setRewards(null);
        } else {
          const list = Array.isArray(rwRes.data) ? rwRes.data : [];
          setRewards(list.length ? list : []);
        }
      } else {
        const msg =
          rewardsSettled.reason instanceof Error
            ? rewardsSettled.reason.message
            : "Failed to fetch rewards.";
        toast.error(msg);
        setRewards(null);
      }

      // Handle reward metrics
      if (rewardMetricsSettled.status === "fulfilled") {
        const rwmRes: CustomerRewardMetricsResponse =
          rewardMetricsSettled.value;
        if (rwmRes.hasError || !rwmRes.success) {
          const msg =
            rwmRes.messages?.join(", ") || "Failed to fetch reward metrics.";
          toast.error(msg);
          setRewardMetrics(null);
        } else {
          const list = Array.isArray(rwmRes.data) ? rwmRes.data : [];
          setRewardMetrics(list.length ? list : []);
        }
      } else {
        const msg =
          rewardMetricsSettled.reason instanceof Error
            ? rewardMetricsSettled.reason.message
            : "Failed to fetch reward metrics.";
        toast.error(msg);
        setRewardMetrics(null);
      }

      // Handle visited branches
      if (visitedBranchesSettled.status === "fulfilled") {
        const vbRes: CustomerVisitedBranchesResponse =
          visitedBranchesSettled.value;
        if (vbRes.hasError || !vbRes.success) {
          const msg =
            vbRes.messages?.join(", ") || "Failed to fetch visited branches.";
          toast.error(msg);
          setVisitedBranches(null);
        } else {
          const list = Array.isArray(vbRes.data) ? vbRes.data : [];
          setVisitedBranches(list.length ? list : []);
        }
      } else {
        const msg =
          visitedBranchesSettled.reason instanceof Error
            ? visitedBranchesSettled.reason.message
            : "Failed to fetch visited branches.";
        toast.error(msg);
        setVisitedBranches(null);
      }
    } catch (err) {
      const message =
        err instanceof Error
          ? err.message
          : "Unexpected error while loading customer details.";
      setError(message);
      toast.error(message);
      setCustomer(null);
      setOrderMetrics(null);
    } finally {
      setLoading(false);
      setMetricsLoading(false);
      setBrandMetricsLoading(false);
      setRewardsLoading(false);
      setRewardMetricsLoading(false);
      setVisitedBranchesLoading(false);
    }
  };

  useEffect(() => {
    loadData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [customerId]);

  const initials = (() => {
    const name = customer?.fullName?.trim() ?? "";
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

  const formatDate = (dateString: string | null | undefined) => {
    if (!dateString) return "N/A";
    try {
      return format(parseISO(dateString), "MMM dd, yyyy 'at' HH:mm");
    } catch {
      return "Invalid date";
    }
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: "USD",
    }).format(amount);
  };

  const sanitizeUrl = (url?: string) => {
    if (!url) return "";
    return url.replace(/[`'\"]/g, "").trim();
  };

  const getStatusBadgeVariant = (status?: string) => {
    const s = (status || "").toLowerCase();
    if (s === "active") return "default" as const;
    if (s === "suspended") return "destructive" as const;
    if (s === "inactive") return "secondary" as const;
    return "outline" as const;
  };

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="flex items-center gap-3">
          <Skeleton className="h-12 w-12 rounded-full" />
          <div className="space-y-2">
            <Skeleton className="h-4 w-40" />
            <Skeleton className="h-3 w-64" />
          </div>
        </div>
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
          <Skeleton className="h-48" />
          <Skeleton className="h-48" />
          <Skeleton className="h-40 md:col-span-2" />
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="text-destructive flex items-center gap-2">
            <AlertCircle className="h-5 w-5" />
            Unable to load customer details
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <p className="text-muted-foreground text-sm">{error}</p>
          <div className="flex items-center gap-2">
            <Button
              variant="ghost"
              size="sm"
              className="flex items-center gap-2"
              onClick={() => router.push(`/${locale}/dashboard/customers`)}
            >
              <ArrowLeft className="h-4 w-4" />
              Back to Customers
            </Button>
            <Button
              variant="outline"
              className="flex items-center gap-2"
              onClick={loadData}
            >
              <RefreshCcw className="h-4 w-4" />
              Retry
            </Button>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-2">
        <Button
          variant="ghost"
          size="sm"
          className="flex items-center gap-2"
          onClick={() => router.push(`/${locale}/dashboard/customers`)}
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Customers
        </Button>
      </div>
      <div className="flex items-center gap-3">
        <Avatar className="h-12 w-12">
          <AvatarFallback>{initials}</AvatarFallback>
        </Avatar>
        <div>
          <div className="text-xl font-semibold">
            {customer?.fullName || "N/A"}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
        {/* Personal Information */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <User className="h-5 w-5" />
              Personal Information
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="text-muted-foreground text-sm font-medium">
                  Full Name
                </label>
                <p className="text-sm">{customer?.fullName || "N/A"}</p>
              </div>
              <div>
                <label className="text-muted-foreground text-sm font-medium">
                  Gender
                </label>
                <p className="text-sm">{customer?.gender || "N/A"}</p>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="text-muted-foreground text-sm font-medium">
                  Nationality
                </label>
                <p className="text-sm">{customer?.nationality || "N/A"}</p>
              </div>
              <div>
                <label className="text-muted-foreground text-sm font-medium">
                  Occupation
                </label>
                <p className="text-sm">{customer?.occupation || "N/A"}</p>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <span className="text-sm font-medium">Status:</span>
              <Badge
                variant={(() => {
                  const status = (customer?.status || "").toLowerCase();
                  if (status === "active") return "default";
                  if (status === "suspended") return "destructive";
                  return "secondary";
                })()}
              >
                {customer?.status || "N/A"}
              </Badge>
            </div>
          </CardContent>
        </Card>

        {/* Contact & Registration */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Mail className="h-5 w-5" />
              Contact & Registration
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <label className="text-muted-foreground text-sm font-medium">
                Joined Date
              </label>
              <p className="mt-1 text-sm">
                {formatDate(customer?.registeredAt ?? null)}
              </p>
            </div>
            <Separator />
            <div>
              <label className="text-muted-foreground text-sm font-medium">
                Last Login
              </label>
              <p className="mt-1 text-sm">
                {formatDate(customer?.lastLoginDate ?? null)}
              </p>
            </div>
          </CardContent>
        </Card>

        {/* Wallet Information */}
        <Card className="md:col-span-2">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Wallet className="h-5 w-5" />
              Wallet Information
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 gap-6">
              <div>
                <p className="text-muted-foreground text-sm">Points Balance</p>
                <span className="text-2xl font-bold text-blue-600">
                  {(customer?.pointsBalance ?? 0).toLocaleString()}
                </span>
                <span className="text-muted-foreground ml-1 text-sm">
                  points
                </span>
              </div>
              <div>
                <p className="text-muted-foreground text-sm">Wallet Balance</p>
                <span className="text-2xl font-bold text-green-600">
                  {formatCurrency(customer?.walletBalance ?? 0)}
                </span>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Order Metrics */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Calendar className="h-5 w-5" />
            Order Metrics
          </CardTitle>
        </CardHeader>
        <CardContent>
          {metricsLoading ? (
            <div className="grid grid-cols-2 gap-4">
              <Skeleton className="h-16" />
              <Skeleton className="h-16" />
            </div>
          ) : orderMetrics ? (
            <div className="grid grid-cols-2 gap-4">
              <div className="bg-muted/50 rounded-lg p-4 text-center">
                <p className="text-primary text-2xl font-bold">
                  {orderMetrics.totalOrders ?? 0}
                </p>
                <p className="text-muted-foreground text-sm">Total Orders</p>
              </div>
              <div className="bg-muted/50 rounded-lg p-4 text-center">
                <p className="text-primary text-2xl font-bold">
                  {formatCurrency(orderMetrics.totalAmount ?? 0)}
                </p>
                <p className="text-muted-foreground text-sm">Total Amount</p>
              </div>
            </div>
          ) : (
            <p className="text-muted-foreground">No order metrics available</p>
          )}
        </CardContent>
      </Card>

      {/* Brand Metrics */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Calendar className="h-5 w-5" />
            Brand Metrics
          </CardTitle>
        </CardHeader>
        <CardContent>
          {brandMetricsLoading ? (
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
              <Skeleton className="h-28" />
              <Skeleton className="h-28" />
              <Skeleton className="h-28" />
            </div>
          ) : brandMetrics && brandMetrics.length > 0 ? (
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {brandMetrics.map((bm, idx) => (
                <div
                  key={`${bm.brandName}-${idx}`}
                  className="bg-muted/50 rounded-lg p-4"
                >
                  <div className="mb-3 flex items-center gap-3">
                    <div className="bg-background/50 relative h-10 w-10 overflow-hidden rounded-md border">
                      {bm.brandLogo ? (
                        <Image
                          src={sanitizeUrl(bm.brandLogo)}
                          alt={`${bm.brandName} logo`}
                          fill
                          className="object-cover"
                        />
                      ) : (
                        <div className="text-muted-foreground flex h-full w-full items-center justify-center text-xs">
                          No Logo
                        </div>
                      )}
                    </div>
                    <div className="font-medium">
                      {bm.brandName || "Unknown Brand"}
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <div className="text-center">
                      <p className="text-primary text-xl font-semibold">
                        {bm.numberOfOrders ?? 0}
                      </p>
                      <p className="text-muted-foreground text-xs">Orders</p>
                    </div>
                    <div className="text-center">
                      <p className="text-primary text-xl font-semibold">
                        {formatCurrency((bm.totalSpending ?? 0) as number)}
                      </p>
                      <p className="text-muted-foreground text-xs">
                        Total Spending
                      </p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-muted-foreground">No brand metrics found</p>
          )}
        </CardContent>
      </Card>

      {/* Visited Branches */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Calendar className="h-5 w-5" />
            Visited Branches
          </CardTitle>
        </CardHeader>
        <CardContent>
          {visitedBranchesLoading ? (
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
              <Skeleton className="h-28" />
              <Skeleton className="h-28" />
              <Skeleton className="h-28" />
            </div>
          ) : visitedBranches && visitedBranches.length > 0 ? (
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {visitedBranches.map((vb, idx) => (
                <div
                  key={`${vb.brandBranchId}-${idx}`}
                  className="bg-muted/50 rounded-lg p-4"
                >
                  <div className="mb-3 flex items-center gap-3">
                    <div className="bg-background/50 relative h-10 w-10 overflow-hidden rounded-md border">
                      {vb.brandLogo ? (
                        <Image
                          src={sanitizeUrl(vb.brandLogo)}
                          alt={`${vb.brandName} logo`}
                          fill
                          className="object-cover"
                        />
                      ) : (
                        <div className="text-muted-foreground flex h-full w-full items-center justify-center text-xs">
                          No Logo
                        </div>
                      )}
                    </div>
                    <div className="font-medium">
                      {vb.brandName || "Unknown Brand"}
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <p className="text-sm font-medium">Branch</p>
                      <p className="text-muted-foreground text-sm">
                        {vb.branchName || "N/A"}
                      </p>
                    </div>
                    <div className="text-center">
                      <p className="text-primary text-xl font-semibold">
                        {vb.totalVisits ?? 0}
                      </p>
                      <p className="text-muted-foreground text-xs">
                        Total Visits
                      </p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-muted-foreground">No visited branches found</p>
          )}
        </CardContent>
      </Card>

      {/* Rewards */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Calendar className="h-5 w-5" />
            Rewards
          </CardTitle>
        </CardHeader>
        <CardContent>
          {rewardsLoading ? (
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
              <Skeleton className="h-28" />
              <Skeleton className="h-28" />
              <Skeleton className="h-28" />
            </div>
          ) : rewards && rewards.length > 0 ? (
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {rewards.map((rw, idx) => (
                <div
                  key={`${rw.id}-${idx}`}
                  className="bg-muted/50 rounded-lg p-4"
                >
                  <div className="mb-3 flex items-center gap-3">
                    <div className="bg-background/50 relative h-10 w-10 overflow-hidden rounded-md border">
                      {rw.brandLogo ? (
                        <Image
                          src={sanitizeUrl(rw.brandLogo)}
                          alt={`${rw.brandName} logo`}
                          fill
                          className="object-cover"
                        />
                      ) : (
                        <div className="text-muted-foreground flex h-full w-full items-center justify-center text-xs">
                          No Logo
                        </div>
                      )}
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="font-medium">
                        {rw.brandName || "Unknown Brand"}
                      </span>
                      <Badge variant={getStatusBadgeVariant(rw.status)}>
                        {rw.status}
                      </Badge>
                    </div>
                  </div>
                  <p className="text-muted-foreground mb-2 text-sm">
                    {rw.rewardTitle}
                  </p>
                  <div className="text-muted-foreground flex items-center justify-between text-xs">
                    <span>Created: {rw.createdAt || "N/A"}</span>
                    <span>Expires: {rw.expiresAt || "N/A"}</span>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-muted-foreground">No rewards found</p>
          )}
        </CardContent>
      </Card>

      {/* Reward Metrics */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Calendar className="h-5 w-5" />
            Reward Metrics
          </CardTitle>
        </CardHeader>
        <CardContent>
          {rewardMetricsLoading ? (
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
              <Skeleton className="h-28" />
              <Skeleton className="h-28" />
              <Skeleton className="h-28" />
            </div>
          ) : rewardMetrics && rewardMetrics.length > 0 ? (
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {rewardMetrics.map((rm, idx) => (
                <div
                  key={`${rm.brandName}-${idx}`}
                  className="bg-muted/50 rounded-lg p-4"
                >
                  <div className="mb-3 flex items-center gap-3">
                    <div className="bg-background/50 relative h-10 w-10 overflow-hidden rounded-md border">
                      {rm.brandLogo ? (
                        <Image
                          src={sanitizeUrl(rm.brandLogo)}
                          alt={`${rm.brandName} logo`}
                          fill
                          className="object-cover"
                        />
                      ) : (
                        <div className="text-muted-foreground flex h-full w-full items-center justify-center text-xs">
                          No Logo
                        </div>
                      )}
                    </div>
                    <div className="font-medium">
                      {rm.brandName || "Unknown Brand"}
                    </div>
                  </div>
                  <div className="grid grid-cols-3 items-center gap-3">
                    <div className="text-center">
                      <p className="text-primary text-xl font-semibold">
                        {rm.currentProgress || "0/0"}
                      </p>
                      <p className="text-muted-foreground text-xs">Progress</p>
                    </div>
                    <div className="text-center">
                      <p className="text-sm font-medium capitalize">
                        {rm.rewardType || "reward"}
                      </p>
                      <p className="text-muted-foreground text-xs">Type</p>
                    </div>
                    <div className="text-center">
                      <p className="text-primary text-xl font-semibold">
                        {rm.rewardValue ? `${rm.rewardValue}%` : "-"}
                      </p>
                      <p className="text-muted-foreground text-xs">Value</p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-muted-foreground">No reward metrics found</p>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
