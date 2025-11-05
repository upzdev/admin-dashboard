"use client";

import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { useRouter, useParams } from "next/navigation";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Skeleton } from "@/components/ui/skeleton";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { BranchMap } from "@/components/ui/branch-map";
import { ChangeBranchStatusDialog } from "./change-branch-status-dialog";
import {
  ArrowLeft,
  MapPin,
  Clock,
  Users,
  ShoppingCart,
  DollarSign,
  Gift,
  AlertCircle,
  Edit,
  Settings,
} from "lucide-react";
import apiClient from "@/lib/axios";
import { usePermissions } from "@/hooks/use-auth";

interface BranchMetrics {
  totalOrders: number;
  totalRevenue: number;
  totalCashiers: number;
  totalManagers: number;
  totalOffers: number;
  totalActive: number;
}

interface WorkingPeriod {
  dayOfWeek: string;
  timeFrom: string;
  timeTo: string;
}

interface BranchLocation {
  longitude: number;
  latitude: number;
  country: string;
  buildingNo: string;
  street: string;
}

interface BranchDetailData {
  brandId: string;
  brandLogo: string;
  brandName: string;
  branchId: number;
  branchName: string;
  operationalStatus: string;
  status: string;
  metrics: BranchMetrics;
  workingPeriods: WorkingPeriod[];
  branchLocation: BranchLocation;
}

interface ApiResponse {
  data: BranchDetailData;
  timestamp: string;
  success: boolean;
  hasError: boolean;
  messages: string[];
  code: number;
  paginated: boolean;
}

interface BranchDetailProps {
  branchId: number;
}

const DAYS_ORDER = [
  "MONDAY",
  "TUESDAY",
  "WEDNESDAY",
  "THURSDAY",
  "FRIDAY",
  "SATURDAY",
  "SUNDAY",
];

