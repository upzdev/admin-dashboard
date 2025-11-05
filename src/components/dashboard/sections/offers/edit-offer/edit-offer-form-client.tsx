"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { useLocale } from "@/hooks/use-locale";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { OfferFormData, ApiOfferItem } from "@/types/offer";
import { BasicInfoStepNew } from "../add-offer/steps/basic-info-step-new";
import { BannerUploadStep } from "../add-offer/banner-upload-step";
import { BranchAssignmentStep } from "../add-offer/branch-assignment-step";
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

interface EditOfferFormClientProps {
  offerId: string;
}

export function EditOfferFormClient({ offerId }: EditOfferFormClientProps) {
  const router = useRouter();
  const locale = useLocale();
  const [currentStep, setCurrentStep] = useState(1);
  const [isLoading, setIsLoading] = useState(false);
  const [isStepValid, setIsStepValid] = useState(false);
  const [stepValidationTrigger, setStepValidationTrigger] = useState<
    (() => boolean) | null
  >(null);
  const [isLoadingOffer, setIsLoadingOffer] = useState(true);
  const [existingBannerUrl, setExistingBannerUrl] = useState<
    string | undefined
  >(); // Store existing banner URL
  const [existingBrandName, setExistingBrandName] = useState<string>("");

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
    offerId: parseInt(offerId),
  });

  // Load existing offer data
  useEffect(() => {
    const loadOfferData = async () => {
      try {
        setIsLoadingOffer(true);
        const response = await apiClient.get("/offer/fetchAll");

        if (response.data.hasError) {
          toast.error("Failed to load offer data");
          router.push(`/${locale}/dashboard/offers`);
          return;
        }

        // Find the specific offer by ID
        const offers: ApiOfferItem[] = response.data.data;
        const offerData = offers.find(
          (offer: ApiOfferItem) => offer.id === parseInt(offerId),
        );

        if (!offerData) {
          toast.error("Offer not found");
          router.push(`/${locale}/dashboard/offers`);
          return;
        }

        // Map the API response to form data structure
        setFormData({
          offerName: offerData.name || "",
          offerDesc: offerData.offerTitle || "",
          offerTypeId: 1, // Default since API doesn't return this
          brandId: offerData.brand || "",
          expiry: offerData.expiry ? offerData.expiry.split("T")[0] : "",
          target: offerData.target === "All" ? 0 : 1,
          voucherCount: offerData.remainingCount || 0,
          selectedBranchIds: [], // Will be loaded separately if needed
          status: offerData.status === "Active" ? 1 : 0,
          offerId: parseInt(offerId),
          // Don't set banner from URL - let user upload new one if needed
        });

        // Store existing banner URL separately
        setExistingBannerUrl(offerData.bannerUrl);

        // Store brand name for step 3
        if (offerData.brand) {
          setExistingBrandName(offerData.brand);
        }
      } catch (error) {
        console.error("Error loading offer data:", error);
        toast.error("Failed to load offer data");
        router.push(`/${locale}/dashboard/offers`);
      } finally {
        setIsLoadingOffer(false);
      }
    };

    loadOfferData();
  }, [offerId, router, locale]);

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
      // Update offer when moving from step 1 to step 2
      setIsLoading(true);
      try {
        console.log("🚀 Updating offer with data:", formData);

        // Transform formData to match API payload structure
        const payload = {
          offerId: parseInt(offerId),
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

        const response = await apiClient.put("/offer/edit-offers", payload);

        console.log("📥 API Response:", response.data);

        // Check for API errors in response
        if (response.data.hasError || !response.data.success) {
          const errorMessages = response.data.messages || [
            "Unknown error occurred",
          ];
          console.error("❌ API returned error:", errorMessages);
          toast.error(`Failed to update offer: ${errorMessages.join(", ")}`);
          return; // Don't proceed to next step
        }

        console.log("✅ Offer updated successfully:", response.data);
        toast.success("Offer updated successfully!");

        // Move to next step only if no errors
        setCurrentStep(currentStep + 1);
        setIsStepValid(false); // Reset validation for next step
      } catch (error: unknown) {
        console.error("❌ Error updating offer:", error);

        // Handle different types of errors
        if (error && typeof error === "object" && "response" in error) {
          const axiosError = error as {
            response?: {
              data?: { messages?: string[] | string; message?: string };
            };
          };
          if (axiosError.response?.data?.messages) {
            const errorMessages = Array.isArray(
              axiosError.response.data.messages,
            )
              ? axiosError.response.data.messages
              : [axiosError.response.data.messages];
            toast.error(`Failed to update offer: ${errorMessages.join(", ")}`);
          } else if (axiosError.response?.data?.message) {
            toast.error(
              `Failed to update offer: ${axiosError.response.data.message}`,
            );
          } else {
            toast.error("Failed to update offer. Please try again.");
          }
        } else if (error instanceof Error) {
          toast.error(`Failed to update offer: ${error.message}`);
        } else {
          toast.error("Failed to update offer. Please try again.");
        }

        return; // Don't proceed to next step on error
      } finally {
        setIsLoading(false);
      }
    } else if (currentStep === 2) {
      // Handle banner upload if needed
      if (formData.banner) {
        setIsLoading(true);
        try {
          await uploadOfferBanner(formData.offerId!, formData.banner);
          toast.success("Banner uploaded successfully!");
        } catch (error) {
          console.error("Error uploading banner:", error);
          toast.error("Failed to upload banner");
          return;
        } finally {
          setIsLoading(false);
        }
      }
      setCurrentStep(currentStep + 1);
    } else if (currentStep === 3) {
      // Handle branch assignment
      if (formData.selectedBranchIds.length > 0) {
        setIsLoading(true);
        try {
          await assignBranches(formData.offerId!, formData.selectedBranchIds);
          toast.success("Branches assigned successfully!");
        } catch (error) {
          console.error("Error assigning branches:", error);
          toast.error("Failed to assign branches");
          return;
        } finally {
          setIsLoading(false);
        }
      }

      // Redirect to offers list after completion
      toast.success("Offer updated successfully!");
      router.push(`/${locale}/dashboard/offers`);
    }
  };

  const handlePrevious = () => {
    if (currentStep > 1) {
      setCurrentStep(currentStep - 1);
      setIsStepValid(true); // Previous steps are assumed valid
    }
  };

  const renderCurrentStep = () => {
    switch (currentStep) {
      case 1:
        return (
          <BasicInfoStepNew
            formData={formData}
            setFormData={setFormData}
            isLoading={isLoading || isLoadingOffer}
            onValidate={handleStepValidation}
          />
        );
      case 2:
        return (
          <BannerUploadStep
            formData={formData}
            setFormData={setFormData}
            isLoading={isLoading}
            existingBannerUrl={existingBannerUrl}
          />
        );
      case 3:
        return (
          <BranchAssignmentStep
            formData={formData}
            setFormData={setFormData}
            isLoading={isLoading}
            existingBrandName={existingBrandName}
          />
        );
      default:
        return null;
    }
  };

  if (isLoadingOffer) {
    return (
      <div className="flex min-h-[400px] items-center justify-center">
        <div className="text-center">
          <div className="border-primary mx-auto mb-4 h-8 w-8 animate-spin rounded-full border-b-2"></div>
          <p className="text-muted-foreground">Loading offer data...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      {/* Progress Steps */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="text-lg">Edit Offer Progress</CardTitle>
              <p className="text-muted-foreground text-sm">
                Step {currentStep} of {STEPS.length}
              </p>
            </div>
            <Badge variant="outline">
              {Math.round((currentStep / STEPS.length) * 100)}% Complete
            </Badge>
          </div>
        </CardHeader>
        <CardContent>
          <div className="flex items-center space-x-4">
            {STEPS.map((step, index) => (
              <div key={step.id} className="flex items-center space-x-2">
                <div
                  className={`flex h-8 w-8 items-center justify-center rounded-full text-sm font-medium ${
                    currentStep >= step.id
                      ? "bg-primary text-primary-foreground"
                      : "bg-muted text-muted-foreground"
                  }`}
                >
                  {step.id}
                </div>
                <div className="hidden sm:block">
                  <p className="text-sm font-medium">{step.title}</p>
                  <p className="text-muted-foreground text-xs">
                    {step.description}
                  </p>
                </div>
                {index < STEPS.length - 1 && (
                  <div className="bg-border hidden h-px w-8 sm:block" />
                )}
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Current Step Content */}
      <Card>
        <CardContent className="p-6">{renderCurrentStep()}</CardContent>
      </Card>

      {/* Navigation */}
      <div className="flex justify-between">
        <Button
          variant="outline"
          onClick={handlePrevious}
          disabled={currentStep === 1 || isLoading}
        >
          <ChevronLeft className="mr-2 h-4 w-4" />
          Previous
        </Button>

        <Button onClick={handleNext} disabled={!canProceed() || isLoading}>
          {isLoading ? (
            <>
              <div className="mr-2 h-4 w-4 animate-spin rounded-full border-b-2 border-white" />
              {currentStep === 1 ? "Updating..." : "Processing..."}
            </>
          ) : (
            <>
              {currentStep === STEPS.length ? "Complete" : "Next"}
              {currentStep < STEPS.length && (
                <ChevronRight className="ml-2 h-4 w-4" />
              )}
            </>
          )}
        </Button>
      </div>
    </div>
  );
}
