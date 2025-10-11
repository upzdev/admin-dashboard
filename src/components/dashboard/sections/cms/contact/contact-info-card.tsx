"use client";

import { useQuery } from "@tanstack/react-query";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Mail, Phone, MessageCircle, Plus } from "lucide-react";
import apiClient from "@/lib/axios";
import { useState } from "react";
import { CreateContactDialog } from "./create-contact-dialog";

interface ContactInfoResponse {
  data: {
    contactEmail: string;
    contactPhone: string;
    contactWhatsAppUrl: string;
  };
  timestamp: string;
  success: boolean;
  hasError: boolean;
  messages: string[];
  code: number;
  paginated: boolean;
}

export function ContactInfoCard() {
  const [dialogOpen, setDialogOpen] = useState(false);

  const { data, isLoading, refetch } = useQuery({
    queryKey: ["contact-info"],
    queryFn: async () => {
      const response =
        await apiClient.get<ContactInfoResponse>("/cms/contact-info");
      return response.data;
    },
  });

  return (
    <>
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold">Contact Manager</h1>
            <p className="text-muted-foreground">
              Manage contact information for your application
            </p>
          </div>
          <Button onClick={() => setDialogOpen(true)}>
            <Plus className="mr-2 h-4 w-4" />
            {data?.data ? "Update Contact" : "Add Contact"}
          </Button>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Contact Information</CardTitle>
            <CardDescription>
              Current contact details displayed to users
            </CardDescription>
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <div className="space-y-6">
                <div className="flex items-start gap-4">
                  <Skeleton className="h-10 w-10 rounded-full" />
                  <div className="flex-1 space-y-2">
                    <Skeleton className="h-4 w-24" />
                    <Skeleton className="h-6 w-full max-w-xs" />
                  </div>
                </div>
                <div className="flex items-start gap-4">
                  <Skeleton className="h-10 w-10 rounded-full" />
                  <div className="flex-1 space-y-2">
                    <Skeleton className="h-4 w-24" />
                    <Skeleton className="h-6 w-full max-w-xs" />
                  </div>
                </div>
                <div className="flex items-start gap-4">
                  <Skeleton className="h-10 w-10 rounded-full" />
                  <div className="flex-1 space-y-2">
                    <Skeleton className="h-4 w-24" />
                    <Skeleton className="h-6 w-full max-w-xs" />
                  </div>
                </div>
              </div>
            ) : data?.data ? (
              <div className="space-y-6">
                <div className="flex items-start gap-4">
                  <div className="bg-primary/10 flex h-10 w-10 items-center justify-center rounded-full">
                    <Mail className="text-primary h-5 w-5" />
                  </div>
                  <div className="flex-1">
                    <label className="text-muted-foreground text-sm font-medium">
                      Email Address
                    </label>
                    <p className="text-lg font-medium">
                      {data.data.contactEmail}
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-4">
                  <div className="bg-primary/10 flex h-10 w-10 items-center justify-center rounded-full">
                    <Phone className="text-primary h-5 w-5" />
                  </div>
                  <div className="flex-1">
                    <label className="text-muted-foreground text-sm font-medium">
                      Phone Number
                    </label>
                    <p className="text-lg font-medium">
                      {data.data.contactPhone}
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-4">
                  <div className="bg-primary/10 flex h-10 w-10 items-center justify-center rounded-full">
                    <MessageCircle className="text-primary h-5 w-5" />
                  </div>
                  <div className="flex-1">
                    <label className="text-muted-foreground text-sm font-medium">
                      WhatsApp URL
                    </label>
                    <p className="text-lg font-medium break-all">
                      {data.data.contactWhatsAppUrl}
                    </p>
                  </div>
                </div>
              </div>
            ) : (
              <div className="flex flex-col items-center justify-center py-12 text-center">
                <div className="bg-muted flex h-16 w-16 items-center justify-center rounded-full">
                  <Phone className="text-muted-foreground h-8 w-8" />
                </div>
                <h3 className="mt-4 text-lg font-semibold">
                  No contact information
                </h3>
                <p className="text-muted-foreground mt-2 text-sm">
                  Add contact information to get started
                </p>
                <Button onClick={() => setDialogOpen(true)} className="mt-4">
                  <Plus className="mr-2 h-4 w-4" />
                  Add Contact
                </Button>
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      <CreateContactDialog
        open={dialogOpen}
        onOpenChange={setDialogOpen}
        existingData={data?.data}
        onSuccess={() => refetch()}
      />
    </>
  );
}
