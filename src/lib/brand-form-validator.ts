import { BrandFormData } from "@/components/dashboard/sections/brands/create-brand-form";

export interface ValidationError {
  field: string;
  message: string;
}

export const validateBrandInfoStep = (
  data: Partial<BrandFormData>,
): ValidationError[] => {
  const errors: ValidationError[] = [];

  // Required fields for Brand Info
  if (!data.brandName?.trim()) {
    errors.push({ field: "brandName", message: "Brand name is required" });
  }

  if (!data.brandNameAr?.trim()) {
    errors.push({
      field: "brandNameAr",
      message: "Brand name (Arabic) is required",
    });
  }

  if (!data.displayName?.trim()) {
    errors.push({ field: "displayName", message: "Display name is required" });
  }

  if (!data.brandCategoryId || data.brandCategoryId === 0) {
    errors.push({ field: "brandCategoryId", message: "Category is required" });
  }

  if (!data.subCategoryIds || data.subCategoryIds.length === 0) {
    errors.push({
      field: "subCategoryIds",
      message: "At least one subcategory is required",
    });
  }

  return errors;
};

export const validateBusinessSetupStep = (
  data: Partial<BrandFormData>,
): ValidationError[] => {
  const errors: ValidationError[] = [];

  // Validate cashback settings
  if (data.enableCashBack) {
    if (!data.cashBackRate || data.cashBackRate <= 0) {
      errors.push({
        field: "cashBackRate",
        message: "Cashback rate must be greater than 0",
      });
    }
    if (data.cashBackRate && data.cashBackRate > 100) {
      errors.push({
        field: "cashBackRate",
        message: "Cashback rate cannot exceed 100%",
      });
    }
  }

  // Validate reward settings
  if (data.enableReward) {
    if (!data.rewardValue || data.rewardValue <= 0) {
      errors.push({
        field: "rewardValue",
        message: "Reward value must be greater than 0",
      });
    }
    if (!data.orderCountToEarnReward || data.orderCountToEarnReward <= 0) {
      errors.push({
        field: "orderCountToEarnReward",
        message: "Order count must be greater than 0",
      });
    }
  }

  // Validate commission
  if (!data.upzCommissionRate || data.upzCommissionRate < 0) {
    errors.push({
      field: "upzCommissionRate",
      message: "Commission rate is required",
    });
  }
  if (data.upzCommissionRate && data.upzCommissionRate > 100) {
    errors.push({
      field: "upzCommissionRate",
      message: "Commission rate cannot exceed 100%",
    });
  }

  return errors;
};

export const validateContactInfoStep = (
  data: Partial<BrandFormData>,
): ValidationError[] => {
  const errors: ValidationError[] = [];

  // Required fields for Contact Info
  if (!data.contactName?.trim()) {
    errors.push({ field: "contactName", message: "Contact name is required" });
  }

  if (!data.contactMobile?.trim()) {
    errors.push({
      field: "contactMobile",
      message: "Contact mobile is required",
    });
  } else if (!/^\+?\d{10,15}$/.test(data.contactMobile.replace(/\s/g, ""))) {
    errors.push({
      field: "contactMobile",
      message: "Please enter a valid mobile number",
    });
  }

  if (!data.contactEmail?.trim()) {
    errors.push({
      field: "contactEmail",
      message: "Contact email is required",
    });
  } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.contactEmail)) {
    errors.push({
      field: "contactEmail",
      message: "Please enter a valid email address",
    });
  }

  if (!data.country?.trim()) {
    errors.push({ field: "country", message: "Country is required" });
  }

  return errors;
};

export const getStepValidator = (step: number) => {
  switch (step) {
    case 1:
      return validateBrandInfoStep;
    case 2:
      return validateBusinessSetupStep;
    case 3:
      return validateContactInfoStep;
    default:
      return () => [];
  }
};
