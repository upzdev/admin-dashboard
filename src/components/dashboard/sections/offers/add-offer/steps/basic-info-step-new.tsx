"use client";

import { useEffect, useState, useCallback } from "react";
import { useQuery } from "@tanstack/react-query";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { CalendarIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { format } from "date-fns";
import { cn } from "@/lib/utils";
import {
  OfferFormData,
  OfferStatusItem,
  OfferStatusesApiResponse,
} from "@/types/offer";
import { Brand } from "@/types/brand";
import apiClient from "@/lib/axios";

interface FieldErrors {
  offerName?: string;
  offerDesc?: string;
  offerTypeId?: string;
  brandId?: string;
  expiry?: string;
  target?: string;
  voucherCount?: string;
  status?: string;
}

interface TargetOption {
  name: string;
  code: number;
}

interface TargetOptionsResponse {
  data: TargetOption[];
  timestamp: string;
  success: boolean;
  hasError: boolean;
  messages: string[];
  code: number;
  paginated: boolean;
}

interface OfferType {
  id: number;
  titleEn: string;
  titleAr: string | null;
  emoji: string | null;
  status: boolean;
}

interface OfferTypesResponse {
  data: OfferType[];
  timestamp: string;
  success: boolean;
  hasError: boolean;
  messages: string[];
  code: number;
  paginated: boolean;
}

interface BasicInfoStepNewProps {
  formData: OfferFormData;
  setFormData: (
    data: OfferFormData | ((prev: OfferFormData) => OfferFormData),
  ) => void;
  isLoading: boolean;
  onValidate?: (isValid: boolean, validationTrigger?: () => boolean) => void;
}

export function BasicInfoStepNew({
  formData,
  setFormData,
  isLoading,
  onValidate,
}: BasicInfoStepNewProps) {
  // Error state for individual fields
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
  // Track whether validation errors should be shown
  const [showValidationErrors, setShowValidationErrors] = useState(false);

  // Debounced validation
  const debouncedValidate = useCallback(
    (() => {
      let timeoutId: NodeJS.Timeout;
      return () => {
        clearTimeout(timeoutId);
        timeoutId = setTimeout(() => {
          validateForm();
        }, 500); // 500ms delay
      };
    })(),
    [formData],
  );

  // Fetch offer types
  const { data: offerTypesResponse, isLoading: offerTypesLoading } = useQuery({
    queryKey: ["offer-types"],
    queryFn: async () => {
      const response =
        await apiClient.get<OfferTypesResponse>("/cms/offer-type");
      if (response.data.hasError) {
        throw new Error(
          response.data.messages?.join(", ") || "Failed to fetch offer types",
        );
      }
      return response.data;
    },
  });

  // Fetch brands
  const { data: brandsResponse, isLoading: brandsLoading } = useQuery({
    queryKey: ["brands"],
    queryFn: async () => {
      const response = await apiClient.get("/brand/list");
      return response.data;
    },
  });

  // Fetch target options
  const { data: targetOptionsResponse, isLoading: targetOptionsLoading } =
    useQuery({
      queryKey: ["target-options"],
      queryFn: async () => {
        const response =
          await apiClient.get<TargetOptionsResponse>("/settings/target");

        if (response.data.hasError) {
          throw new Error(
            response.data.messages?.join(", ") ||
              "Failed to fetch target options",
          );
        }

        return response.data;
      },
    });

  // Fetch offer statuses
  const { data: offerStatusesResponse, isLoading: offerStatusesLoading } =
    useQuery({
      queryKey: ["offer-statuses"],
      queryFn: async () => {
        const response = await apiClient.get<OfferStatusesApiResponse>(
          "/settings/offer-statuses",
        );

        if (response.data.hasError) {
          throw new Error(
            response.data.messages?.join(", ") ||
              "Failed to fetch offer statuses",
          );
        }

        return response.data;
      },
    });

  const handleInputChange = (
    field: keyof OfferFormData,
    value: string | number,
  ) => {
    setFormData((prev) => ({
      ...prev,
      [field]: value,
    }));
  };

  const handleDateSelect = (date: Date | undefined) => {
    if (date) {
      handleInputChange("expiry", format(date, "yyyy-MM-dd"));
    }
  };

  // Validation function that triggers error display
  const validateFormWithErrors = () => {
    return validateForm(true);
  };

  // Validation function
  const validateForm = (shouldShowErrors = false) => {
    const errors: string[] = [];
    const newFieldErrors: FieldErrors = {};

    // Validate offer name
    if (!formData.offerName.trim()) {
      const error = "Offer name is required";
      errors.push(error);
      newFieldErrors.offerName = error;
    } else if (formData.offerName.length < 3) {
      const error = "Offer name must be at least 3 characters";
      errors.push(error);
      newFieldErrors.offerName = error;
    } else if (formData.offerName.length > 100) {
      const error = "Offer name must not exceed 100 characters";
      errors.push(error);
      newFieldErrors.offerName = error;
    }

    // Validate offer description
    if (!formData.offerDesc.trim()) {
      const error = "Offer description is required";
      errors.push(error);
      newFieldErrors.offerDesc = error;
    } else if (formData.offerDesc.length < 20) {
      const error = "Description must be at least 20 characters";
      errors.push(error);
      newFieldErrors.offerDesc = error;
    } else if (formData.offerDesc.length > 500) {
      const error = "Description must not exceed 500 characters";
      errors.push(error);
      newFieldErrors.offerDesc = error;
    }

    // Validate offer type
    if (!formData.offerTypeId || formData.offerTypeId === 0) {
      const error = "Please select an offer type";
      errors.push(error);
      newFieldErrors.offerTypeId = error;
    }

    // Validate brand
    if (!formData.brandId.trim()) {
      const error = "Please select a brand";
      errors.push(error);
      newFieldErrors.brandId = error;
    }

    // Validate expiry date
    if (!formData.expiry) {
      const error = "Expiry date is required";
      errors.push(error);
      newFieldErrors.expiry = error;
    } else {
      const expiryDate = new Date(formData.expiry);
      const today = new Date();
      today.setHours(0, 0, 0, 0);

      if (expiryDate <= today) {
        const error = "Expiry date must be in the future";
        errors.push(error);
        newFieldErrors.expiry = error;
      }
    }

    // Validate target
    if (!formData.target || formData.target === 0) {
      const error = "Please select a target";
      errors.push(error);
      newFieldErrors.target = error;
    }

    // Validate voucher count
    if (!formData.voucherCount || formData.voucherCount <= 0) {
      const error = "Voucher count must be greater than 0";
      errors.push(error);
      newFieldErrors.voucherCount = error;
    }

    // Validate status
    if (!formData.status || formData.status === 0) {
      const error = "Please select a status";
      errors.push(error);
      newFieldErrors.status = error;
    }

    // Update field errors state only if we should show errors
    if (shouldShowErrors) {
      setFieldErrors(newFieldErrors);
      setShowValidationErrors(true);
    }

    const isValid = errors.length === 0;

    // Call the validation callback with the trigger function
    if (onValidate) {
      onValidate(isValid, validateFormWithErrors);
    }

    return isValid;
  };

  // Silent validation to enable/disable Next button (without showing errors)
  useEffect(() => {
    debouncedValidate();
  }, [formData, debouncedValidate]);

  const offerTypes = offerTypesResponse?.data || [];
  const brands = brandsResponse?.data || [];
  const targetOptions = targetOptionsResponse?.data || [];
  const offerStatuses = offerStatusesResponse?.data || [];

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
        {/* Offer Name */}
        <div className="space-y-2">
          <Label htmlFor="offerName">Offer Name *</Label>
          <Input
            id="offerName"
            value={formData.offerName}
            onChange={(e) => handleInputChange("offerName", e.target.value)}
            placeholder="Enter offer name"
            disabled={isLoading}
            className={
              showValidationErrors && fieldErrors.offerName
                ? "border-red-500 focus:border-red-500"
                : ""
            }
          />
          <div className="flex items-center justify-between">
            {showValidationErrors && fieldErrors.offerName && (
              <p className="text-sm text-red-600">{fieldErrors.offerName}</p>
            )}
            <p className="ml-auto text-xs text-gray-500">
              {formData.offerName.length}/100 characters
            </p>
          </div>
        </div>

        {/* Offer Type */}
        <div className="space-y-2">
          <Label htmlFor="offerType">Offer Type *</Label>
          {offerTypesLoading ? (
            <Skeleton className="h-10 w-full" />
          ) : (
            <Select
              value={
                formData.offerTypeId === 0
                  ? ""
                  : formData.offerTypeId.toString()
              }
              onValueChange={(value) => {
                handleInputChange("offerTypeId", parseInt(value));
              }}
              disabled={isLoading}
            >
              <SelectTrigger
                className={`w-full ${showValidationErrors && fieldErrors.offerTypeId ? "border-red-500" : ""}`}
              >
                <SelectValue placeholder="Select offer type" />
              </SelectTrigger>
              <SelectContent>
                {offerTypes.map((type) => (
                  <SelectItem key={type.id} value={type.id.toString()}>
                    {type.emoji} {type.titleEn}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          )}
          {showValidationErrors && fieldErrors.offerTypeId && (
            <p className="text-sm text-red-600">{fieldErrors.offerTypeId}</p>
          )}
        </div>

        {/* Brand */}
        <div className="space-y-2">
          <Label htmlFor="brand">Brand *</Label>
          {brandsLoading ? (
            <Skeleton className="h-10 w-full" />
          ) : (
            <Select
              value={formData.brandId}
              onValueChange={(value) => handleInputChange("brandId", value)}
              disabled={isLoading}
            >
              <SelectTrigger
                className={`w-full ${showValidationErrors && fieldErrors.brandId ? "border-red-500" : ""}`}
              >
                <SelectValue placeholder="Select brand" />
              </SelectTrigger>
              <SelectContent>
                {brands.map((brand: Brand) => (
                  <SelectItem key={brand.brandId} value={brand.brandId}>
                    {brand.brandName}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          )}
          {showValidationErrors && fieldErrors.brandId && (
            <p className="text-sm text-red-600">{fieldErrors.brandId}</p>
          )}
        </div>

        {/* Target */}
        <div className="space-y-2">
          <Label htmlFor="target">Target *</Label>
          {targetOptionsLoading ? (
            <Skeleton className="h-10 w-full" />
          ) : (
            <Select
              value={formData.target.toString()}
              onValueChange={(value) =>
                handleInputChange("target", parseInt(value))
              }
              disabled={isLoading}
            >
              <SelectTrigger
                className={`w-full ${showValidationErrors && fieldErrors.target ? "border-red-500" : ""}`}
              >
                <SelectValue placeholder="Select target" />
              </SelectTrigger>
              <SelectContent>
                {targetOptions.map((option) => (
                  <SelectItem key={option.code} value={option.code.toString()}>
                    {option.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          )}
          {showValidationErrors && fieldErrors.target && (
            <p className="text-sm text-red-600">{fieldErrors.target}</p>
          )}
        </div>

        {/* Expiry Date */}
        <div className="space-y-2">
          <Label htmlFor="expiry">Expiry Date *</Label>
          <Popover>
            <PopoverTrigger asChild>
              <Button
                variant="outline"
                className={cn(
                  "w-full justify-start text-left font-normal",
                  !formData.expiry && "text-muted-foreground",
                  showValidationErrors &&
                    fieldErrors.expiry &&
                    "border-red-500",
                )}
                disabled={isLoading}
              >
                <CalendarIcon className="mr-2 h-4 w-4" />
                {formData.expiry
                  ? format(new Date(formData.expiry), "PPP")
                  : "Pick a date"}
              </Button>
            </PopoverTrigger>
            <PopoverContent className="w-auto p-0">
              <Calendar
                mode="single"
                selected={
                  formData.expiry ? new Date(formData.expiry) : undefined
                }
                onSelect={handleDateSelect}
                disabled={(date) => date < new Date()}
                initialFocus
              />
            </PopoverContent>
          </Popover>
          {showValidationErrors && fieldErrors.expiry && (
            <p className="text-sm text-red-600">{fieldErrors.expiry}</p>
          )}
        </div>

        {/* Voucher Count */}
        <div className="space-y-2">
          <Label htmlFor="voucherCount">Voucher Count *</Label>
          <Input
            id="voucherCount"
            type="number"
            value={formData.voucherCount}
            onChange={(e) =>
              handleInputChange("voucherCount", parseInt(e.target.value) || 0)
            }
            placeholder="Enter voucher count"
            min="1"
            disabled={isLoading}
            className={
              showValidationErrors && fieldErrors.voucherCount
                ? "border-red-500 focus:border-red-500"
                : ""
            }
          />
          {showValidationErrors && fieldErrors.voucherCount && (
            <p className="text-sm text-red-600">{fieldErrors.voucherCount}</p>
          )}
        </div>
      </div>

      {/* Status */}
      <div className="space-y-2">
        <Label htmlFor="status">Status *</Label>
        {offerStatusesLoading ? (
          <Skeleton className="h-10 w-full" />
        ) : (
          <Select
            value={formData.status === 0 ? "" : formData.status.toString()}
            onValueChange={(value) => {
              handleInputChange("status", parseInt(value));
            }}
            disabled={isLoading}
          >
            <SelectTrigger
              className={`w-full ${showValidationErrors && fieldErrors.status ? "border-red-500" : ""}`}
            >
              <SelectValue placeholder="Select status" />
            </SelectTrigger>
            <SelectContent>
              {offerStatuses.map((status) => (
                <SelectItem key={status.code} value={status.code.toString()}>
                  {status.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        )}
        {showValidationErrors && fieldErrors.status && (
          <p className="text-sm text-red-600">{fieldErrors.status}</p>
        )}
      </div>

      {/* Offer Description */}
      <div className="space-y-2">
        <Label htmlFor="offerDesc">Offer Description *</Label>
        <Textarea
          id="offerDesc"
          value={formData.offerDesc}
          onChange={(e) => handleInputChange("offerDesc", e.target.value)}
          placeholder="Enter offer description (minimum 20 characters)"
          rows={4}
          disabled={isLoading}
          className={
            showValidationErrors && fieldErrors.offerDesc
              ? "border-red-500 focus:border-red-500"
              : ""
          }
        />
        <div className="flex items-start justify-between">
          <div className="flex flex-col space-y-1">
            {showValidationErrors && fieldErrors.offerDesc && (
              <p className="text-sm text-red-600">{fieldErrors.offerDesc}</p>
            )}
            <p
              className={`text-xs ${formData.offerDesc.length >= 20 ? "text-green-600" : "text-gray-500"}`}
            >
              Minimum 20 characters required (
              {Math.max(0, 20 - formData.offerDesc.length)} remaining)
            </p>
          </div>
          <p className="text-xs text-gray-500">
            {formData.offerDesc.length}/500 characters
          </p>
        </div>
      </div>
    </div>
  );
}
