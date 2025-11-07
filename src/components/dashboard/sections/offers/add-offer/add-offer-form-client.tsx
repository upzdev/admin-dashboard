"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useLocale } from "@/hooks/use-locale";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { OfferFormData } from "@/types/offer";
import { BasicInfoStepNew } from "./steps/basic-info-step-new";
import { BannerUploadStep } from "./banner-upload-step";
import { BranchAssignmentStep } from "./branch-assignment-step";
import { uploadOfferBanner, assignBranches } from "@/services/offer-service";
import apiClient from "@/lib/axios";
import { toast } from "sonner";

const STEPS = [
  {
    id: 1,
    title: "Basic Information",
    description: "Offer details and settings",
  },
  {
    id: 2,
    title: "Banner Upload",
    description: "Upload offer banner (optional)",
  },
  {
    id: 3,
    title: "Branch Assignment",
    description: "Select branches for this offer",
  },
];

export function AddOfferFormClient() {
  const router = useRouter();
  const locale = useLocale();
  const [currentStep, setCurrentStep] = useState(1);
  const [isLoading, setIsLoading] = useState(false);
  const [isStepValid, setIsStepValid] = useState(false);
  const [stepValidationTrigger, setStepValidationTrigger] = useState<
    (() => boolean) | null
  >(null);

  const [formData, setFormData] = useState<OfferFormData>({
    offerName: "",
    offerDesc: "",
    offerTypeId: 0,
    brandId: "",
    expiry: "",
    target: 0,
    voucherCount: 0,
    selectedBranchIds: [],
    status: 1,
  });

  const handleStepValidation = (
    isValid: boolean,
    validationTrigger?: () => boolean,
  ) => {
    console.log("🎯 Step validation:", { currentStep, isValid });
    setIsStepValid(isValid);
    if (validationTrigger) {
      setStepValidationTrigger(() => validationTrigger);
    }
  };

  const canProceed = () => {
    if (currentStep === 1) {
      return isStepValid;
    }
    return true; // Steps 2 and 3 are optional for now
  };

  const handleNext = async () => {
    // For step 1, trigger validation with error display before checking if we can proceed
    if (currentStep === 1 && stepValidationTrigger) {
      // Trigger validation with error display
      const isValid = stepValidationTrigger();
      if (!isValid) {
        return; // Don't proceed if validation fails
      }
    }

    if (!canProceed()) return;

    if (currentStep === 1) {
      // Create offer when moving from step 1 to step 2
      setIsLoading(true);
      try {
        console.log("🚀 Creating offer with data:", formData);

        // Transform formData to match API payload structure
        const payload = {
          offerId: 0,
          offerName: formData.offerName,
          offerDesc: formData.offerDesc,
          offerTypeId: formData.offerTypeId,
          expiry: formData.expiry,
          target: formData.target,
          status: formData.status,
          voucherCount: formData.voucherCount,
          brandId: formData.brandId,
        };

        console.log("📤 API Payload:", payload);

        const response = await apiClient.post("/offer/add-offers", payload);

        console.log("📥 API Response:", response.data);

        // Check for API errors in response
        if (response.data.hasError || !response.data.success) {
          const errorMessages = response.data.messages || [
            "Unknown error occurred",
          ];
          console.error("❌ API returned error:", errorMessages);
          toast.error(`Failed to create offer: ${errorMessages.join(", ")}`);
          return; // Don't proceed to next step
        }

        console.log("✅ Offer created successfully:", response.data);
        toast.success("Offer created successfully!");

        // Store the offerId and brandId from the response for subsequent steps
        const offerData = response.data.data;
        setFormData((prev) => ({
          ...prev,
          offerId: offerData.id,
          brandId: offerData.brandId, // Update with the actual brandId from response
        }));

        console.log("💾 Stored offer data:", {
          offerId: offerData.id,
          brandId: offerData.brandId,
        });

        // Move to next step only if no errors
        setCurrentStep(currentStep + 1);
        setIsStepValid(false); // Reset validation for next step
      } catch (error: unknown) {
        console.error("❌ Error creating offer:", error);

        // Handle different types of errors
        if (error && typeof error === "object" && "response" in error) {
          const apiError = error as {
            response?: { data?: { message?: string; messages?: string[] } };
          };
          if (apiError.response?.data?.message) {
            toast.error(
              `Failed to create offer: ${apiError.response.data.message}`,
            );
          } else if (apiError.response?.data?.messages?.length) {
            toast.error(
              `Failed to create offer: ${apiError.response.data.messages.join(", ")}`,
            );
          } else {
            toast.error("Failed to create offer. Please try again.");
          }
        } else if (error instanceof Error) {
          toast.error(`Failed to create offer: ${error.message}`);
        } else {
          toast.error("Failed to create offer. Please try again.");
        }
      } finally {
        setIsLoading(false);
      }
    } else if (currentStep === 2) {
      // Handle banner upload when moving from step 2 to step 3
      setIsLoading(true);
      try {
        // Check if user uploaded a banner
        if (formData.banner && formData.offerId) {
          console.log("🖼️ Uploading banner for offer:", formData.offerId);

          const bannerResponse = await uploadOfferBanner(
            formData.offerId,
            formData.banner,
          );

          console.log("📥 Banner Upload Response:", bannerResponse);

          // Check for API errors in banner upload response
          if (bannerResponse.hasError || !bannerResponse.success) {
            const errorMessages = bannerResponse.messages || [
              "Unknown error occurred",
            ];
            console.error(
              "❌ Banner upload API returned error:",
              errorMessages,
            );
            toast.error(`Failed to upload banner: ${errorMessages.join(", ")}`);
            return; // Don't proceed to next step
          }

          console.log("✅ Banner uploaded successfully:", bannerResponse.data);
          toast.success("Banner uploaded successfully!");
        } else {
          console.log("⏭️ Skipping banner upload - no banner selected");
          toast.info("Skipped banner upload");
        }

        // Move to next step
        setCurrentStep(currentStep + 1);
        setIsStepValid(false); // Reset validation for next step
      } catch (error: unknown) {
        console.error("❌ Error uploading banner:", error);

        // Handle different types of errors
        if (error && typeof error === "object" && "response" in error) {
          const apiError = error as {
            response?: { data?: { message?: string; messages?: string[] } };
          };
          if (apiError.response?.data?.message) {
            toast.error(
              `Failed to upload banner: ${apiError.response.data.message}`,
            );
          } else if (apiError.response?.data?.messages?.length) {
            toast.error(
              `Failed to upload banner: ${apiError.response.data.messages.join(", ")}`,
            );
          } else {
            toast.error("Failed to upload banner. Please try again.");
          }
        } else if (error instanceof Error) {
          toast.error(`Failed to upload banner: ${error.message}`);
        } else {
          toast.error("Failed to upload banner. Please try again.");
        }
      } finally {
        setIsLoading(false);
      }
    } else if (currentStep === 3) {
      // This is now the final step - handle finish logic
      await handleFinish();
    } else if (currentStep < STEPS.length) {
      // For other steps, just move to next step
      setCurrentStep(currentStep + 1);
      setIsStepValid(false); // Reset validation for next step
    }
  };

  const handleFinish = async () => {
    setIsLoading(true);
    try {
      // Check if user selected branches and we have offerId
      if (formData.selectedBranchIds.length > 0 && formData.offerId) {
        console.log(
          "🏢 Assigning branches to offer:",
          formData.offerId,
          formData.selectedBranchIds,
        );

        const assignResponse = await assignBranches(
          formData.offerId,
          formData.selectedBranchIds,
        );

        console.log("📥 Branch Assignment Response:", assignResponse);

        // Check for API errors in branch assignment response
        if (assignResponse.hasError || !assignResponse.success) {
          const errorMessages = assignResponse.messages || [
            "Unknown error occurred",
          ];
          console.error(
            "❌ Branch assignment API returned error:",
            errorMessages,
          );
          toast.error(`Failed to assign branches: ${errorMessages.join(", ")}`);
          return; // Don't redirect on error
        }

        console.log("✅ Branches assigned successfully");
        toast.success(
          `Successfully assigned ${formData.selectedBranchIds.length} branch${formData.selectedBranchIds.length !== 1 ? "es" : ""} to the offer!`,
        );
      } else {
        console.log("⏭️ Skipping branch assignment - no branches selected");
        toast.success("Offer created successfully!");
      }

      // Redirect to offers table
      console.log("🔄 Redirecting to offers table...");
      router.push(`/${locale}/dashboard/offers`);
    } catch (error: unknown) {
      console.error("❌ Error in finish process:", error);

      // Handle different types of errors
      if (error && typeof error === "object" && "response" in error) {
        const apiError = error as {
          response?: { data?: { message?: string; messages?: string[] } };
        };
        if (apiError.response?.data?.message) {
          toast.error(
            `Failed to complete offer: ${apiError.response.data.message}`,
          );
        } else if (apiError.response?.data?.messages?.length) {
          toast.error(
            `Failed to complete offer: ${apiError.response.data.messages.join(", ")}`,
          );
        } else {
          toast.error("Failed to complete offer. Please try again.");
        }
      } else if (error instanceof Error) {
        toast.error(`Failed to complete offer: ${error.message}`);
      } else {
        toast.error("Failed to complete offer. Please try again.");
      }
    } finally {
      setIsLoading(false);
    }
  };

  const handlePrevious = () => {
    if (currentStep > 1) {
      setCurrentStep(currentStep - 1);
      setIsStepValid(true); // Previous steps are assumed valid
    }
  };

  const handleSubmit = async () => {
    setIsLoading(true);
    try {
      // TODO: Implement API call
      console.log("Submitting offer:", formData);
      // await createOffer(formData);
    } catch (error) {
      console.error("Error creating offer:", error);
    } finally {
      setIsLoading(false);
    }
  };

  const renderCurrentStep = () => {
    switch (currentStep) {
      case 1:
        return (
          <BasicInfoStepNew
            formData={formData}
            setFormData={setFormData}
            isLoading={isLoading}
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
    <div className="mx-auto max-w-4xl space-y-6">
      {/* Step Indicator */}
      <div className="flex items-center justify-between">
        {STEPS.map((step, index) => (
          <div key={step.id} className="flex items-center">
            <div className="flex items-center space-x-2">
              <Badge
                variant={
                  currentStep === step.id
                    ? "default"
                    : currentStep > step.id
                      ? "secondary"
                      : "outline"
                }
                className="flex h-8 w-8 items-center justify-center rounded-full"
              >
                {step.id}
              </Badge>
              <div className="hidden sm:block">
                <p className="text-sm font-medium">{step.title}</p>
                <p className="text-muted-foreground text-xs">
                  {step.description}
                </p>
              </div>
            </div>
            {index < STEPS.length - 1 && (
              <div className="bg-border mx-4 h-px w-12" />
            )}
          </div>
        ))}
      </div>

      {/* Form Content */}
      <Card>
        <CardHeader>
          <CardTitle>
            Step {currentStep}: {STEPS[currentStep - 1]?.title}
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-6">
          {renderCurrentStep()}

          {/* Navigation Buttons */}
          <div className="flex justify-between border-t pt-6">
            <Button
              type="button"
              variant="outline"
              onClick={handlePrevious}
              disabled={currentStep === 1}
            >
              <ChevronLeft className="mr-2 h-4 w-4" />
              Previous
            </Button>

            {currentStep < STEPS.length ? (
              <Button
                type="button"
                onClick={handleNext}
                disabled={isLoading || !canProceed()}
              >
                {isLoading && currentStep === 1
                  ? "Creating Offer..."
                  : isLoading && currentStep === 2
                    ? "Uploading Banner..."
                    : "Next"}
                <ChevronRight className="ml-2 h-4 w-4" />
              </Button>
            ) : (
              <Button type="button" onClick={handleNext} disabled={isLoading}>
                {isLoading ? "Finishing..." : "Finish"}
              </Button>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
