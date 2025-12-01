"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter, useParams } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import apiClient from "@/lib/axios";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Skeleton } from "@/components/ui/skeleton";
import {
  ArrowLeft,
  Calendar,
  CreditCard,
  ShoppingCart,
  User,
  Wallet,
} from "lucide-react";

interface OrderDetailProps {
  orderId: string;
}

interface ApiResponse<T> {
  data: T;
  timestamp: string;
  success: boolean;
  hasError: boolean;
  messages: string[];
  code: number;
  paginated: boolean;
}

interface Customer {
  customerId: string;
  fullName: string;
  nationality: string;
  gender: string;
  occupation: number;
  pointsBalance: number;
  walletBalance: number;
  status: string;
  dob: string;
  registeredAt: string;
  lastLoginDate: string;
}

interface OrderItemAddon {
  name: string;
  price: number;
  productType: string;
}

interface OrderItem {
  name: string;
  addOns?: OrderItemAddon[];
  option?: Record<string, unknown>;
  quantity: number;
  price: number;
  discountedPrice: number;
}

interface OrderDetailsData {
  details: {
    brandName: string;
    brandLogo?: string;
    orderTime: string;
    orderId: string;
    transactionId: string;
    paymentMethod: string;
    orderStatus: string;
    subTotal: number;
    total: number;
    dueRewardPointForOrder: number;
    walletPointBalance: number;
    pointRatePerCurrency: number;
    rewardNewUser: boolean;
    newUserRewardValue: number;
    totalRewardPointForOrder: number;
  };
  items: OrderItem[];
}

interface OrderDetailResponse {
  customer: Customer;
  orderDetails: OrderDetailsData;
}

