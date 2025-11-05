"use client";

import { useEffect } from "react";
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
import { OfferFormData } from "@/types/offer";
import { Brand } from "@/types/brand";
import { getOfferTypes } from "@/services/offer-service";
import apiClient from "@/lib/axios";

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

interface BasicInfoStepProps {
  formData: OfferFormData;
  setFormData: (
    data: OfferFormData | ((prev: OfferFormData) => OfferFormData),
  ) => void;
  isLoading: boolean;
  errors?: Record<string, string>;
  onValidate?: (isValid: boolean) => void;
}

export function BasicInfoStep({
  formData,
  setFormData,
  isLoading,
  errors = {},
  onValidate,
}: BasicInfoStepProps) {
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

  // Validation function
  const validateForm = () => {
    console.log("🔍 VALIDATION STARTED - Current formData:", formData);

    const newErrors: Record<string, string> = {};

    if (!formData.offerName.trim()) {
      newErrors.offerName = "Offer name is required";
      console.log("❌ offerName validation failed: empty");
    } else if (formData.offerName.length < 3) {
      newErrors.offerName = "Offer name must be at least 3 characters";
      console.log(
        "❌ offerName validation failed: too short",
        formData.offerName.length,
      );
    } else if (formData.offerName.length > 100) {
      newErrors.offerName = "Offer name must not exceed 100 characters";
      console.log(
        "❌ offerName validation failed: too long",
        formData.offerName.length,
      );
    } else {
      console.log("✅ offerName validation passed:", formData.offerName);
    }

    if (!formData.offerDesc.trim()) {
      newErrors.offerDesc = "Offer description is required";
      console.log("❌ offerDesc validation failed: empty");
    } else if (formData.offerDesc.length < 10) {
      newErrors.offerDesc = "Description must be at least 10 characters";
      console.log(
        "❌ offerDesc validation failed: too short",
        formData.offerDesc.length,
      );
    } else if (formData.offerDesc.length > 500) {
      newErrors.offerDesc = "Description must not exceed 500 characters";
      console.log(
        "❌ offerDesc validation failed: too long",
        formData.offerDesc.length,
      );
    } else {
      console.log("✅ offerDesc validation passed:", formData.offerDesc);
    }

    if (!formData.offerTypeId || formData.offerTypeId === 0) {
      newErrors.offerTypeId = "Please select an offer type";
      console.log("❌ offerTypeId validation failed:", formData.offerTypeId);
    } else {
      console.log("✅ offerTypeId validation passed:", formData.offerTypeId);
    }

    if (!formData.brandId.trim()) {
      newErrors.brandId = "Please select a brand";
      console.log("❌ brandId validation failed:", formData.brandId);
    } else {
      console.log("✅ brandId validation passed:", formData.brandId);
    }

    if (!formData.expiry) {
      newErrors.expiry = "Expiry date is required";
      console.log("❌ expiry validation failed: empty");
    } else {
      const expiryDate = new Date(formData.expiry);
      const today = new Date();
      today.setHours(0, 0, 0, 0);

      if (expiryDate <= today) {
        newErrors.expiry = "Expiry date must be in the future";
        console.log(
          "❌ expiry validation failed: not in future",
          formData.expiry,
        );
      } else {
        console.log("✅ expiry validation passed:", formData.expiry);
      }
    }

    if (!formData.target || formData.target === 0) {
      newErrors.target = "Please select a target";
      console.log("❌ target validation failed:", formData.target);
    } else {
      console.log("✅ target validation passed:", formData.target);
    }

    if (!formData.voucherCount || formData.voucherCount === 0) {
      newErrors.voucherCount = "Voucher count is required";
      console.log("❌ voucherCount validation failed:", formData.voucherCount);
    } else if (formData.voucherCount < 1) {
      newErrors.voucherCount = "Voucher count must be at least 1";
      console.log(
        "❌ voucherCount validation failed: less than 1",
        formData.voucherCount,
      );
    } else if (formData.voucherCount > 10000) {
      newErrors.voucherCount = "Voucher count must not exceed 10,000";
      console.log(
        "❌ voucherCount validation failed: too high",
        formData.voucherCount,
      );
    } else {
      console.log("✅ voucherCount validation passed:", formData.voucherCount);
    }

    const isValid = Object.keys(newErrors).length === 0;
    console.log("🎯 VALIDATION RESULT:", {
      isValid,
      errorCount: Object.keys(newErrors).length,
      errors: newErrors,
      onValidateExists: !!onValidate,
    });

    if (onValidate) {
      console.log("📞 Calling onValidate with:", isValid);
      onValidate(isValid);
    } else {
      console.log("⚠️ onValidate callback is missing!");
    }

    return { isValid, errors: newErrors };
  };

  // Validate on form data changes
  useEffect(() => {
    validateForm();
  }, [formData]);

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
        {/* Offer Name */}
        <div className="space-y-2">
          <Label htmlFor="offerName">
            Offer Name <span className="text-red-500">*</span>
          </Label>
          <Input
            id="offerName"
            placeholder="Enter offer name"
            value={formData.offerName}
            onChange={(e) => handleInputChange("offerName", e.target.value)}
            disabled={isLoading}
          />
        </div>

        {/* Offer Type */}
        <div className="space-y-2">
          <Label>
            Offer Type <span className="text-red-500">*</span>
          </Label>
          {offerTypesLoading ? (
            <Skeleton className="h-10 w-full" />
          ) : (
            <Select
              value={formData.offerTypeId.toString()}
              onValueChange={(value) =>
                handleInputChange("offerTypeId", parseInt(value))
              }
              disabled={isLoading}
            >
              <SelectTrigger className="w-full">
                <SelectValue placeholder="Select offer type" />
              </SelectTrigger>
              <SelectContent>
                {offerTypesResponse?.data?.map((type: OfferType) => (
                  <SelectItem key={type.id} value={type.id.toString()}>
                    {type.titleEn}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          )}
        </div>

        {/* Brand */}
        <div className="space-y-2">
          <Label>
            Brand <span className="text-red-500">*</span>
          </Label>
          {brandsLoading ? (
            <Skeleton className="h-10 w-full" />
          ) : (
            <Select
              value={formData.brandId}
              onValueChange={(value) => handleInputChange("brandId", value)}
              disabled={isLoading}
            >
              <SelectTrigger className="w-full">
                <SelectValue placeholder="Select brand" />
              </SelectTrigger>
              <SelectContent>
                {brandsResponse?.data?.map((brand: Brand) => (
                  <SelectItem key={brand.brandId} value={brand.brandId}>
                    {brand.brandName}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          )}
        </div>

        {/* Expiry Date */}
        <div className="space-y-2">
          <Label>
            Expiry Date <span className="text-red-500">*</span>
          </Label>
          <Popover>
            <PopoverTrigger asChild>
              <Button
                variant="outline"
                className={cn(
                  "w-full justify-start text-left font-normal",
                  !formData.expiry && "text-muted-foreground",
                )}
                disabled={isLoading}
              >
                <CalendarIcon className="mr-2 h-4 w-4" />
                {formData.expiry ? (
                  format(new Date(formData.expiry), "PPP")
                ) : (
                  <span>Pick a date</span>
                )}
              </Button>
            </PopoverTrigger>
            <PopoverContent className="w-auto p-0">
              <Calendar
                mode="single"
                selected={
                  formData.expiry ? new Date(formData.expiry) : undefined
                }
                onSelect={handleDateSelect}
                initialFocus
                disabled={(date) => date < new Date()}
              />
            </PopoverContent>
          </Popover>
        </div>

        {/* Target */}
        <div className="space-y-2">
          <Label>
            Target <span className="text-red-500">*</span>
          </Label>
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
              <SelectTrigger className="w-full">
                <SelectValue placeholder="Select target" />
              </SelectTrigger>
              <SelectContent>
                {targetOptionsResponse?.data?.map((target) => (
                  <SelectItem key={target.code} value={target.code.toString()}>
                    {target.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          )}
        </div>

        {/* Voucher Count */}
        <div className="space-y-2">
          <Label htmlFor="voucherCount">
            Voucher Count <span className="text-red-500">*</span>
          </Label>
          <Input
            id="voucherCount"
            type="number"
            placeholder="Enter voucher count"
            value={formData.voucherCount}
            onChange={(e) =>
              handleInputChange("voucherCount", parseInt(e.target.value) || 0)
            }
            disabled={isLoading}
            min="0"
          />
        </div>
      </div>

      {/* Offer Description */}
      <div className="space-y-2">
        <Label htmlFor="offerDesc">
          Offer Description <span className="text-red-500">*</span>
        </Label>
        <Textarea
          id="offerDesc"
          placeholder="Enter offer description"
          value={formData.offerDesc}
          onChange={(e) => handleInputChange("offerDesc", e.target.value)}
          disabled={isLoading}
          rows={4}
        />
      </div>

      {/* Status (Hidden - defaults to 1/Active) */}
      <input type="hidden" value={formData.status} />
    </div>
  );
}
