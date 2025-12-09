"use client";

import { useEffect, Suspense } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import apiClient from "@/lib/axios";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Loader2, CheckCircle2, XCircle, AlertCircle } from "lucide-react";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";

function CallbackContent() {
  const searchParams = useSearchParams();
  const router = useRouter();

  const transactionReference = searchParams.get("transactionReference");
  const paymentId = searchParams.get("paymentId");

  // Verify Subscription Query
  const { data, isLoading, isError, error } = useQuery({
    queryKey: ["verify-subscription", transactionReference],
    queryFn: async () => {
      if (!transactionReference) {
        throw new Error("Transaction reference is missing");
      }

      const response = await apiClient.get(
        `/subscriptions/verify-sub/${transactionReference}`,
      );

      if (response.data?.hasError) {
        throw new Error(
          response.data.messages?.[0] || "Payment verification failed",
        );
      }

      return response.data;
    },
    enabled: !!transactionReference,
    retry: false,
  });

  const handleGoBack = () => {
    // Navigate back to brands list or previous page
    // We can try to infer the locale from the current path if needed,
    // but for now let's just go to the dashboard home or brands
    // Ideally we should extract locale from params if we were in a layout that passed it,
    // but here we are in a client component.
    // Let's rely on a hardcoded path or router.back() if appropriate.
    // Given the context, returning to brands list is safe.
    const pathParts = window.location.pathname.split("/");
    const locale = pathParts[1] || "en";
    router.push(`/${locale}/dashboard/brands`);
  };

  if (!transactionReference) {
    return (
      <Card className="mx-auto mt-10 w-full max-w-md">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-red-500">
            <XCircle className="h-6 w-6" />
            Invalid Request
          </CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-muted-foreground">
            Missing transaction reference. Please ensure you have followed a
            valid payment link.
          </p>
        </CardContent>
        <CardFooter>
          <Button onClick={handleGoBack} className="w-full">
            Return to Brands
          </Button>
        </CardFooter>
      </Card>
    );
  }

  if (isLoading) {
    return (
      <Card className="mx-auto mt-10 w-full max-w-md">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            Verifying Payment
          </CardTitle>
          <CardDescription>
            Please wait while we verify your subscription payment...
          </CardDescription>
        </CardHeader>
        <CardContent className="flex justify-center py-10">
          <Loader2 className="text-primary h-12 w-12 animate-spin" />
        </CardContent>
      </Card>
    );
  }

  if (isError || data?.hasError) {
    const errorMessage =
      error instanceof Error
        ? error.message
        : "An unknown error occurred during verification.";

    return (
      <Card className="mx-auto mt-10 w-full max-w-md border-red-200 dark:border-red-900">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-red-500">
            <XCircle className="h-6 w-6" />
            Verification Failed
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <Alert variant="destructive">
            <AlertCircle className="h-4 w-4" />
            <AlertTitle>Error</AlertTitle>
            <AlertDescription>{errorMessage}</AlertDescription>
          </Alert>
          {paymentId && (
            <div className="text-muted-foreground text-sm">
              <span className="font-semibold">Payment ID:</span> {paymentId}
            </div>
          )}
        </CardContent>
        <CardFooter>
          <Button onClick={handleGoBack} variant="outline" className="w-full">
            Return to Brands
          </Button>
        </CardFooter>
      </Card>
    );
  }

  return (
    <Card className="mx-auto mt-10 w-full max-w-md border-green-200 dark:border-green-900">
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-green-500">
          <CheckCircle2 className="h-6 w-6" />
          Payment Successful
        </CardTitle>
        <CardDescription>
          Your subscription has been successfully verified and activated.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="bg-muted space-y-2 rounded-lg p-4">
          <div className="flex justify-between text-sm">
            <span className="text-muted-foreground">Transaction Ref:</span>
            <span className="max-w-[150px] truncate font-medium sm:max-w-[200px]">
              {transactionReference}
            </span>
          </div>
          {paymentId && (
            <div className="flex justify-between text-sm">
              <span className="text-muted-foreground">Payment ID:</span>
              <span className="font-medium">{paymentId}</span>
            </div>
          )}
          <div className="flex justify-between text-sm">
            <span className="text-muted-foreground">Status:</span>
            <span className="font-medium text-green-600 dark:text-green-400">
              Verified
            </span>
          </div>
        </div>
      </CardContent>
      <CardFooter>
        <Button
          onClick={handleGoBack}
          className="w-full bg-green-600 hover:bg-green-700"
        >
          Continue to Brands
        </Button>
      </CardFooter>
    </Card>
  );
}

export default function CallbackPage() {
  return (
    <div className="container flex min-h-[60vh] items-center justify-center">
      <Suspense
        fallback={
          <Card className="mx-auto mt-10 w-full max-w-md">
            <CardContent className="flex justify-center py-10">
              <Loader2 className="text-muted-foreground h-10 w-10 animate-spin" />
            </CardContent>
          </Card>
        }
      >
        <CallbackContent />
      </Suspense>
    </div>
  );
}
