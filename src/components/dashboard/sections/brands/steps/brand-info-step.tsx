/* eslint-disable @next/next/no-img-element */
"use client";

import { useState, useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Card } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Upload, X, Image } from "lucide-react";
import apiClient from "@/lib/axios";
import { BrandFormData } from "../create-brand-form";
import { ValidationError } from "@/lib/brand-form-validator";
import { cn } from "@/lib/utils";

interface Category {
  id: number;
  categoryName: string;
  isActive: boolean;
}

interface SubCategory {
  id: number;
  nameAr: string;
  nameEn: string;
}

interface BrandInfoStepProps {
  data: BrandFormData;
  onUpdate: (data: Partial<BrandFormData>) => void;
  errors?: ValidationError[];
  isEdit?: boolean;
  existingLogoUrl?: string;
  existingBannerUrl?: string;
}

export function BrandInfoStep({
  data,
  onUpdate,
  errors = [],
  isEdit = false,
  existingLogoUrl,
  existingBannerUrl,
}: BrandInfoStepProps) {
  const [logoPreview, setLogoPreview] = useState<string | null>(null);
  const [bannerPreview, setBannerPreview] = useState<string | null>(null);

  // Set existing images on mount for edit mode
  useEffect(() => {
    if (isEdit) {
      if (existingLogoUrl && !logoPreview && !data.logo) {
        setLogoPreview(existingLogoUrl);
      }
      if (existingBannerUrl && !bannerPreview && !data.banner) {
        setBannerPreview(existingBannerUrl);
      }
    }
  }, [
    isEdit,
    existingLogoUrl,
    existingBannerUrl,
    logoPreview,
    bannerPreview,
    data.logo,
    data.banner,
  ]);

  // Fetch categories using React Query
  const { data: categoriesResponse, isLoading: isLoadingCategories } = useQuery(
    {
      queryKey: ["brand-categories"],
      queryFn: async () => {
        const response = await apiClient.get("/brand-categories");
        return response.data;
      },
    },
  );

  // Fetch subcategories when category changes
  const { data: subcategoriesResponse, isLoading: isLoadingSubcategories } =
    useQuery({
      queryKey: ["brand-subcategories", data.brandCategoryId],
      queryFn: async () => {
        if (!data.brandCategoryId || data.brandCategoryId === 0) return null;
        const response = await apiClient.get(
          `/brand-categories/subcategories-of-category/${data.brandCategoryId}`,
        );
        return response.data;
      },
      enabled: !!data.brandCategoryId && data.brandCategoryId !== 0,
    });

  const categories: Category[] =
    categoriesResponse?.data?.filter((cat: Category) => cat.isActive) || [];
  const subcategories: SubCategory[] =
    subcategoriesResponse?.data?.subCategories || [];

  const getFieldError = (fieldName: string) => {
    return errors.find((error) => error.field === fieldName)?.message;
  };

  const hasError = (fieldName: string) => {
    return !!getFieldError(fieldName);
  };

  const handleFileChange = (field: "logo" | "banner", file: File | null) => {
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        if (field === "logo") {
          setLogoPreview(reader.result as string);
        } else {
          setBannerPreview(reader.result as string);
        }
      };
      reader.readAsDataURL(file);
      onUpdate({ [field]: file });
    } else {
      if (field === "logo") {
        setLogoPreview(isEdit && existingLogoUrl ? existingLogoUrl : null);
      } else {
        setBannerPreview(
          isEdit && existingBannerUrl ? existingBannerUrl : null,
        );
      }
      onUpdate({ [field]: undefined });
    }
  };

  const handleCategoryChange = (value: string) => {
    onUpdate({
      brandCategoryId: parseInt(value),
      subCategoryIds: [], // Reset subcategories when category changes
    });
  };

  const handleSubcategoryToggle = (subcategoryId: number) => {
    const currentIds = data.subCategoryIds || [];
    const newIds = currentIds.includes(subcategoryId)
      ? currentIds.filter((id) => id !== subcategoryId)
      : [...currentIds, subcategoryId];
    onUpdate({ subCategoryIds: newIds });
  };

  return (
    <div className="space-y-6">
      <div className="space-y-4">
        <h3 className="text-lg font-semibold">Brand Details</h3>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <div className="space-y-2">
            <Label htmlFor="brandName">
              Brand Name
              <span className="ml-1 text-red-500">*</span>
            </Label>
            <Input
              id="brandName"
              value={data.brandName || ""}
              onChange={(e) => onUpdate({ brandName: e.target.value })}
              placeholder="Enter brand name"
              className={hasError("brandName") ? "border-red-500" : ""}
              required
            />
            {hasError("brandName") && (
              <p className="text-sm text-red-500">
                {getFieldError("brandName")}
              </p>
            )}
          </div>

          <div className="space-y-2">
            <Label htmlFor="brandNameAr">
              Brand Name (Arabic)
              <span className="ml-1 text-red-500">*</span>
            </Label>
            <Input
              id="brandNameAr"
              value={data.brandNameAr || ""}
              onChange={(e) => onUpdate({ brandNameAr: e.target.value })}
              placeholder="أدخل اسم العلامة التجارية"
              dir="rtl"
              className={hasError("brandNameAr") ? "border-red-500" : ""}
              required
            />
            {hasError("brandNameAr") && (
              <p className="text-sm text-red-500">
                {getFieldError("brandNameAr")}
              </p>
            )}
          </div>

          <div className="space-y-2">
            <Label htmlFor="displayName">
              Display Name
              <span className="ml-1 text-red-500">*</span>
            </Label>
            <Input
              id="displayName"
              value={data.displayName || ""}
              onChange={(e) => onUpdate({ displayName: e.target.value })}
              placeholder="Enter display name"
              className={hasError("displayName") ? "border-red-500" : ""}
              required
            />
            {hasError("displayName") && (
              <p className="text-sm text-red-500">
                {getFieldError("displayName")}
              </p>
            )}
          </div>

          <div className="space-y-2">
            <Label htmlFor="category">
              Category
              <span className="ml-1 text-red-500">*</span>
            </Label>
            <Select
              value={data.brandCategoryId?.toString() || ""}
              onValueChange={handleCategoryChange}
              disabled={isLoadingCategories}
            >
              <SelectTrigger
                id="category"
                className={cn(
                  "w-full",
                  hasError("brandCategoryId") ? "border-red-500" : "",
                )}
              >
                <SelectValue
                  placeholder={
                    isLoadingCategories ? "Loading..." : "Select a category"
                  }
                />
              </SelectTrigger>
              <SelectContent>
                {categories.map((category) => (
                  <SelectItem key={category.id} value={category.id.toString()}>
                    {category.categoryName}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            {hasError("brandCategoryId") && (
              <p className="text-sm text-red-500">
                {getFieldError("brandCategoryId")}
              </p>
            )}
          </div>
        </div>

        {/* Subcategories */}
        {data.brandCategoryId > 0 && (
          <div className="space-y-2">
            <Label>
              Subcategories
              <span className="ml-1 text-red-500">*</span>
            </Label>
            <Card
              className={`p-4 ${hasError("subCategoryIds") ? "border-red-500" : ""}`}
            >
              {isLoadingSubcategories ? (
                <div className="grid grid-cols-2 gap-3 md:grid-cols-3">
                  {[...Array(6)].map((_, i) => (
                    <Skeleton key={i} className="h-10" />
                  ))}
                </div>
              ) : subcategories.length > 0 ? (
                <div className="grid grid-cols-2 gap-3 md:grid-cols-3">
                  {subcategories.map((subcategory) => (
                    <div
                      key={subcategory.id}
                      className="flex items-center space-x-2"
                    >
                      <Checkbox
                        id={`subcategory-${subcategory.id}`}
                        checked={(data.subCategoryIds || []).includes(
                          subcategory.id,
                        )}
                        onCheckedChange={() =>
                          handleSubcategoryToggle(subcategory.id)
                        }
                      />
                      <Label
                        htmlFor={`subcategory-${subcategory.id}`}
                        className="cursor-pointer text-sm font-normal"
                      >
                        {subcategory.nameEn}
                      </Label>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-muted-foreground text-sm">
                  No subcategories available for this category
                </p>
              )}
            </Card>
            {hasError("subCategoryIds") && (
              <p className="text-sm text-red-500">
                {getFieldError("subCategoryIds")}
              </p>
            )}
          </div>
        )}
      </div>

      {/* Image Uploads */}
      <div className="space-y-4">
        <h3 className="text-lg font-semibold">Brand Images</h3>
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {/* Logo Upload */}
          <div className="space-y-2">
            <Label>Brand Logo</Label>
            <div className="rounded-lg border-2 border-dashed border-gray-300 p-4">
              {logoPreview ? (
                <div className="relative">
                  <img
                    src={logoPreview}
                    alt="Logo preview"
                    className="h-40 w-full object-contain"
                  />
                  <Button
                    type="button"
                    size="icon"
                    variant="destructive"
                    className="absolute top-2 right-2"
                    onClick={() => handleFileChange("logo", null)}
                  >
                    <X className="h-4 w-4" />
                  </Button>
                </div>
              ) : (
                <label className="cursor-pointer">
                  <div className="flex flex-col items-center">
                    <Upload className="h-12 w-12 text-gray-400" />
                    <p className="mt-2 text-sm text-gray-500">
                      Click to upload logo
                    </p>
                    <p className="mt-1 text-xs text-gray-400">
                      PNG, JPG up to 5MB
                    </p>
                  </div>
                  <input
                    type="file"
                    className="hidden"
                    accept="image/*"
                    onChange={(e) =>
                      handleFileChange("logo", e.target.files?.[0] || null)
                    }
                  />
                </label>
              )}
            </div>
            {isEdit && existingLogoUrl && !data.logo && (
              <p className="text-muted-foreground text-xs">
                Current logo will be kept if not replaced
              </p>
            )}
          </div>

          {/* Banner Upload */}
          <div className="space-y-2">
            <Label>Brand Banner</Label>
            <div className="rounded-lg border-2 border-dashed border-gray-300 p-4">
              {bannerPreview ? (
                <div className="relative">
                  <img
                    src={bannerPreview}
                    alt="Banner preview"
                    className="h-40 w-full object-contain"
                  />
                  <Button
                    type="button"
                    size="icon"
                    variant="destructive"
                    className="absolute top-2 right-2"
                    onClick={() => handleFileChange("banner", null)}
                  >
                    <X className="h-4 w-4" />
                  </Button>
                </div>
              ) : (
                <label className="cursor-pointer">
                  <div className="flex flex-col items-center">
                    {/* eslint-disable-next-line jsx-a11y/alt-text */}
                    <Image className="h-12 w-12 text-gray-400" />
                    <p className="mt-2 text-sm text-gray-500">
                      Click to upload banner
                    </p>
                    <p className="mt-1 text-xs text-gray-400">
                      PNG, JPG up to 10MB
                    </p>
                  </div>
                  <input
                    type="file"
                    className="hidden"
                    aria-label="Upload banner image"
                    accept="image/*"
                    onChange={(e) =>
                      handleFileChange("banner", e.target.files?.[0] || null)
                    }
                  />
                </label>
              )}
            </div>
            {isEdit && existingBannerUrl && !data.banner && (
              <p className="text-muted-foreground text-xs">
                Current banner will be kept if not replaced
              </p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
