"use client";

import { useRouter, useParams } from "next/navigation";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import apiClient from "@/lib/axios";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ArrowLeft, Mail, Phone, Calendar, Building, User } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import { toast } from "sonner";
import { Separator } from "@/components/ui/separator";

interface BrandRequestDetailData {
  id: number;
  brandName: string;
  name: string;
  email: string;
  phone: string;
  businessType: string;
  status: string;
  date: string;
  message: string;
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

interface BrandDetailProps {
  brandId: string;
}

export default function BrandRequestDetailFragment({
  brandId,
}: BrandDetailProps) {
  const router = useRouter();
  const params = useParams();
  const queryClient = useQueryClient();
  const locale = (params.locale as string) || "en";

  const { data: brand, isLoading } = useQuery({
    queryKey: ["brand", brandId],
    queryFn: async () => {
      const response = await apiClient.get<ApiResponse<BrandRequestDetailData>>(
        `/waitList/fetch-request?id=${brandId}`,
      );
      if (!response.data.success) {
        throw new Error(
          response.data.messages.join(", ") || "Failed to fetch brand details",
        );
      }
      return response.data.data;
    },
  });

  const updateStatusMutation = useMutation({
    mutationFn: async (status: 1 | 3) => {
      const response = await apiClient.post(
        `/waitList/change-status?id=${brandId}&status=${status}`,
      );

      return response.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["brand-request", brandId] });
      queryClient.invalidateQueries({ queryKey: ["brand-requests"] });
      toast.success("Brand status updated successfully");
      router.push(`/${locale}/dashboard/brands`);
    },
    onError: () => {
      toast.error("Failed to update brand status");
    },
  });

  if (isLoading) {
    return <BrandDetailSkeleton />;
  }

  if (!brand) {
    return (
      <div className="flex h-64 flex-col items-center justify-center">
        <p className="text-muted-foreground">Brand request not found</p>
        <Button
          variant="ghost"
          className="mt-4"
          onClick={() => router.push(`/${locale}/dashboard/brands/requests`)}
        >
          <ArrowLeft className="mr-2 h-4 w-4" />
          Back to Brands requests
        </Button>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-4">
        <Button
          variant="ghost"
          size="sm"
          onClick={() => router.push(`/${locale}/dashboard/brands/requests`)}
        >
          <ArrowLeft className="mr-2 h-4 w-4" />
          Back to Brands requests
        </Button>
      </div>

      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">{brand.brandName}</h1>
          <p className="text-muted-foreground">Brand Registration Request</p>
        </div>
        <Badge
          variant={
            brand.status === "Pending"
              ? "secondary"
              : brand.status === "Approved"
                ? "default"
                : "destructive"
          }
          className="px-3 py-1 text-sm"
        >
          {brand.status}
        </Badge>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Contact Information</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center gap-3">
              <User className="text-muted-foreground h-4 w-4" />
              <div className="flex-1">
                <p className="text-muted-foreground text-sm">Contact Name</p>
                <p className="font-medium">{brand.name}</p>
              </div>
            </div>
            <Separator />
            <div className="flex items-center gap-3">
              <Mail className="text-muted-foreground h-4 w-4" />
              <div className="flex-1">
                <p className="text-muted-foreground text-sm">Email</p>
                <p className="font-medium">{brand.email}</p>
              </div>
            </div>
            <Separator />
            <div className="flex items-center gap-3">
              <Phone className="text-muted-foreground h-4 w-4" />
              <div className="flex-1">
                <p className="text-muted-foreground text-sm">Phone</p>
                <p className="font-medium">{brand.phone}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Business Information</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center gap-3">
              <Building className="text-muted-foreground h-4 w-4" />
              <div className="flex-1">
                <p className="text-muted-foreground text-sm">Business Type</p>
                <p className="font-medium capitalize">{brand.businessType}</p>
              </div>
            </div>
            <Separator />
            <div className="flex items-center gap-3">
              <Calendar className="text-muted-foreground h-4 w-4" />
              <div className="flex-1">
                <p className="text-muted-foreground text-sm">Submitted Date</p>
                <p className="font-medium">{brand.date}</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {brand.message && (
        <Card>
          <CardHeader>
            <CardTitle>Additional Message</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-sm">{brand.message}</p>
          </CardContent>
        </Card>
      )}

      {brand.status === "Pending" && (
        <Card className="border-dashed">
          <CardHeader>
            <CardTitle>Actions</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex gap-3">
              <Button
                onClick={() => updateStatusMutation.mutate(1)}
                disabled={updateStatusMutation.isPending}
              >
                Approve Request
              </Button>
              <Button
                variant="destructive"
                onClick={() => updateStatusMutation.mutate(3)}
                disabled={updateStatusMutation.isPending}
              >
                Reject Request
              </Button>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}

function BrandDetailSkeleton() {
  return (
    <div className="space-y-4">
      <div className="flex items-center gap-4">
        <Skeleton className="h-9 w-24" />
      </div>
      <Skeleton className="h-8 w-48" />
      <div className="grid gap-4 md:grid-cols-2">
        <Skeleton className="h-64" />
        <Skeleton className="h-64" />
      </div>
    </div>
  );
}
