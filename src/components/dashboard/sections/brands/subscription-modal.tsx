"use client";

import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import apiClient from "@/lib/axios";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { Button } from "@/components/ui/button";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import {
  CheckCircle2,
  AlertCircle,
  Loader2,
  ChevronRight,
  ArrowLeft,
  CreditCard,
  Ban,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { toast } from "sonner";

interface SubscriptionType {
  id: number;
  type: string;
  price: number;
  currency: string;
}

interface SubscriptionTypesData {
  subscriptions: SubscriptionType[];
  trialUsed: boolean;
}

interface PaymentMethod {
  id: number;
  paymentMethodName: string;
  logo: string;
}

interface SubscriptionModalProps {
  brandId: string;
  isOpen: boolean;
  onClose: () => void;
}

export function SubscriptionModal({
  brandId,
  isOpen,
  onClose,
}: SubscriptionModalProps) {
  const [step, setStep] = useState<1 | 2>(1);
  const [selectedPlanId, setSelectedPlanId] = useState<number | null>(null);
  const [selectedPaymentId, setSelectedPaymentId] = useState<number | null>(
    null,
  );

  // Fetch Subscription Types
  const {
    data: typesData,
    isLoading: isLoadingTypes,
    isError: isErrorTypes,
    refetch: refetchTypes,
  } = useQuery({
    queryKey: ["subscription-types", brandId],
    queryFn: async () => {
      const res = await apiClient.get(`/subscriptions/types/${brandId}`);
      if (res.data?.hasError) {
        throw new Error(
          res.data.messages?.[0] || "Failed to load subscription types",
        );
      }
      return res.data.data as SubscriptionTypesData;
    },
    enabled: isOpen && step === 1,
    staleTime: 0, // Always fetch fresh data
  });

  // Fetch Payment Methods
  const {
    data: paymentMethods,
    isLoading: isLoadingPayments,
    isError: isErrorPayments,
    refetch: refetchPayments,
  } = useQuery({
    queryKey: ["payment-methods"],
    queryFn: async () => {
      const res = await apiClient.get("/subscriptions/payment-method");
      if (res.data?.hasError) {
        throw new Error(
          res.data.messages?.[0] || "Failed to load payment methods",
        );
      }
      return res.data.data as PaymentMethod[];
    },
    enabled: isOpen && step === 2,
    staleTime: 60000,
  });

  const { mutate: submitSubscription, isPending: isSubmitting } = useMutation({
    mutationFn: async () => {
      const payload = {
        subscriptionType: selectedPlanId,
        paymentMethodId: selectedPaymentId,
      };

      const res = await apiClient.post(
        "/subscriptions/subscription-payment",
        payload,
      );

      if (res.data?.hasError) {
        throw new Error(
          res.data.messages?.[0] || "Failed to process subscription",
        );
      }

      return res.data.data;
    },
    onSuccess: (data) => {
      if (data?.paymentLink) {
        toast.success("Opening payment gateway...");
        window.open(data.paymentLink, "_blank");
      } else {
        toast.error("No payment link received");
      }
    },
    onError: (error: Error) => {
      toast.error(error.message || "Failed to initiate payment");
    },
  });

  const handleClose = () => {
    onClose();
    // Reset state after a delay to avoid UI flicker during close animation
    setTimeout(() => {
      setStep(1);
      setSelectedPlanId(null);
      setSelectedPaymentId(null);
    }, 300);
  };

  const handleNext = () => {
    if (step === 1 && selectedPlanId) {
      setStep(2);
    } else if (step === 2 && selectedPaymentId) {
      submitSubscription();
    }
  };

  const handleBack = () => {
    if (step === 2) {
      setStep(1);
    }
  };

  const renderStep1 = () => {
    if (isLoadingTypes) {
      return (
        <div className="space-y-3">
          {[1, 2, 3].map((i) => (
            <Skeleton key={i} className="h-20 w-full rounded-lg" />
          ))}
        </div>
      );
    }

    if (isErrorTypes) {
      return (
        <Alert variant="destructive">
          <AlertCircle className="h-4 w-4" />
          <AlertDescription className="flex items-center justify-between">
            <span>Failed to load subscription plans.</span>
            <Button
              variant="outline"
              size="sm"
              onClick={() => refetchTypes()}
              className="ml-2"
            >
              Retry
            </Button>
          </AlertDescription>
        </Alert>
      );
    }

    return (
      <div className="space-y-3">
        {typesData?.subscriptions.map((plan) => {
          // Check if the plan is the "Trial" plan
          const isTrial = plan.type === "Trial";

          // Disable if it is the trial plan
          const isDisabled = isTrial;
          const isSelected = selectedPlanId === plan.id;

          const content = (
            <div
              key={plan.id}
              className={cn(
                "relative flex cursor-pointer items-center justify-between rounded-lg border p-4 transition-all",
                !isDisabled && "hover:border-primary/50 hover:shadow-sm",
                isSelected
                  ? "border-primary bg-primary/5 ring-primary ring-1"
                  : "bg-card",
                isDisabled &&
                  "bg-muted/40 hover:border-border cursor-not-allowed overflow-hidden border-dashed opacity-70",
              )}
              onClick={() => !isDisabled && setSelectedPlanId(plan.id)}
            >
              {isDisabled && (
                <div className="pointer-events-none absolute inset-0 bg-[linear-gradient(45deg,transparent_25%,rgba(0,0,0,0.02)_25%,rgba(0,0,0,0.02)_50%,transparent_50%,transparent_75%,rgba(0,0,0,0.02)_75%,rgba(0,0,0,0.02)_100%)] bg-[length:10px_10px]" />
              )}
              <div className="flex items-center gap-4">
                <div
                  className={cn(
                    "flex h-8 w-8 items-center justify-center rounded-full border transition-colors",
                    isSelected
                      ? "border-primary bg-primary text-primary-foreground"
                      : "border-muted-foreground/30",
                    isDisabled &&
                      "border-muted-foreground/20 bg-muted text-muted-foreground",
                  )}
                >
                  {isSelected ? (
                    <CheckCircle2 className="h-5 w-5" />
                  ) : isDisabled ? (
                    <Ban className="h-4 w-4 opacity-50" />
                  ) : null}
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <h3
                      className={cn(
                        "font-semibold",
                        isDisabled && "text-muted-foreground line-through",
                      )}
                    >
                      {plan.type} Plan
                    </h3>
                    {isDisabled && (
                      <Badge
                        variant="secondary"
                        className="bg-muted-foreground/10 text-muted-foreground hover:bg-muted-foreground/20 h-5 px-1.5 text-[10px] font-medium"
                      >
                        Used
                      </Badge>
                    )}
                  </div>
                  {isDisabled && (
                    <span className="text-muted-foreground text-xs">
                      Already redeemed
                    </span>
                  )}
                </div>
              </div>
              <div className="text-right">
                <div
                  className={cn(
                    "text-lg font-bold",
                    isDisabled && "text-muted-foreground/50 line-through",
                  )}
                >
                  {plan.price === 0 ? "Free" : `${plan.price} ${plan.currency}`}
                </div>
                {isDisabled && (
                  <div className="text-muted-foreground/50 mt-1 text-xs">
                    Unavailable
                  </div>
                )}
              </div>
            </div>
          );

          if (isDisabled) {
            return (
              <Tooltip key={plan.id} delayDuration={0}>
                <TooltipTrigger asChild>
                  <div>{content}</div>
                </TooltipTrigger>
                <TooltipContent side="top">
                  <p>You have already used your free trial.</p>
                </TooltipContent>
              </Tooltip>
            );
          }

          return content;
        })}
      </div>
    );
  };

  const renderStep2 = () => {
    if (isLoadingPayments) {
      return (
        <div className="space-y-3">
          {[1, 2].map((i) => (
            <Skeleton key={i} className="h-16 w-full rounded-lg" />
          ))}
        </div>
      );
    }

    if (isErrorPayments) {
      return (
        <Alert variant="destructive">
          <AlertCircle className="h-4 w-4" />
          <AlertDescription className="flex items-center justify-between">
            <span>Failed to load payment methods.</span>
            <Button
              variant="outline"
              size="sm"
              onClick={() => refetchPayments()}
              className="ml-2"
            >
              Retry
            </Button>
          </AlertDescription>
        </Alert>
      );
    }

    return (
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        {paymentMethods?.map((method) => {
          const isSelected = selectedPaymentId === method.id;

          return (
            <div
              key={method.id}
              className={cn(
                "hover:border-primary/50 relative flex cursor-pointer flex-col items-center justify-center gap-2 rounded-lg border p-4 text-center transition-all",
                isSelected
                  ? "border-primary bg-primary/5 ring-primary ring-1"
                  : "bg-card",
              )}
              onClick={() => setSelectedPaymentId(method.id)}
            >
              <div className="relative h-8 w-full max-w-[100px]">
                {/* 
                  Using a placeholder image handling because the provided sample URL has backticks around it 
                  which might be an artifact of the prompt or actual data. 
                  Assuming standard URL for now, but adding error handling.
                */}
                <img
                  src={method.logo.replace(/`/g, "").trim()}
                  alt={method.paymentMethodName}
                  className="h-full w-full object-contain"
                  onError={(e) => {
                    (e.target as HTMLImageElement).src = ""; // Fallback or clear
                    (e.target as HTMLImageElement).parentElement?.classList.add(
                      "hidden",
                    );
                  }}
                />
                {/* Fallback text if image fails/missing */}
                <div className="hidden text-sm font-medium">
                  {method.paymentMethodName}
                </div>
              </div>
              <span className="text-sm font-medium">
                {method.paymentMethodName}
              </span>

              {isSelected && (
                <div className="text-primary absolute top-2 right-2">
                  <CheckCircle2 className="h-4 w-4" />
                </div>
              )}
            </div>
          );
        })}
      </div>
    );
  };

  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && handleClose()}>
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle>
            {step === 1 ? "Select Subscription Plan" : "Choose Payment Method"}
          </DialogTitle>
          <DialogDescription>
            {step === 1
              ? "Choose the plan that best fits your business needs."
              : "Select a secure payment method to complete your subscription."}
          </DialogDescription>
        </DialogHeader>

        <div className="py-4">{step === 1 ? renderStep1() : renderStep2()}</div>

        <DialogFooter className="flex items-center justify-between sm:justify-between">
          <div className="flex w-full flex-col gap-2 sm:flex-row">
            {step === 2 && (
              <Button
                variant="outline"
                onClick={handleBack}
                className="w-full sm:w-auto"
              >
                <ArrowLeft className="mr-2 h-4 w-4" />
                Back
              </Button>
            )}
            <div className="flex flex-col gap-2 sm:ml-auto sm:flex-row">
              <Button
                variant="ghost"
                onClick={handleClose}
                disabled={isSubmitting}
                className="w-full sm:w-auto"
              >
                Cancel
              </Button>
              <Button
                onClick={handleNext}
                className="w-full sm:w-auto"
                disabled={
                  (step === 1 && !selectedPlanId) ||
                  (step === 2 && !selectedPaymentId) ||
                  isSubmitting
                }
              >
                {isSubmitting ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Processing...
                  </>
                ) : step === 1 ? (
                  <>
                    Next
                    <ChevronRight className="ml-2 h-4 w-4" />
                  </>
                ) : (
                  <>
                    Proceed to Payment
                    <CreditCard className="ml-2 h-4 w-4" />
                  </>
                )}
              </Button>
            </div>
          </div>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
