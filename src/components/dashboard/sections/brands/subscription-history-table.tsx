"use client";

import { DataTable } from "@/components/ui/data-table/data-table";
import {
  subscriptionHistoryColumns,
  Subscription,
} from "./subscription-history-columns";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { CreditCard, AlertCircle, Plus } from "lucide-react";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";

interface SubscriptionHistoryTableProps {
  brandId: string;
  onAddSubscription?: () => void;
}

export function SubscriptionHistoryTable({
  brandId,
  onAddSubscription,
}: SubscriptionHistoryTableProps) {
  if (!brandId) {
    return (
      <Alert variant="destructive">
        <AlertCircle className="h-4 w-4" />
        <AlertTitle>Error</AlertTitle>
        <AlertDescription>
          Brand ID is missing. Cannot load subscription history.
        </AlertDescription>
      </Alert>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <CreditCard className="h-5 w-5" />
          Subscription History
        </CardTitle>
      </CardHeader>
      <CardContent>
        <DataTable<Subscription, unknown>
          columns={subscriptionHistoryColumns}
          queryKey={`subscription-history-${brandId}`}
          apiUrl={`/subscriptions/history/${brandId}`}
          searchPlaceholder="Search history..."
          zeroBasedPagination={true}
          emptyState={
            <div className="flex flex-col items-center justify-center py-6 text-center">
              <CreditCard className="text-muted-foreground mb-3 h-10 w-10 opacity-50" />
              <h3 className="mb-1 text-lg font-semibold">
                No subscription history
              </h3>
              <p className="text-muted-foreground mb-4 max-w-xs text-sm">
                This brand hasn&apos;t subscribed to any plans yet or no history
                is available.
              </p>
              <Button size="sm" className="gap-1" onClick={onAddSubscription}>
                <Plus className="h-4 w-4" />
                Add Subscription
              </Button>
            </div>
          }
        />
      </CardContent>
    </Card>
  );
}
