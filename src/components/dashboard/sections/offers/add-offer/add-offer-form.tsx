"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import { ArrowLeft, ArrowRight, Check } from "lucide-react";
import { toast } from "sonner";
import { OfferFormData, OfferCreationStep } from "@/types/offer";
import {
  createOffer,
  uploadOfferBanner,
  assignBranches,
} from "@/services/offer-service";
import { BasicInfoStep } from "@/components/dashboard/sections/offers/add-offer/basic-info-step";
import { BannerUploadStep } from "@/components/dashboard/sections/offers/add-offer/banner-upload-step";
import { BranchAssignmentStep } from "@/components/dashboard/sections/offers/add-offer/branch-assignment-step";
import { useLocalizedPath } from "@/lib/navigation-config";

const STEPS: OfferCreationStep[] = [
  {
    id: 1,
    title: "Basic Information",
    description: "Enter offer details and configuration",
    isCompleted: false,
    isActive: true,
  },
  {
    id: 2,
    title: "Banner Upload",
    description: "Upload offer banner image",
    isCompleted: false,
    isActive: false,
  },
  {
    id: 3,
    title: "Branch Assignment",
    description: "Assign branches to this offer",
    isCompleted: false,
    isActive: false,
  },
];

export function AddOfferForm() {
  const router = useRouter();
  const localizedOffersPath = useLocalizedPath("/dashboard/offers");
  const [currentStep, setCurrentStep] = useState(1);
  const [steps, setSteps] = useState<OfferCreationStep[]>(STEPS);
  const [isLoading, setIsLoading] = useState(false);
  const [createdOfferId, setCreatedOfferId] = useState<number | null>(null);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [isStepValid, setIsStepValid] = useState(false);

  const [formData, setFormData] = useState<OfferFormData>({
    offerName: "",
    offerDesc: "",
    offerTypeId: 0,
    expiry: "",
    target: 0,
    status: 1, // Default to active
    voucherCount: 0,
    brandId: "",
    selectedBranchIds: [],
  });

  // Validation handler for steps
  const handleStepValidation = (isValid: boolean) => {
    console.log("🎯 handleStepValidation called with:", isValid);
    console.log("🎯 Previous isStepValid state:", isStepValid);
    setIsStepValid(isValid);
    console.log("🎯 Setting isStepValid to:", isValid);
  };

  // Clear errors when moving between steps
  const clearErrors = () => {
    setErrors({});
  };

  const updateStepStatus = (
    stepId: number,
    isCompleted: boolean,
    isActive: boolean,
  ) => {
    setSteps((prev) =>
      prev.map((step) =>
        step.id === stepId
          ? { ...step, isCompleted, isActive }
          : step.id < stepId
            ? { ...step, isActive: false }
            : { ...step, isActive: false },
      ),
    );
  };

  const validateCurrentStep = (): boolean => {
    const newErrors: Record<string, string> = {};

    if (currentStep === 1) {
      // Basic info validation
      if (!formData.offerName.trim()) {
        newErrors.offerName = "Offer name is required";
      }
      if (!formData.offerDesc.trim()) {
        newErrors.offerDesc = "Offer description is required";
      }
      if (!formData.offerTypeId || formData.offerTypeId === 0) {
        newErrors.offerTypeId = "Please select an offer type";
      }
      if (!formData.brandId.trim()) {
        newErrors.brandId = "Please select a brand";
      }
      if (!formData.expiry) {
        newErrors.expiry = "Expiry date is required";
      }
      if (!formData.target || formData.target === 0) {
        newErrors.target = "Target is required";
      }
      if (!formData.voucherCount || formData.voucherCount === 0) {
        newErrors.voucherCount = "Voucher count is required";
      }
    } else if (currentStep === 3) {
      // Branch assignment validation (optional but show warning)
      if (formData.selectedBranchIds.length === 0) {
        toast.info(
          "No branches selected. You can assign branches later if needed.",
        );
      }
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleNext = async () => {
    // Validate current step before proceeding
    if (!validateCurrentStep()) {
      toast.error("Please fix the errors before proceeding");
      return;
    }

    setIsLoading(true);
    clearErrors();

    try {
      if (currentStep === 1) {
        // Create offer
        const offerData = {
          offerName: formData.offerName,
          offerDesc: formData.offerDesc,
          offerTypeId: formData.offerTypeId,
          expiry: formData.expiry,
          target: formData.target,
          status: formData.status,
          voucherCount: formData.voucherCount,
          brandId: formData.brandId,
        };

        const response = await createOffer(offerData);

        // Check for API errors first
        if (response.hasError === true) {
          throw new Error(
            response.messages?.join(", ") || "Failed to create offer",
          );
        }

        if (response.success && response.data?.offerId) {
          setCreatedOfferId(response.data.offerId);
          updateStepStatus(1, true, false);
          updateStepStatus(2, false, true);
          setCurrentStep(2);
          toast.success("Offer created successfully!");
        } else {
          throw new Error(
            response.messages?.join(", ") || "Failed to create offer",
          );
        }
      } else if (currentStep === 2) {
        // Upload banner (optional)
        if (formData.banner && createdOfferId) {
          try {
            const response = await uploadOfferBanner(
              createdOfferId,
              formData.banner,
            );

            // Check for API errors first
            if (response.hasError === true) {
              toast.error(
                response.messages?.join(", ") ||
                  "Failed to upload banner, but you can continue",
              );
            } else if (response.success) {
              toast.success("Banner uploaded successfully!");
            } else {
              toast.error("Failed to upload banner, but you can continue");
            }
          } catch (error) {
            console.error("Banner upload error:", error);
            toast.error("Failed to upload banner, but you can continue");
          }
        }

        updateStepStatus(2, true, false);
        updateStepStatus(3, false, true);
        setCurrentStep(3);
      } else if (currentStep === 3) {
        // Assign branches (optional)
        if (formData.selectedBranchIds.length > 0 && createdOfferId) {
          try {
            const response = await assignBranches(
              createdOfferId,
              formData.selectedBranchIds,
            );

            // Check for API errors first
            if (response.hasError === true) {
              toast.error(
                response.messages?.join(", ") ||
                  "Failed to assign branches, but offer was created",
              );
            } else if (response.success) {
              toast.success("Branches assigned successfully!");
            } else {
              toast.error("Failed to assign branches, but offer was created");
            }
          } catch (error) {
            console.error("Branch assignment error:", error);
            toast.error("Failed to assign branches, but offer was created");
          }
        }

        updateStepStatus(3, true, false);
        toast.success("Offer creation completed successfully!");

        // Redirect to offers list
        setTimeout(() => {
          router.push(localizedOffersPath);
        }, 1500);
      }
    } catch (error: unknown) {
      console.error("Error in step:", error);

      // Handle API errors
      if (error && typeof error === "object" && "response" in error) {
        const apiError = error as {
          response?: { data?: { messages?: string[] } };
        };
        if (apiError.response?.data?.messages) {
          const errorMessage = apiError.response.data.messages.join(", ");
          toast.error(errorMessage);
        } else {
          toast.error("An unexpected error occurred. Please try again.");
        }
      } else if (error instanceof Error) {
        toast.error(error.message);
      } else {
        toast.error("An unexpected error occurred. Please try again.");
      }
    } finally {
      setIsLoading(false);
    }
  };

  const handlePrevious = () => {
    if (currentStep > 1) {
      clearErrors();
      updateStepStatus(currentStep, false, false);
      updateStepStatus(currentStep - 1, false, true);
      setCurrentStep(currentStep - 1);
    }
  };

  const handleBack = () => {
    router.push(localizedOffersPath);
  };

  const canProceed = () => {
    const result = currentStep === 1 ? isStepValid : true;
    console.log("🚀 canProceed called:", {
      currentStep,
      isStepValid,
      result,
      formData: currentStep === 1 ? formData : "not step 1",
    });
    return result;
  };

  const renderCurrentStep = () => {
    switch (currentStep) {
      case 1:
        return (
          <BasicInfoStep
            formData={formData}
            setFormData={setFormData}
            isLoading={isLoading}
            errors={errors}
            onValidate={handleStepValidation}
          />
        );
      case 2:
        return (
          <BannerUploadStep
            formData={formData}
            setFormData={setFormData}
            isLoading={isLoading}
          />
        );
      case 3:
        return (
          <BranchAssignmentStep
            formData={formData}
            setFormData={setFormData}
            isLoading={isLoading}
          />
        );
      default:
        return null;
    }
  };

  return (
    <div className="container mx-auto space-y-8 py-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <Button
              variant="ghost"
              size="sm"
              onClick={handleBack}
              className="flex items-center gap-2"
            >
              <ArrowLeft className="h-4 w-4" />
              Back to Offers
            </Button>
          </div>
          <h1 className="text-3xl font-bold">Create New Offer</h1>
          <p className="text-muted-foreground">
            Follow the steps below to create and configure your new offer
          </p>
        </div>
      </div>

      {/* Progress Steps */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          {steps.map((step, index) => (
            <div key={step.id} className="flex items-center">
              <div className="flex items-center">
                <div
                  className={`flex h-10 w-10 items-center justify-center rounded-full border-2 ${
                    step.isCompleted
                      ? "bg-primary border-primary text-primary-foreground"
                      : step.isActive
                        ? "border-primary text-primary"
                        : "border-muted-foreground text-muted-foreground"
                  }`}
                >
                  {step.isCompleted ? (
                    <Check className="h-5 w-5" />
                  ) : (
                    <span className="text-sm font-medium">{step.id}</span>
                  )}
                </div>
                <div className="ml-3">
                  <p
                    className={`text-sm font-medium ${
                      step.isActive ? "text-primary" : "text-muted-foreground"
                    }`}
                  >
                    {step.title}
                  </p>
                  <p className="text-muted-foreground text-xs">
                    {step.description}
                  </p>
                </div>
              </div>
              {index < steps.length - 1 && (
                <div className="bg-muted-foreground/20 mx-4 h-px flex-1" />
              )}
            </div>
          ))}
        </div>

        <Progress
          value={(currentStep / steps.length) * 100}
          className="w-full"
        />
      </div>

      {/* Step Content */}
      <Card>
        <CardHeader>
          <CardTitle>{steps[currentStep - 1]?.title}</CardTitle>
          <p className="text-muted-foreground">
            {steps[currentStep - 1]?.description}
          </p>
        </CardHeader>
        <CardContent className="space-y-6">{renderCurrentStep()}</CardContent>
      </Card>

      {/* Navigation */}
      <div className="flex items-center justify-between">
        <Button
          variant="outline"
          onClick={handlePrevious}
          disabled={currentStep === 1 || isLoading}
          className="flex items-center gap-2"
        >
          <ArrowLeft className="h-4 w-4" />
          Previous
        </Button>

        <div className="flex items-center gap-2">
          <Badge variant="secondary">
            Step {currentStep} of {steps.length}
          </Badge>
        </div>

        <Button
          onClick={handleNext}
          disabled={isLoading || (currentStep === 1 && !canProceed())}
          className="flex items-center gap-2"
        >
          {isLoading ? (
            "Processing..."
          ) : currentStep === steps.length ? (
            "Complete"
          ) : (
            <>
              Next
              <ArrowRight className="h-4 w-4" />
            </>
          )}
        </Button>
      </div>
    </div>
  );
}
