"use client";

import { useRef, useState } from "react";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Upload, X, Image as ImageIcon } from "lucide-react";
import { OfferFormData } from "@/types/offer";
import { toast } from "sonner";

interface BannerUploadStepProps {
  formData: OfferFormData;
  setFormData: (
    data: OfferFormData | ((prev: OfferFormData) => OfferFormData),
  ) => void;
  isLoading: boolean;
  existingBannerUrl?: string; // Add support for existing banner URL
}

export function BannerUploadStep({
  formData,
  setFormData,
  isLoading,
  existingBannerUrl,
}: BannerUploadStepProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [dragActive, setDragActive] = useState(false);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [hasNewUpload, setHasNewUpload] = useState(false); // Track if user uploaded new banner

  const handleFileSelect = (file: File) => {
    // Validate file type
    if (!file.type.startsWith("image/")) {
      toast.error("Please select an image file");
      return;
    }

    // Validate file size (max 5MB)
    if (file.size > 5 * 1024 * 1024) {
      toast.error("File size must be less than 5MB");
      return;
    }

    // Create preview URL
    const url = URL.createObjectURL(file);
    setPreviewUrl(url);
    setHasNewUpload(true); // Mark that user uploaded a new banner

    // Update form data
    setFormData((prev) => ({
      ...prev,
      banner: file,
    }));

    toast.success("Banner uploaded successfully");
  };

  const handleFileInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      handleFileSelect(file);
    }
  };

  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);

    const file = e.dataTransfer.files?.[0];
    if (file) {
      handleFileSelect(file);
    }
  };

  const handleRemoveBanner = () => {
    if (previewUrl) {
      URL.revokeObjectURL(previewUrl);
      setPreviewUrl(null);
    }

    setHasNewUpload(false); // Reset new upload flag

    setFormData((prev) => ({
      ...prev,
      banner: undefined,
    }));

    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  const handleUploadClick = () => {
    fileInputRef.current?.click();
  };

  return (
    <div className="space-y-6">
      <div className="space-y-2">
        <Label>Offer Banner</Label>
        <p className="text-muted-foreground text-sm">
          Upload an image for your offer banner. Recommended size: 1200x600px.
          Max file size: 5MB.
        </p>
      </div>

      {/* Upload Area */}
      {!formData.banner && !existingBannerUrl ? (
        <Card
          className={`cursor-pointer border-2 border-dashed transition-colors ${
            dragActive
              ? "border-primary bg-primary/5"
              : "border-muted-foreground/25 hover:border-primary/50"
          }`}
          onDragEnter={handleDrag}
          onDragLeave={handleDrag}
          onDragOver={handleDrag}
          onDrop={handleDrop}
          onClick={handleUploadClick}
        >
          <CardContent className="flex flex-col items-center justify-center py-12">
            <div className="flex flex-col items-center gap-4">
              <div className="bg-muted rounded-full p-4">
                <Upload className="text-muted-foreground h-8 w-8" />
              </div>
              <div className="text-center">
                <p className="text-lg font-medium">Drop your banner here</p>
                <p className="text-muted-foreground text-sm">
                  or click to browse files
                </p>
              </div>
              <Button type="button" variant="outline" disabled={isLoading}>
                Choose File
              </Button>
            </div>
          </CardContent>
        </Card>
      ) : (
        /* Preview Area */
        <Card>
          <CardContent className="p-6">
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <Label>Banner Preview</Label>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={handleRemoveBanner}
                  disabled={isLoading}
                  className="flex items-center gap-2"
                >
                  <X className="h-4 w-4" />
                  Remove
                </Button>
              </div>

              {/* Show new uploaded banner preview */}
              {previewUrl ? (
                <div className="relative overflow-hidden rounded-lg border">
                  <img
                    src={previewUrl}
                    alt="Banner preview"
                    className="h-48 w-full object-cover"
                  />
                </div>
              ) : formData.banner ? (
                /* Show file info for new upload without preview */
                <div className="bg-muted flex items-center gap-3 rounded-lg p-4">
                  <ImageIcon className="text-muted-foreground h-8 w-8" />
                  <div>
                    <p className="font-medium">{formData.banner.name}</p>
                    <p className="text-muted-foreground text-sm">
                      {(formData.banner.size / 1024 / 1024).toFixed(2)} MB
                    </p>
                  </div>
                </div>
              ) : existingBannerUrl ? (
                /* Show existing banner from API */
                <div className="space-y-2">
                  <div className="relative overflow-hidden rounded-lg border">
                    <img
                      src={existingBannerUrl}
                      alt="Current banner"
                      className="h-48 w-full object-cover"
                    />
                  </div>
                  <p className="text-muted-foreground text-sm">
                    Current banner
                  </p>
                </div>
              ) : null}

              <div className="flex gap-2">
                <Button
                  type="button"
                  variant="outline"
                  onClick={handleUploadClick}
                  disabled={isLoading}
                  className="flex items-center gap-2"
                >
                  <Upload className="h-4 w-4" />
                  {existingBannerUrl && !formData.banner
                    ? "Change Banner"
                    : "Change Banner"}
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Hidden file input */}
      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        onChange={handleFileInputChange}
        className="hidden"
        disabled={isLoading}
      />

      {/* Optional note */}
      <div className="text-muted-foreground bg-muted/50 rounded-lg p-4 text-sm">
        <p className="mb-1 font-medium">Note:</p>
        <p>
          The banner upload is optional. You can skip this step and add a banner
          later if needed. However, having an attractive banner can
          significantly improve your offer&apos;s visibility and engagement.
        </p>
      </div>
    </div>
  );
}
