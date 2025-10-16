/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import { useState } from "react";
import { useRouter, useParams } from "next/navigation";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { BrandInfoStep } from "./steps/brand-info-step";
import { BusinessSetupStep } from "./steps/business-setup-step";
import { ContactInfoStep } from "./steps/contact-info-step";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { toast } from "sonner";
import apiClient from "@/lib/axios";
import { handleApiError } from "@/lib/error-handler";
import { toDecimal } from "@/lib/utils";

export interface BrandFormData {
  // Brand Info
  brandName: string;
  brandNameAr: string;
  displayName: string;
  brandCategoryId: number;
  tagId?: number;
  subCategoryIds: number[];
  logo?: File;
  banner?: File;

  // Business Setup
  enableCashBack: boolean;
  cashBackRate: number;
  enableReward: boolean;
  rewardTypeId: number;
  rewardValue: number;
  upzCommissionRate: number;
  orderCountToEarnReward: number;
  contracts: File[];

  // Contact Info
  contactName: string;
  contactMobile: string;
  country: string;
  contactEmail: string;
}

const STEPS = [
  {
    id: 1,
    name: "Brand Information",
    description: "Basic brand details and images",
  },
  { id: 2, name: "Business Setup", description: "Configure business settings" },
  { id: 3, name: "Contact Information", description: "Add contact details" },
];

// Helper function to check API response for errors
const checkApiResponse = (response: any) => {
  if (response.data?.hasError === true) {
    const errorMessage = response.data?.messages?.[0] || "Operation failed";
    throw new Error(errorMessage);
  }
  return response;
};

