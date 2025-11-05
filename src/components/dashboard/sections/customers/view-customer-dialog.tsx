"use client";

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import {
  User,
  Mail,
  Phone,
  Calendar,
  Wallet,
  CreditCard,
  CheckCircle,
  XCircle,
  MapPin,
  Briefcase,
  QrCode,
  TrendingUp,
  TrendingDown,
  Clock,
} from "lucide-react";
import { format, parseISO } from "date-fns";
import { Customer } from "@/types/customer";

interface ViewCustomerDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  customer: Customer | null;
}

export function ViewCustomerDialog({
  open,
  onOpenChange,
  customer,
}: ViewCustomerDialogProps) {
  if (!customer) return null;

  const initials =
    customer.fullName
      ?.split(" ")
      .map((name) => name.charAt(0))
      .join("")
      .toUpperCase() || "?";

  const formatDate = (dateString: string | null) => {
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

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90vh] max-w-4xl overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-3">
            <Avatar className="h-10 w-10">
              <AvatarFallback>{initials}</AvatarFallback>
            </Avatar>
            <div>
              <div className="font-semibold">{customer.fullName || "N/A"}</div>
              <div className="text-muted-foreground text-sm font-normal">
                {customer.customerId}
              </div>
            </div>
          </DialogTitle>
          <DialogDescription>
            Customer details and wallet information
          </DialogDescription>
        </DialogHeader>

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
                  <p className="text-sm">{customer.fullName || "N/A"}</p>
                </div>
                <div>
                  <label className="text-muted-foreground text-sm font-medium">
                    Gender
                  </label>
                  <p className="text-sm">{customer.gender || "N/A"}</p>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-muted-foreground text-sm font-medium">
                    Nationality
                  </label>
                  <p className="text-sm">{customer.nationality || "N/A"}</p>
                </div>
                <div>
                  <label className="text-muted-foreground text-sm font-medium">
                    Occupation
                  </label>
                  <p className="text-sm">{customer.occupation || "N/A"}</p>
                </div>
              </div>

              <div>
                <label className="text-muted-foreground text-sm font-medium">
                  Account Status
                </label>
                <div className="mt-1">
                  <Badge
                    variant={
                      customer.status === "Active"
                        ? "default"
                        : customer.status === "Inactive"
                          ? "secondary"
                          : customer.status === "Suspended"
                            ? "destructive"
                            : "outline"
                    }
                  >
                    {customer.status}
                  </Badge>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Contact Information */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Mail className="h-5 w-5" />
                Contact Information
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <label className="text-muted-foreground text-sm font-medium">
                  Customer ID
                </label>
                <div className="mt-1 flex items-center gap-2">
                  <span className="text-sm">{customer.customerId}</span>
                </div>
              </div>

              <div>
                <label className="text-muted-foreground text-sm font-medium">
                  Mobile Number
                </label>
                <div className="mt-1 flex items-center gap-2">
                  <span className="text-sm">{customer.mobileNo || "N/A"}</span>
                </div>
              </div>

              <Separator />

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-muted-foreground text-sm font-medium">
                    Joined Date
                  </label>
                  <p className="text-sm">{formatDate(customer.registeredAt)}</p>
                </div>
                <div>
                  <label className="text-muted-foreground text-sm font-medium">
                    Last Login
                  </label>
                  <p className="text-sm">
                    {formatDate(customer.lastLoginDate)}
                  </p>
                </div>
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
                <div className="flex items-center gap-2">
                  <div>
                    <p className="text-muted-foreground text-sm">
                      Points Balance
                    </p>
                    <span className="text-2xl font-bold text-blue-600">
                      {customer.pointsBalance?.toLocaleString() ?? "0"}
                    </span>
                    <span className="text-muted-foreground ml-1 text-sm">
                      points
                    </span>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <div>
                    <p className="text-muted-foreground text-sm">
                      Wallet Balance
                    </p>
                    <span className="text-2xl font-bold text-green-600">
                      {formatCurrency(customer.walletBalance ?? 0)}
                    </span>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </DialogContent>
    </Dialog>
  );
}
