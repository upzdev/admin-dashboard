"use client";

import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { BrandFormData } from "../create-brand-form";
import { ValidationError } from "@/lib/brand-form-validator";
import { Card } from "@/components/ui/card";

interface ContactInfoStepProps {
  data: BrandFormData;
  onUpdate: (data: Partial<BrandFormData>) => void;
  errors?: ValidationError[];
  isEdit?: boolean;
}

// Common countries list with dial codes
const COUNTRIES = [
  { name: "Kuwait", dialCode: "+965" },
  { name: "Saudi Arabia", dialCode: "+966" },
  { name: "UAE", dialCode: "+971" },
  { name: "Qatar", dialCode: "+974" },
  { name: "Bahrain", dialCode: "+973" },
  { name: "Oman", dialCode: "+968" },
  { name: "Nigeria", dialCode: "+234" },
  { name: "United States", dialCode: "+1" },
  { name: "United Kingdom", dialCode: "+44" },
  { name: "Egypt", dialCode: "+20" },
  { name: "Jordan", dialCode: "+962" },
  { name: "Lebanon", dialCode: "+961" },
];

export function ContactInfoStep({
  data,
  onUpdate,
  errors = [],
  isEdit = false,
}: ContactInfoStepProps) {
  const getFieldError = (fieldName: string) => {
    return errors.find((error) => error.field === fieldName)?.message;
  };

  const hasError = (fieldName: string) => {
    return !!getFieldError(fieldName);
  };

  // Helper function to extract country from phone number if in edit mode
  const getCountryFromPhone = (phone: string): string => {
    if (!phone) return "";
    const foundCountry = COUNTRIES.find((country) =>
      phone.startsWith(country.dialCode),
    );
    return foundCountry?.name || "";
  };

  // Determine the current country - use the data.country if available, otherwise try to extract from phone
  const currentCountry =
    data.country ||
    (isEdit ? getCountryFromPhone(data.contactMobile || "") : "");
  const selectedCountry = COUNTRIES.find((c) => c.name === currentCountry);

  // Extract phone number without country code for display
  const getPhoneWithoutCode = (phone: string, dialCode?: string): string => {
    if (!phone || !dialCode) return phone || "";
    return phone.startsWith(dialCode)
      ? phone.substring(dialCode.length).trim()
      : phone;
  };

  // Handle phone number change
  const handlePhoneChange = (value: string) => {
    // Remove any non-digit characters
    const cleanedValue = value.replace(/\D/g, "");

    if (selectedCountry) {
      // If we have a selected country, prepend the dial code
      onUpdate({ contactMobile: selectedCountry.dialCode + cleanedValue });
    } else {
      // If no country selected, just update the phone number
      onUpdate({ contactMobile: cleanedValue });
    }
  };

  return (
    <div className="space-y-6">
      <h3 className="text-lg font-semibold">Contact Information</h3>

      <Card className="p-6">
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <div className="space-y-2">
            <Label htmlFor="contactName">
              Contact Name
              <span className="ml-1 text-red-500">*</span>
            </Label>
            <Input
              id="contactName"
              value={data.contactName || ""}
              onChange={(e) => onUpdate({ contactName: e.target.value })}
              placeholder="Enter contact person name"
              className={hasError("contactName") ? "border-red-500" : ""}
              required
            />
            {hasError("contactName") && (
              <p className="text-sm text-red-500">
                {getFieldError("contactName")}
              </p>
            )}
          </div>

          <div className="space-y-2">
            <Label htmlFor="contactEmail">
              Contact Email
              <span className="ml-1 text-red-500">*</span>
            </Label>
            <Input
              id="contactEmail"
              type="email"
              value={data.contactEmail || ""}
              onChange={(e) => onUpdate({ contactEmail: e.target.value })}
              placeholder="Enter contact email"
              className={hasError("contactEmail") ? "border-red-500" : ""}
              required
            />
            {hasError("contactEmail") && (
              <p className="text-sm text-red-500">
                {getFieldError("contactEmail")}
              </p>
            )}
          </div>

          <div className="space-y-2">
            <Label htmlFor="country">
              Country
              <span className="ml-1 text-red-500">*</span>
            </Label>
            <Select
              value={currentCountry}
              onValueChange={(value) => {
                onUpdate({ country: value });
                // Update phone with new country code if phone exists
                if (data.contactMobile) {
                  const newCountry = COUNTRIES.find((c) => c.name === value);
                  const oldCountry = COUNTRIES.find(
                    (c) => c.name === currentCountry,
                  );
                  if (newCountry && oldCountry) {
                    const phoneWithoutCode = getPhoneWithoutCode(
                      data.contactMobile,
                      oldCountry.dialCode,
                    );
                    onUpdate({
                      contactMobile: newCountry.dialCode + phoneWithoutCode,
                    });
                  }
                }
              }}
            >
              <SelectTrigger
                className={`w-full ${hasError("country") ? "border-red-500" : ""}`}
              >
                <SelectValue placeholder="Select country" />
              </SelectTrigger>
              <SelectContent>
                {COUNTRIES.map((country) => (
                  <SelectItem key={country.name} value={country.name}>
                    <div className="flex items-center gap-2">
                      <span>{country.name}</span>
                      <span className="text-muted-foreground text-sm">
                        {country.dialCode}
                      </span>
                    </div>
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            {hasError("country") && (
              <p className="text-sm text-red-500">{getFieldError("country")}</p>
            )}
          </div>

          <div className="space-y-2">
            <Label htmlFor="contactMobile">
              Contact Mobile
              <span className="ml-1 text-red-500">*</span>
            </Label>
            <div className="flex gap-2">
              <div className="w-24">
                <Input
                  value={selectedCountry?.dialCode || ""}
                  disabled
                  className="bg-muted text-center"
                />
              </div>
              <Input
                id="contactMobile"
                type="tel"
                value={getPhoneWithoutCode(
                  data.contactMobile || "",
                  selectedCountry?.dialCode,
                )}
                onChange={(e) => handlePhoneChange(e.target.value)}
                placeholder={
                  selectedCountry ? `XXX XXX XXXX` : "Select country first"
                }
                className={hasError("contactMobile") ? "border-red-500" : ""}
                required
                disabled={!selectedCountry}
              />
            </div>
            {hasError("contactMobile") && (
              <p className="text-sm text-red-500">
                {getFieldError("contactMobile")}
              </p>
            )}
            {!selectedCountry && (
              <p className="text-xs text-amber-600">
                Please select a country first to enter the mobile number
              </p>
            )}
            {selectedCountry && (
              <p className="text-muted-foreground text-xs">
                Enter number without country code
              </p>
            )}
          </div>
        </div>
      </Card>

      <div className="bg-muted/50 rounded-lg p-4">
        <h4 className="mb-2 font-medium">Contact Information Guidelines</h4>
        <ul className="text-muted-foreground space-y-1 text-sm">
          <li>• This contact will receive all brand-related communications</li>
          <li>• Ensure the mobile number includes the correct country code</li>
          <li>• Use a valid email address that is regularly monitored</li>
          <li>
            • Contact details can be updated later from the brand settings
          </li>
        </ul>
      </div>

      {isEdit && (
        <Card className="border-blue-200 bg-blue-50 p-4">
          <p className="text-sm text-blue-800">
            <strong>Note:</strong> Updating contact information will affect all
            future brand-related communications.
          </p>
        </Card>
      )}
    </div>
  );
}