export function CreateBrandForm() {
  const router = useRouter();
  const params = useParams();
  const locale = (params.locale as string) || "en";

  const [currentStep, setCurrentStep] = useState(1);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [brandId, setBrandId] = useState<string | null>(null);
  const [formData, setFormData] = useState<BrandFormData>({
    brandName: "",
    brandNameAr: "",
    displayName: "",
    brandCategoryId: 0,
    tagId: 0,
    subCategoryIds: [],
    enableCashBack: false,
    cashBackRate: 0,
    enableReward: false,
    rewardTypeId: 0,
    rewardValue: 0,
    upzCommissionRate: 0,
    orderCountToEarnReward: 0,
    contracts: [],
    contactName: "",
    contactMobile: "",
    country: "",
    contactEmail: "",
  });

  const updateFormData = (data: Partial<BrandFormData>) => {
    setFormData((prev) => ({ ...prev, ...data }));
  };

  const handleStep1Submit = async () => {
    try {
      // Submit brand info
      const brandInfoResponse = await apiClient.post("/brand", {
        brandName: formData.brandName,
        brandNameAr: formData.brandNameAr,
        displayName: formData.displayName,
        brandCategoryId: formData.brandCategoryId,
        // tagId: null,
        subCategoryIds: formData.subCategoryIds,
      });

      // Check for API errors
      checkApiResponse(brandInfoResponse);

      const newBrandId = brandInfoResponse.data.data?.brandId;
      if (!newBrandId) {
        throw new Error("Failed to create brand: No brand ID returned");
      }

      setBrandId(newBrandId);

      // Upload images if provided
      if (formData.logo || formData.banner) {
        try {
          const formDataImages = new FormData();
          if (formData.logo) formDataImages.append("logo", formData.logo);
          if (formData.banner) formDataImages.append("banner", formData.banner);

          const imageResponse = await apiClient.put(
            `/brand/upload-content-img/${newBrandId}`,
            formDataImages,
            { headers: { "Content-Type": "multipart/form-data" } },
          );

          checkApiResponse(imageResponse);
        } catch (imageError) {
          // If image upload fails, we should still have created the brand
          // but we need to inform the user
          console.error("Image upload failed:", imageError);
          toast.error(
            "Brand created but image upload failed. You can update images later.",
          );
          // Don't throw here - allow progression to next step
        }
      }

      return true;
    } catch (error) {
      console.error("Step 1 error:", error);
      if (error instanceof Error) {
        toast.error(error.message);
      } else {
        const errorResult = handleApiError(error);
        toast.error(errorResult.message);
      }
      return false;
    }
  };

  const handleStep2Submit = async () => {
    if (!brandId) {
      toast.error("Brand ID not found. Please try again.");
      return false;
    }

    try {
      // Submit business setup
      const businessResponse = await apiClient.put(
        `/brand/business-setup/${brandId}`,
        {
          enableCashBack: formData.enableCashBack,
          cashBackRate: toDecimal(formData.cashBackRate),
          enableReward: formData.enableReward,
          rewardTypeId: formData.rewardTypeId,
          rewardValue: toDecimal(formData.rewardValue),
          upzCommissionRate: toDecimal(formData.upzCommissionRate),
          orderCountToEarnReward: formData.orderCountToEarnReward,
        },
      );

      checkApiResponse(businessResponse);

      // Upload contracts if provided
      if (formData.contracts.length > 0) {
        try {
          const contractsFormData = new FormData();
          formData.contracts.forEach((file) => {
            contractsFormData.append("contracts", file);
          });

          const contractResponse = await apiClient.put(
            `/brand/upload-contract-docs/${brandId}`,
            contractsFormData,
            { headers: { "Content-Type": "multipart/form-data" } },
          );

          checkApiResponse(contractResponse);
        } catch (contractError) {
          console.error("Contract upload failed:", contractError);
          toast.error(
            "Business setup saved but contract upload failed. You can update contracts later.",
          );
        }
      }

      return true;
    } catch (error) {
      console.error("Step 2 error:", error);
      if (error instanceof Error) {
        toast.error(error.message);
      } else {
        const errorResult = handleApiError(error);
        toast.error(errorResult.message);
      }
      return false;
    }
  };

  const handleStep3Submit = async () => {
    if (!brandId) {
      toast.error("Brand ID not found. Please try again.");
      return false;
    }

    try {
      // Submit contact info
      const contactResponse = await apiClient.put(
        `/brand/contact-setting/${brandId}`,
        {
          contactName: formData.contactName,
          contactMobile: formData.contactMobile,
          country: formData.country,
          contactEmail: formData.contactEmail,
        },
      );

      checkApiResponse(contactResponse);

      // Toggle brand status to Active (code: 1)
      try {
        const statusResponse = await apiClient.put(
          `/brand/toggle-account-status/${brandId}`,
          null,
          {
            params: {
              status: 1, // Active status code
            },
          },
        );
        checkApiResponse(statusResponse);
      } catch (statusError) {
        console.error("Status toggle failed:", statusError);
        // Don't fail the whole process if status toggle fails
        toast.warning(
          "Brand created but status update failed. You can update it later.",
        );
      }

      toast.success("Brand created successfully!");
      router.push(`/${locale}/dashboard/brands`);
      return true;
    } catch (error) {
      console.error("Step 3 error:", error);
      if (error instanceof Error) {
        toast.error(error.message);
      } else {
        const errorResult = handleApiError(error);
        toast.error(errorResult.message);
      }
      return false;
    }
  };

  const handleNext = async () => {
    setIsSubmitting(true);

    try {
      let success = false;

      switch (currentStep) {
        case 1:
          success = await handleStep1Submit();
          break;
        case 2:
          success = await handleStep2Submit();
          break;
        case 3:
          success = await handleStep3Submit();
          return;
        default:
          toast.error("Invalid step");
          return;
      }

      // Only move to next step if current step was successful
      if (success) {
        setCurrentStep((prev) => prev + 1);
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleBack = () => {
    setCurrentStep((prev) => prev - 1);
  };

  const progress = (currentStep / STEPS.length) * 100;

  return (
    <div className="space-y-8">
      {/* Progress Bar */}
      <div className="space-y-2">
        <div className="flex justify-between text-sm">
          <span>
            Step {currentStep} of {STEPS.length}
          </span>
          <span>{STEPS[currentStep - 1].name}</span>
        </div>
        <Progress value={progress} className="h-2" />
      </div>

      {/* Step Indicators */}
      <div className="flex justify-between">
        {STEPS.map((step) => (
          <div
            key={step.id}
            className={`flex items-center ${
              step.id < STEPS.length ? "flex-1" : ""
            }`}
          >
            <div className="flex flex-col items-center">
              <div
                className={`flex h-10 w-10 items-center justify-center rounded-full border-2 ${
                  step.id <= currentStep
                    ? "bg-primary text-primary-foreground border-primary"
                    : "border-muted-foreground text-muted-foreground"
                }`}
              >
                {step.id}
              </div>
              <span className="mt-2 text-center text-xs">{step.name}</span>
            </div>
            {step.id < STEPS.length && (
              <div
                className={`mx-2 h-[2px] flex-1 ${
                  step.id < currentStep ? "bg-primary" : "bg-muted"
                }`}
              />
            )}
          </div>
        ))}
      </div>

      {/* Form Content */}
      <Card className="p-6">
        {currentStep === 1 && (
          <BrandInfoStep data={formData} onUpdate={updateFormData} />
        )}
        {currentStep === 2 && (
          <BusinessSetupStep data={formData} onUpdate={updateFormData} />
        )}
        {currentStep === 3 && (
          <ContactInfoStep data={formData} onUpdate={updateFormData} />
        )}
      </Card>

      {/* Navigation Buttons */}
      <div className="flex justify-between">
        <Button
          type="button"
          variant="outline"
          onClick={handleBack}
          disabled={currentStep === 1 || isSubmitting}
        >
          <ChevronLeft className="mr-2 h-4 w-4" />
          Previous
        </Button>

        <Button type="button" onClick={handleNext} disabled={isSubmitting}>
          {isSubmitting ? (
            "Saving..."
          ) : currentStep === STEPS.length ? (
            "Complete"
          ) : (
            <>
              Next
              <ChevronRight className="ml-2 h-4 w-4" />
            </>
          )}
        </Button>
      </div>
    </div>
  );
}