export function BranchDetail({ branchId }: BranchDetailProps) {
  const router = useRouter();
  const params = useParams();
  const locale = (params.locale as string) || "en";
  const { can } = usePermissions();

  // Dialog states
  const [changeStatusDialogOpen, setChangeStatusDialogOpen] = useState(false);

  const { data, isLoading, error } = useQuery<ApiResponse>({
    queryKey: ["branch-detail", branchId],
    queryFn: async () => {
      const response = await apiClient.get(`/branch/${branchId}`);

      if (response.data?.hasError === true) {
        throw new Error(
          response.data.messages?.[0] || "Failed to fetch branch details",
        );
      }

      return response.data;
    },
    enabled: !!branchId,
  });

  const handleBack = () => {
    router.push(`/${locale}/dashboard/branches`);
  };

  const handleEdit = () => {
    // Navigate to edit page when implemented
    console.log("Edit branch:", branchId);
  };

  const formatTime = (time: string) => {
    return time.slice(0, 5); // Remove seconds from HH:MM:SS
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: "USD",
    }).format(amount);
  };

  if (isLoading) {
    return (
      <div className="space-y-6">
        <div className="flex items-center gap-4">
          <Skeleton className="h-10 w-10" />
          <div className="space-y-2">
            <Skeleton className="h-8 w-64" />
            <Skeleton className="h-4 w-48" />
          </div>
        </div>

        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
          {[...Array(6)].map((_, i) => (
            <Skeleton key={i} className="h-32" />
          ))}
        </div>

        <div className="grid gap-6 md:grid-cols-2">
          <Skeleton className="h-64" />
          <Skeleton className="h-64" />
        </div>
      </div>
    );
  }

  if (error || !data?.data) {
    return (
      <div className="space-y-6">
        <div className="flex items-center gap-4">
          <Button variant="ghost" size="sm" onClick={handleBack}>
            <ArrowLeft className="mr-2 h-4 w-4" />
            Back to Branches
          </Button>
        </div>

        <Alert variant="destructive">
          <AlertCircle className="h-4 w-4" />
          <AlertDescription>
            {error instanceof Error
              ? error.message
              : "Failed to load branch details"}
          </AlertDescription>
        </Alert>
      </div>
    );
  }

  const branch = data.data;
  const sortedWorkingPeriods = branch.workingPeriods.sort(
    (a, b) => DAYS_ORDER.indexOf(a.dayOfWeek) - DAYS_ORDER.indexOf(b.dayOfWeek),
  );

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Button variant="ghost" size="sm" onClick={handleBack}>
            <ArrowLeft className="mr-2 h-4 w-4" />
            Back to Branches
          </Button>

          <div className="flex items-center gap-3">
            <Avatar className="h-12 w-12">
              <AvatarImage
                src={branch.brandLogo || undefined}
                alt={branch.brandName}
              />
              <AvatarFallback>
                {branch.brandName?.slice(0, 2).toUpperCase() || "BR"}
              </AvatarFallback>
            </Avatar>

            <div>
              <h1 className="text-2xl font-bold">{branch.branchName}</h1>
              <p className="text-muted-foreground">{branch.brandName}</p>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <Badge
            variant={
              branch.operationalStatus === "Active" ? "default" : "secondary"
            }
          >
            {branch.operationalStatus}
          </Badge>
          <Badge variant={branch.status === "Active" ? "default" : "secondary"}>
            {branch.status}
          </Badge>

          {can("BRANCHES", "EDIT") && (
            <>
              <Button size="sm" onClick={handleEdit}>
                <Edit className="mr-2 h-4 w-4" />
                Edit
              </Button>

              <Button
                size="sm"
                variant="outline"
                onClick={() => setChangeStatusDialogOpen(true)}
              >
                <Settings className="mr-2 h-4 w-4" />
                Change Status
              </Button>
            </>
          )}
        </div>
      </div>

      {/* Metrics Cards */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-5">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Orders</CardTitle>
            <ShoppingCart className="text-muted-foreground h-4 w-4" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {branch.metrics.totalOrders.toLocaleString()}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Revenue</CardTitle>
            <DollarSign className="text-muted-foreground h-4 w-4" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {formatCurrency(branch.metrics.totalRevenue)}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Offers</CardTitle>
            <Gift className="text-muted-foreground h-4 w-4" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {branch.metrics.totalOffers}
            </div>
            <p className="text-muted-foreground text-xs">
              {branch.metrics.totalActive} active
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Cashiers</CardTitle>
            <Users className="text-muted-foreground h-4 w-4" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {branch.metrics.totalCashiers}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Managers</CardTitle>
            <Users className="text-muted-foreground h-4 w-4" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {branch.metrics.totalManagers}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Working Hours and Location */}
      <div className="grid gap-6 md:grid-cols-2">
        {/* Working Hours */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Clock className="h-5 w-5" />
              Working Hours
            </CardTitle>
            <CardDescription>Branch operating schedule</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {sortedWorkingPeriods.length > 0 ? (
                sortedWorkingPeriods.map((period) => (
                  <div
                    key={period.dayOfWeek}
                    className="flex items-center justify-between"
                  >
                    <span className="font-medium capitalize">
                      {period.dayOfWeek.toLowerCase()}
                    </span>
                    <span className="text-muted-foreground">
                      {formatTime(period.timeFrom)} -{" "}
                      {formatTime(period.timeTo)}
                    </span>
                  </div>
                ))
              ) : (
                <p className="text-muted-foreground">
                  No working hours defined
                </p>
              )}
            </div>
          </CardContent>
        </Card>

        {/* Location */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <MapPin className="h-5 w-5" />
              Location
            </CardTitle>
            <CardDescription>Branch address and coordinates</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div>
                <p className="font-medium">{branch.branchLocation.country}</p>
                <p className="text-muted-foreground">
                  {branch.branchLocation.street}, Building{" "}
                  {branch.branchLocation.buildingNo}
                </p>
              </div>

              {/* Interactive Map */}
              <div className="border-t pt-2">
                <p className="text-muted-foreground mb-3 text-sm">Map View</p>
                <BranchMap
                  latitude={branch.branchLocation.latitude}
                  longitude={branch.branchLocation.longitude}
                  branchName={branch.branchName}
                  address={`${branch.branchLocation.street}, Building ${branch.branchLocation.buildingNo}, ${branch.branchLocation.country}`}
                />
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Change Status Dialog */}
      <ChangeBranchStatusDialog
        open={changeStatusDialogOpen}
        onOpenChange={setChangeStatusDialogOpen}
        branchId={branchId}
        currentStatus={branch.status}
        currentOperationalStatus={branch.operationalStatus}
      />
    </div>
  );
}
