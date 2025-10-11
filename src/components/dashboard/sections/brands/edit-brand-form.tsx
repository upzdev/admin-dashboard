/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import { useState, useEffect } from "react";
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
import { ValidationError } from "@/lib/brand-form-validator";
import { toDecimal, toPercentage } from "@/lib/utils";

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

interface EditBrandFormProps {
  brandId: string;
}

export default function EditBrandForm({ brandId }: EditBrandFormProps) {
  const router = useRouter();
  const { locale } = useParams();
  const [currentStep, setCurrentStep] = useState(1);
  const [isLoading, setIsLoading] = useState(false);
  const [isLoadingData, setIsLoadingData] = useState(true);
  const [validationErrors, setValidationErrors] = useState<ValidationError[]>(
    [],
  );

  // Store original data from API
  const [originalData, setOriginalData] = useState<any>(null);

  // Initialize with empty form data
  const [formData, setFormData] = useState<BrandFormData>({
    brandName: "",
    brandNameAr: "",
    displayName: "",
    brandCategoryId: 0,
    tagId: 1,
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

  // Fetch brand data on mount
  useEffect(() => {
    fetchBrandData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [brandId]);

  const fetchBrandData = async () => {
    try {
      // Fetch brand basic info
      const brandResponse = await apiClient.get(`/brand/brand-info/${brandId}`);

      // Fetch business info
      const businessResponse = await apiClient.get(
        `/brand/business-setup/${brandId}`,
      );

      // Fetch contact info
      const contactResponse = await apiClient.get(
        `/brand/contact-info/${brandId}`,
      );

      if (brandResponse.data?.data) {
        const brand = brandResponse.data.data;
        const businessInfo = businessResponse.data?.data || {};
        const contactInfo = contactResponse.data?.data || {};

        setOriginalData({
          brand: brand,
          businessInfo: businessInfo,
          contactInfo: contactInfo,
        });

        // Map API data to form data with proper fallbacks
        setFormData({
          // Brand Info
          brandName: brand.brandName || "",
          brandNameAr: brand.brandNameAr || "",
          displayName: brand.displayName || "",
          brandCategoryId: brand.category?.id || 0,
          tagId: brand.tagId || 1,
          subCategoryIds: brand.subCategories?.map((sub: any) => sub.id) || [],

          // Business Setup
          enableCashBack: businessInfo.isCashBackEnabled || false,
          cashBackRate: toPercentage(businessInfo.cashBackRate),
          enableReward: businessInfo.isRewardEnabled || false,
          rewardTypeId: businessInfo.rewardType?.id || 0,
          rewardValue: toPercentage(businessInfo.rewardValue),
          upzCommissionRate: toPercentage(businessInfo.upzCommissionRate),
          orderCountToEarnReward: businessInfo.orderCountToEarnReward || 0,
          contracts: [],

          // Contact Info
          contactName: contactInfo.contactName || "",
          contactMobile: contactInfo.contactMobile || "",
          country: contactInfo.country || "",
          contactEmail: contactInfo.contactEmail || "",
        });
      }
    } catch (error) {
      handleApiError(error);
      toast.error("Failed to load brand data");
    } finally {
      setIsLoadingData(false);
    }
  };

  const updateFormData = (data: Partial<BrandFormData>) => {
    setFormData((prev) => ({ ...prev, ...data }));
    setValidationErrors([]);
  };

  const validateCurrentStep = () => {
    return true;
  };

  const saveCurrentStep = async () => {
    if (!validateCurrentStep()) return false;

    setIsLoading(true);

    try {
      if (currentStep === 1) {
        // Update brand basic info
        const response = await apiClient.put(`/brand/${brandId}`, {
          brandName: formData.brandName,
          brandNameAr: formData.brandNameAr,
          displayName: formData.displayName,
          brandCategoryId: formData.brandCategoryId,
          tagId: formData.tagId || 1,
          subCategoryIds: formData.subCategoryIds,
        });

        if (response.data?.hasError === true) {
          throw new Error(
            response.data.messages?.[0] || "Failed to update brand info",
          );
        }

        // Update logo if changed
        if (formData.logo) {
          const logoFormData = new FormData();
          logoFormData.append("file", formData.logo);

          const logoResponse = await apiClient.put(
            `/brand/upload-logo/${brandId}`,
            logoFormData,
            {
              headers: { "Content-Type": "multipart/form-data" },
            },
          );

          if (logoResponse.data?.hasError === true) {
            throw new Error(
              logoResponse.data.messages?.[0] || "Failed to update logo",
            );
          }
        }

        // Update banner if changed
        if (formData.banner) {
          const bannerFormData = new FormData();
          bannerFormData.append("file", formData.banner);

          const bannerResponse = await apiClient.put(
            `/brand/upload-content-img/${brandId}`,
            bannerFormData,
            {
              headers: { "Content-Type": "multipart/form-data" },
            },
          );

          if (bannerResponse.data?.hasError === true) {
            throw new Error(
              bannerResponse.data.messages?.[0] || "Failed to update banner",
            );
          }
        }
      } else if (currentStep === 2) {
        // Update business setup
        const response = await apiClient.put(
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

        if (response.data?.hasError === true) {
          throw new Error(
            response.data.messages?.[0] || "Failed to update business setup",
          );
        }

        // Update contracts if any new ones
        if (formData.contracts.length > 0) {
          const contractsFormData = new FormData();
          formData.contracts.forEach((contract) => {
            contractsFormData.append("contracts", contract);
          });

          const contractsResponse = await apiClient.put(
            `/brand/upload-contract-docs/${brandId}`,
            contractsFormData,
            {
              headers: { "Content-Type": "multipart/form-data" },
            },
          );

          if (contractsResponse.data?.hasError === true) {
            throw new Error(
              contractsResponse.data.messages?.[0] ||
                "Failed to update contracts",
            );
          }
        }
      } else if (currentStep === 3) {
        // Update contact info
        const response = await apiClient.put(
          `/brand/contact-setting/${brandId}`,
          {
            contactName: formData.contactName,
            contactMobile: formData.contactMobile,
            country: formData.country,
            contactEmail: formData.contactEmail,
          },
        );

        if (response.data?.hasError === true) {
          throw new Error(
            response.data.messages?.[0] || "Failed to update contact info",
          );
        }
      }

      toast.success(`Step ${currentStep} updated successfully`);
      return true;
    } catch (error: any) {
      const errorMessage =
        error.response?.data?.messages?.[0] ||
        error.message ||
        "Failed to update brand";
      toast.error(errorMessage);
      return false;
    } finally {
      setIsLoading(false);
    }
  };

  const handleNext = async () => {
    const saved = await saveCurrentStep();
    if (saved && currentStep < STEPS.length) {
      setCurrentStep(currentStep + 1);
    }
  };

  const handlePrevious = () => {
    if (currentStep > 1) {
      setCurrentStep(currentStep - 1);
    }
  };

  const handleComplete = async () => {
    const saved = await saveCurrentStep();
    if (saved) {
      toast.success("Brand updated successfully!");
      router.push(`/${locale}/dashboard/brands/${brandId}`);
    }
  };

  const handleCancel = () => {
    router.push(`/${locale}/dashboard/brands/${brandId}`);
  };

  if (isLoadingData) {
    return (
      <div className="flex min-h-[400px] items-center justify-center">
        <div className="text-center">
          <div className="border-primary mx-auto h-12 w-12 animate-spin rounded-full border-b-2"></div>
          <p className="text-muted-foreground mt-4 text-sm">
            Loading brand data...
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">Edit Brand: {formData.brandName}</h1>
        <Button variant="outline" onClick={handleCancel}>
          Cancel
        </Button>
      </div>

      <Progress value={(currentStep / STEPS.length) * 100} className="h-2" />

      <Card className="p-6">
        <div className="mb-6">
          <h2 className="text-xl font-semibold">
            {STEPS[currentStep - 1].name}
          </h2>
          <p className="text-muted-foreground text-sm">
            {STEPS[currentStep - 1].description}
          </p>
        </div>

        <div className="mt-6">
          {currentStep === 1 && (
            <BrandInfoStep
              data={formData}
              onUpdate={updateFormData}
              errors={validationErrors}
              isEdit={true}
              existingLogoUrl={originalData?.brand?.brandLogoUrl}
              existingBannerUrl={originalData?.brand?.brandBannerUrl}
            />
          )}

          {currentStep === 2 && (
            <BusinessSetupStep
              data={formData}
              onUpdate={updateFormData}
              errors={validationErrors}
              isEdit={true}
              existingContracts={originalData?.businessInfo?.contractDocuments}
            />
          )}

          {currentStep === 3 && (
            <ContactInfoStep
              data={formData}
              onUpdate={updateFormData}
              errors={validationErrors}
              isEdit={true}
            />
          )}
        </div>

        <div className="mt-8 flex justify-between">
          <Button
            variant="outline"
            onClick={handlePrevious}
            disabled={currentStep === 1 || isLoading}
          >
            <ChevronLeft className="mr-2 h-4 w-4" />
            Previous
          </Button>

          {currentStep < STEPS.length ? (
            <Button onClick={handleNext} disabled={isLoading}>
              {isLoading ? "Saving..." : "Save & Continue"}
              <ChevronRight className="ml-2 h-4 w-4" />
            </Button>
          ) : (
            <Button onClick={handleComplete} disabled={isLoading}>
              {isLoading ? "Updating..." : "Complete Update"}
            </Button>
          )}
        </div>
      </Card>
    </div>
  );
}
