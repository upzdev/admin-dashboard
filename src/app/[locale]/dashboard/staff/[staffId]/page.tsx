"use client";

import { useParams, useRouter } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Separator } from "@/components/ui/separator";
import {
  ArrowLeft,
  Calendar,
  Mail,
  Phone,
  User,
  IdCard,
  Shield,
  Settings,
  Eye,
  Plus,
} from "lucide-react";
import { format, parseISO } from "date-fns";
import { toast } from "sonner";
import apiClient from "@/lib/axios";
import {
  Staff,
  SingleStaffApiResponse,
  StaffRolesApiResponse,
  StaffWithRoles,
} from "@/types/staff";

export default function StaffDetailsPage() {
  const params = useParams();
  const router = useRouter();
  const staffId = params.staffId as string;

  // Fetch basic staff information
  const {
    data: staffDetails,
    isLoading: isLoadingStaff,
    error: staffError,
  } = useQuery({
    queryKey: ["staff-details", staffId],
    queryFn: async (): Promise<Staff | null> => {
      if (!staffId) return null;

      const response = await apiClient.get<SingleStaffApiResponse>(
        `/staff/by-id/${staffId}`,
      );

      if (response.data.hasError) {
        throw new Error(
          response.data.messages?.join(", ") || "Failed to fetch staff details",
        );
      }

      return response.data.data;
    },
    enabled: !!staffId,
  });

  // Fetch staff roles
  const {
    data: staffRoles,
    isLoading: isLoadingRoles,
    error: rolesError,
  } = useQuery({
    queryKey: ["staff-roles", staffId],
    queryFn: async (): Promise<StaffWithRoles | null> => {
      if (!staffId) return null;

      const response = await apiClient.get<StaffRolesApiResponse>(
        `/staff/roles/${staffId}`,
      );

      if (response.data.hasError) {
        throw new Error(
          response.data.messages?.join(", ") || "Failed to fetch staff roles",
        );
      }

      return response.data.data;
    },
    enabled: !!staffId,
  });

  // Handle errors
  if (staffError) {
    toast.error(
      (staffError as Error).message || "Failed to load staff details",
    );
  }

  if (rolesError) {
    toast.error((rolesError as Error).message || "Failed to load staff roles");
  }

  const getStatusVariant = (status: string) => {
    switch (status) {
      case "Active":
        return "default";
      case "Pending":
        return "secondary";
      case "Inactive":
        return "outline";
      case "Suspended":
        return "destructive";
      default:
        return "outline";
    }
  };

  const formatJoinDate = (dateString: string) => {
    try {
      if (dateString.includes("PM") || dateString.includes("AM")) {
        const [datePart] = dateString.split(" ");
        return format(parseISO(datePart), "MMM dd, yyyy");
      } else {
        return format(parseISO(dateString), "MMM dd, yyyy");
      }
    } catch (error) {
      return dateString;
    }
  };

  const isLoading = isLoadingStaff || isLoadingRoles;

  return (
    <div className="container mx-auto space-y-6 py-6">
      {/* Header */}
      <div className="flex items-center justify-between">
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
          <div>
            <h1 className="text-2xl font-bold">Staff Details</h1>
            <p className="text-muted-foreground">
              View complete information and roles for this staff member
            </p>
          </div>
        </div>
      </div>

      {isLoading ? (
        <div className="grid gap-6 md:grid-cols-2">
          <Card>
            <CardHeader>
              <Skeleton className="h-6 w-32" />
              <Skeleton className="h-4 w-48" />
            </CardHeader>
            <CardContent className="space-y-4">
              <Skeleton className="h-4 w-full" />
              <Skeleton className="h-4 w-3/4" />
              <Skeleton className="h-4 w-1/2" />
            </CardContent>
          </Card>
          <Card>
            <CardHeader>
              <Skeleton className="h-6 w-32" />
              <Skeleton className="h-4 w-48" />
            </CardHeader>
            <CardContent>
              <Skeleton className="h-20 w-full" />
            </CardContent>
          </Card>
        </div>
      ) : (
        <div className="grid gap-6 md:grid-cols-2">
          {/* Basic Information Card */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <User className="h-5 w-5" />
                Basic Information
              </CardTitle>
              <CardDescription>Personal and contact details</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <div className="text-muted-foreground flex items-center gap-2 text-sm">
                  <User className="h-4 w-4" />
                  <span>Full Name</span>
                </div>
                <p className="font-medium">{staffDetails?.name || "N/A"}</p>
              </div>

              <Separator />

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <div className="text-muted-foreground flex items-center gap-2 text-sm">
                    <IdCard className="h-4 w-4" />
                    <span>Staff ID</span>
                  </div>
                  <p className="font-mono text-sm">{staffDetails?.staffId}</p>
                </div>

                <div className="space-y-2">
                  <div className="text-muted-foreground flex items-center gap-2 text-sm">
                    <Settings className="h-4 w-4" />
                    <span>Status</span>
                  </div>
                  <Badge
                    variant={getStatusVariant(
                      staffDetails?.accountStatus || "",
                    )}
                  >
                    {staffDetails?.accountStatus}
                  </Badge>
                </div>
              </div>

              <Separator />

              <div className="space-y-2">
                <div className="text-muted-foreground flex items-center gap-2 text-sm">
                  <Mail className="h-4 w-4" />
                  <span>Email Address</span>
                </div>
                <p className="text-sm">{staffDetails?.email}</p>
              </div>

              <div className="space-y-2">
                <div className="text-muted-foreground flex items-center gap-2 text-sm">
                  <Phone className="h-4 w-4" />
                  <span>Mobile Number</span>
                </div>
                <p className="text-sm">{staffDetails?.mobile}</p>
              </div>

              <div className="space-y-2">
                <div className="text-muted-foreground flex items-center gap-2 text-sm">
                  <Calendar className="h-4 w-4" />
                  <span>Join Date</span>
                </div>
                <p className="text-sm">
                  {staffDetails?.joinDate
                    ? formatJoinDate(staffDetails.joinDate)
                    : "N/A"}
                </p>
              </div>
            </CardContent>
          </Card>

          {/* Roles and Permissions Card */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Shield className="h-5 w-5" />
                Roles & Permissions
              </CardTitle>
              <CardDescription>
                Access levels and module permissions
              </CardDescription>
            </CardHeader>
            <CardContent>
              {staffRoles?.roles && staffRoles.roles.length > 0 ? (
                <div className="space-y-4">
                  {staffRoles.roles.map((role) => (
                    <div
                      key={role.id}
                      className="space-y-3 rounded-lg border p-4"
                    >
                      <div className="flex items-center justify-between">
                        <Badge variant="outline" className="font-medium">
                          {role.roleName}
                        </Badge>
                        <span className="text-muted-foreground text-xs">
                          {role.modules.length} module
                          {role.modules.length !== 1 ? "s" : ""}
                        </span>
                      </div>

                      {role.modules.length > 0 && (
                        <div className="space-y-2">
                          <p className="text-muted-foreground text-sm font-medium">
                            Modules:
                          </p>
                          <div className="space-y-2">
                            {role.modules.map((module) => (
                              <div
                                key={module.id}
                                className="bg-muted/50 rounded p-2"
                              >
                                <div className="mb-1 flex items-center justify-between">
                                  <span className="text-sm font-medium">
                                    {module.moduleName}
                                  </span>
                                  <span className="text-muted-foreground text-xs">
                                    {module.permissionResponse.length}{" "}
                                    permission
                                    {module.permissionResponse.length !== 1
                                      ? "s"
                                      : ""}
                                  </span>
                                </div>
                                <div className="flex flex-wrap gap-1">
                                  {module.permissionResponse.map(
                                    (permission) => (
                                      <Badge
                                        key={permission.id}
                                        variant="secondary"
                                        className="text-xs"
                                      >
                                        {permission.permissionName}
                                      </Badge>
                                    ),
                                  )}
                                </div>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-muted-foreground py-8 text-center">
                  <Shield className="mx-auto mb-2 h-12 w-12 opacity-50" />
                  <p>No roles assigned</p>
                  <p className="text-sm">
                    This staff member has no roles or permissions assigned yet.
                  </p>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  );
}
