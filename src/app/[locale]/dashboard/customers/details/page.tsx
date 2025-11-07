"use client";

import { useState, useEffect } from "react";
import { useSearchParams } from "next/navigation";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { Skeleton } from "@/components/ui/skeleton";
import {
  ArrowLeft,
  User,
  Gift,
  ShoppingCart,
  Calendar,
  MapPin,
  Phone,
  Briefcase,
} from "lucide-react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import {
  fetchCustomerByName,
  fetchCustomerById,
  fetchCustomerRewards,
  fetchCustomerOrderMetrics,
  CustomerReward,
  CustomerOrderMetrics,
} from "@/services/customer-service";
import { Customer } from "@/types/customer";

export default function CustomerDetailsPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [searchQuery, setSearchQuery] = useState(
    searchParams.get("customerId") || "",
  );
  const [customer, setCustomer] = useState<Customer | null>(null);
  const [rewards, setRewards] = useState<CustomerReward[]>([]);
  const [orderMetrics, setOrderMetrics] = useState<CustomerOrderMetrics | null>(
    null,
  );
  const [loading, setLoading] = useState(false);
  const [rewardsLoading, setRewardsLoading] = useState(false);
  const [metricsLoading, setMetricsLoading] = useState(false);

  const handleSearch = async () => {
    if (!searchQuery.trim()) {
      toast.error("Please enter a customer ID");
      return;
    }

    setLoading(true);
    try {
      // Prefer lookup by ID
      const response = await fetchCustomerById(searchQuery);
      if (response.success && response.data.length > 0) {
        // Try to find exact match by customerId; fallback to first entry
        const foundCustomer =
          response.data.find((c) => c.customerId === searchQuery) ||
          response.data[0];
        setCustomer(foundCustomer);

        // Fetch additional data for the customer
        await Promise.all([fetchCustomerData(foundCustomer.customerId)]);
      } else {
        toast.error("No customer found with that ID");
        setCustomer(null);
        setRewards([]);
        setOrderMetrics(null);
      }
    } catch (error) {
      console.error("Error fetching customer:", error);
      toast.error("Failed to fetch customer details");
    } finally {
      setLoading(false);
    }
  };

  const fetchCustomerData = async (customerId: string) => {
    // Fetch rewards
    setRewardsLoading(true);
    try {
      const rewardsResponse = await fetchCustomerRewards(customerId);
      if (rewardsResponse.success) {
        setRewards(rewardsResponse.data);
      }
    } catch (error) {
      console.error("Error fetching rewards:", error);
      toast.error("Failed to fetch customer rewards");
    } finally {
      setRewardsLoading(false);
    }

    // Fetch order metrics
    setMetricsLoading(true);
    try {
      const metricsResponse = await fetchCustomerOrderMetrics(customerId);
      if (metricsResponse.success) {
        setOrderMetrics(metricsResponse.data);
      }
    } catch (error) {
      console.error("Error fetching order metrics:", error);
      toast.error("Failed to fetch order metrics");
    } finally {
      setMetricsLoading(false);
    }
  };

  // Auto-search if customerId param is provided
  useEffect(() => {
    if (searchParams.get("customerId")) {
      handleSearch();
    }
  }, []);

  const getStatusBadgeVariant = (status: string) => {
    switch (status.toLowerCase()) {
      case "active":
        return "default";
      case "inactive":
        return "secondary";
      case "suspended":
        return "destructive";
      default:
        return "outline";
    }
  };

  return (
    <div className="container mx-auto space-y-6 p-6">
      {/* Header */}
      <div className="flex items-center gap-4">
        <Button
          variant="ghost"
          size="sm"
          onClick={() => router.back()}
          className="flex items-center gap-2"
        >
          <ArrowLeft className="h-4 w-4" />
          Back
        </Button>
        <h1 className="text-2xl font-bold">Customer Details</h1>
      </div>

      {/* Search UI removed per request; page now relies on routing with customerId */}

      {/* Customer Information */}
      {customer && (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
          {/* Customer Profile */}
          <Card className="lg:col-span-1">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <User className="h-5 w-5" />
                Customer Profile
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center space-x-4">
                <Avatar className="h-16 w-16">
                  <AvatarFallback className="text-lg">
                    {customer.fullName
                      .split(" ")
                      .map((n) => n[0])
                      .join("")
                      .toUpperCase()}
                  </AvatarFallback>
                </Avatar>
                <div>
                  <h3 className="text-lg font-semibold">{customer.fullName}</h3>
                  <p className="text-muted-foreground text-sm">
                    ID: {customer.customerId}
                  </p>
                </div>
              </div>

              <Separator />

              <div className="space-y-3">
                <div className="flex items-center gap-2">
                  <Phone className="text-muted-foreground h-4 w-4" />
                  <span className="text-sm">{customer.mobileNo}</span>
                </div>

                {customer.occupation && (
                  <div className="flex items-center gap-2">
                    <Briefcase className="text-muted-foreground h-4 w-4" />
                    <span className="text-sm">{customer.occupation}</span>
                  </div>
                )}

                <div className="flex items-center gap-2">
                  <Calendar className="text-muted-foreground h-4 w-4" />
                  <span className="text-sm">
                    Joined{" "}
                    {new Date(customer.registeredAt).toLocaleDateString()}
                  </span>
                </div>

                <div className="flex items-center gap-2">
                  <span className="text-sm font-medium">Status:</span>
                  <Badge variant={getStatusBadgeVariant(customer.status)}>
                    {customer.status}
                  </Badge>
                </div>
              </div>

              <Separator />

              {/* Wallet Information */}
              <div className="space-y-2">
                <h4 className="font-medium">Wallet Information</h4>
                <div className="grid grid-cols-2 gap-4 text-sm">
                  <div>
                    <p className="text-muted-foreground">Points Balance</p>
                    <p className="font-semibold">
                      {customer.pointsBalance?.toLocaleString() ?? "0"}
                    </p>
                  </div>
                  <div>
                    <p className="text-muted-foreground">Wallet Balance</p>
                    <p className="font-semibold">
                      ₹{customer.walletBalance?.toLocaleString() ?? "0.00"}
                    </p>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Order Metrics & Rewards */}
          <div className="space-y-6 lg:col-span-2">
            {/* Order Metrics */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <ShoppingCart className="h-5 w-5" />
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
                      <p className="text-muted-foreground text-sm">
                        Total Orders
                      </p>
                    </div>
                    <div className="bg-muted/50 rounded-lg p-4 text-center">
                      <p className="text-primary text-2xl font-bold">
                        ₹{orderMetrics.totalAmount?.toLocaleString() ?? "0.00"}
                      </p>
                      <p className="text-muted-foreground text-sm">
                        Total Amount
                      </p>
                    </div>
                  </div>
                ) : (
                  <p className="text-muted-foreground">
                    No order metrics available
                  </p>
                )}
              </CardContent>
            </Card>

            {/* Customer Rewards */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Gift className="h-5 w-5" />
                  Customer Rewards ({rewards.length})
                </CardTitle>
              </CardHeader>
              <CardContent>
                {rewardsLoading ? (
                  <div className="space-y-4">
                    {[1, 2].map((i) => (
                      <Skeleton key={i} className="h-24" />
                    ))}
                  </div>
                ) : rewards.length > 0 ? (
                  <div className="space-y-4">
                    {rewards.map((reward) => (
                      <div
                        key={reward.id}
                        className="space-y-3 rounded-lg border p-4"
                      >
                        <div className="flex items-start justify-between">
                          <div className="flex items-center gap-3">
                            <Avatar className="h-10 w-10">
                              <AvatarImage
                                src={reward.brandLogo}
                                alt={reward.brandName}
                              />
                              <AvatarFallback>
                                {reward.brandName
                                  .split(" ")
                                  .map((n) => n[0])
                                  .join("")
                                  .toUpperCase()}
                              </AvatarFallback>
                            </Avatar>
                            <div>
                              <h4 className="font-semibold">
                                {reward.brandName}
                              </h4>
                              <Badge
                                variant={getStatusBadgeVariant(reward.status)}
                                className="text-xs"
                              >
                                {reward.status}
                              </Badge>
                            </div>
                          </div>
                        </div>

                        <p className="text-muted-foreground text-sm">
                          {reward.rewardTitle}
                        </p>

                        <div className="text-muted-foreground flex items-center justify-between text-xs">
                          <span>Created: {reward.createdAt}</span>
                          <span>Expires: {reward.expiresAt}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-muted-foreground">
                    No rewards found for this customer
                  </p>
                )}
              </CardContent>
            </Card>
          </div>
        </div>
      )}

      {/* Empty State */}
      {!customer && !loading && (
        <Card>
          <CardContent className="flex flex-col items-center justify-center py-12">
            <User className="text-muted-foreground mb-4 h-12 w-12" />
            <h3 className="mb-2 text-lg font-semibold">No Customer Selected</h3>
            <p className="text-muted-foreground text-center">
              Navigate here from the customers table to view details for a
              specific customer.
            </p>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