export default function OrderDetail({ orderId }: OrderDetailProps) {
  const router = useRouter();
  const params = useParams();
  const locale = (params.locale as string) || "en";

  const { data, isLoading, error } = useQuery({
    queryKey: ["order-detail", orderId],
    queryFn: async () => {
      const response = await apiClient.get<ApiResponse<OrderDetailResponse>>(
        `/orders/${orderId}`,
      );
      if (!response.data.success) {
        throw new Error(
          response.data.messages?.join(", ") || "Failed to fetch order details",
        );
      }
      return response.data.data;
    },
  });

  const details = data?.orderDetails?.details;
  const items = data?.orderDetails?.items || [];
  const customer = data?.customer;

  const initials = useMemo(() => {
    const name = details?.brandName || "-";
    return name
      .split(" ")
      .map((n) => n[0])
      .join("")
      .toUpperCase();
  }, [details?.brandName]);

  if (isLoading) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-8 w-48" />
        <Card>
          <CardHeader>
            <Skeleton className="h-6 w-64" />
          </CardHeader>
          <CardContent className="space-y-4">
            <Skeleton className="h-24 w-full" />
            <Skeleton className="h-24 w-full" />
          </CardContent>
        </Card>
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="py-12 text-center">
        <h2 className="mb-2 text-2xl font-semibold">Order not found</h2>
        <p className="text-muted-foreground mb-4">
          The requested order could not be found.
        </p>
        <Button onClick={() => router.push(`/${locale}/dashboard/orders`)}>
          Back to Orders
        </Button>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Button
            variant="ghost"
            size="icon"
            onClick={() => router.push(`/${locale}/dashboard/orders`)}
          >
            <ArrowLeft className="h-4 w-4" />
          </Button>
          <div>
            <h1 className="text-2xl font-bold">Order Details</h1>
            <p className="text-muted-foreground text-sm">
              Transaction {details?.transactionId}
            </p>
          </div>
        </div>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <ShoppingCart className="h-5 w-5" />
            Order Summary
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="flex items-center gap-3">
            <Avatar className="h-10 w-10">
              <AvatarImage
                src={details?.brandLogo || undefined}
                alt={details?.brandName}
              />
              <AvatarFallback>{initials}</AvatarFallback>
            </Avatar>
            <div>
              <div className="font-medium">{details?.brandName}</div>
              <div className="text-muted-foreground text-sm">
                {details?.orderTime}
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
            <div>
              <p className="text-muted-foreground text-sm">Payment Method</p>
              <div className="mt-1 flex items-center gap-2">
                <CreditCard className="h-4 w-4" />
                <Badge variant="outline">{details?.paymentMethod}</Badge>
              </div>
            </div>
            <div>
              <p className="text-muted-foreground text-sm">Status</p>
              <div className="mt-1">
                <Badge
                  variant={
                    details?.orderStatus === "Paid"
                      ? "default"
                      : details?.orderStatus === "Pending"
                        ? "secondary"
                        : details?.orderStatus === "Cancelled"
                          ? "destructive"
                          : "outline"
                  }
                >
                  {details?.orderStatus}
                </Badge>
              </div>
            </div>
            <div>
              <p className="text-muted-foreground text-sm">Transaction ID</p>
              <div className="font-mono text-xs">{details?.transactionId}</div>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-4">
            <div>
              <p className="text-muted-foreground text-sm">Subtotal</p>
              <div className="font-medium">{details?.subTotal?.toFixed(2)}</div>
            </div>
            <div>
              <p className="text-muted-foreground text-sm">Total</p>
              <div className="font-medium">{details?.total?.toFixed(2)}</div>
            </div>
            <div>
              <p className="text-muted-foreground text-sm">Reward Points</p>
              <div className="font-mono">
                {details?.totalRewardPointForOrder?.toLocaleString()}
              </div>
            </div>
            <div>
              <p className="text-muted-foreground text-sm">New User Reward</p>
              <div className="font-medium">
                {details?.rewardNewUser
                  ? `${details?.newUserRewardValue?.toFixed(2)}`
                  : "—"}
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <User className="h-5 w-5" />
            Customer
          </CardTitle>
        </CardHeader>
        <CardContent className="grid grid-cols-1 gap-4 md:grid-cols-3">
          <div>
            <p className="text-muted-foreground text-sm">Name</p>
            <div className="font-medium">
              {customer?.fullName || customer?.customerId}
            </div>
          </div>
          <div>
            <p className="text-muted-foreground text-sm">Status</p>
            <Badge
              variant={customer?.status === "Active" ? "default" : "secondary"}
            >
              {customer?.status}
            </Badge>
          </div>
          <div>
            <p className="text-muted-foreground text-sm">Wallet</p>
            <div className="flex items-center gap-2">
              <Wallet className="h-4 w-4" />
              <span className="font-medium">
                {(customer?.walletBalance ?? 0).toFixed(2)}
              </span>
            </div>
          </div>
          <div>
            <p className="text-muted-foreground text-sm">Points</p>
            <span className="font-mono">
              {(customer?.pointsBalance ?? 0).toLocaleString()}
            </span>
          </div>
          <div>
            <p className="text-muted-foreground text-sm">Registered</p>
            <div className="flex items-center gap-2">
              <Calendar className="h-4 w-4" />
              <span className="text-sm">{customer?.registeredAt}</span>
            </div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Items ({items.length})</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {items.length === 0 ? (
            <Alert>
              <AlertDescription>
                No items found for this order.
              </AlertDescription>
            </Alert>
          ) : (
            items.map((item, idx) => (
              <div key={idx} className="rounded-lg border p-4">
                <div className="flex items-center justify-between">
                  <div>
                    <div className="font-medium">{item.name}</div>
                    <div className="text-muted-foreground text-sm">
                      Qty: {item.quantity}
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="text-muted-foreground text-sm">Price</div>
                    <div className="font-medium">{item.price.toFixed(2)}</div>
                  </div>
                </div>
                {Array.isArray(item.addOns) && item.addOns.length > 0 && (
                  <div className="mt-3 space-y-2">
                    <p className="text-muted-foreground text-sm">Add-Ons</p>
                    <div className="flex flex-wrap gap-2">
                      {item.addOns.map((addon, aidx) => (
                        <Badge key={aidx} variant="outline">
                          {addon.name} • {addon.price.toFixed(2)}
                        </Badge>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            ))
          )}
        </CardContent>
      </Card>
    </div>
  );
}
