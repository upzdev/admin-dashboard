"use client";

import { useState } from "react";
import Image from "next/image";
import { useMutation, useQuery } from "@tanstack/react-query";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { toast } from "sonner";
import apiClient from "@/lib/axios";
import { X } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";

interface CreateBannerDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSuccess?: () => void;
}

interface RedirectType {
  name: string;
  code: number;
}

interface BannerSegment {
  name: string;
  code: number;
}

interface RedirectTypesResponse {
  data: RedirectType[];
  timestamp: string;
  success: boolean;
  hasError: boolean;
  messages: string[];
  code: number;
  paginated: boolean;
}

interface BannerSegmentsResponse {
  data: BannerSegment[];
  timestamp: string;
  success: boolean;
  hasError: boolean;
  messages: string[];
  code: number;
  paginated: boolean;
}

export function CreateBannerDialog({
  open,
  onOpenChange,
  onSuccess,
}: CreateBannerDialogProps) {
  const [files, setFiles] = useState<File[]>([]);
  const [redirectType, setRedirectType] = useState<number | null>(null);
  const [segment, setSegment] = useState<number | null>(null);

  // Fetch redirect types
  const { data: redirectTypesData, isLoading: isLoadingRedirectTypes } =
    useQuery({
      queryKey: ["banner-redirect-types"],
      queryFn: async () => {
        const response = await apiClient.get<RedirectTypesResponse>(
          "/settings/banner-redirect-types",
        );

        if (response.data.hasError) {
          const errorMessage =
            response.data.messages?.join(", ") ||
            "Failed to fetch redirect types";
          throw new Error(errorMessage);
        }

        return response.data;
      },
      enabled: open,
    });

  // Fetch banner segments
  const { data: bannerSegmentsData, isLoading: isLoadingSegments } = useQuery({
    queryKey: ["banner-display-segments"],
    queryFn: async () => {
      const response = await apiClient.get<BannerSegmentsResponse>(
        "/settings/banner-display-segments",
      );

      if (response.data.hasError) {
        const errorMessage =
          response.data.messages?.join(", ") ||
          "Failed to fetch banner segments";
        throw new Error(errorMessage);
      }

      return response.data;
    },
    enabled: open,
  });

  const createMutation = useMutation({
    mutationFn: async (formData: FormData) => {
      const response = await apiClient.post("/cms/create-banners", formData, {
        headers: {
          "Content-Type": "multipart/form-data",
        },
      });

      if (response.data.hasError) {
        const errorMessage =
          response.data.messages?.join(", ") || "Failed to create banner(s)";
        throw new Error(errorMessage);
      }

      return response.data;
    },
    onSuccess: () => {
      toast.success("Banner(s) created successfully");
      resetForm();
      onOpenChange(false);
      onSuccess?.();
    },
    onError: (error: Error) => {
      toast.error(error.message || "Failed to create banner(s)");
    },
  });

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFiles = e.target.files;
    if (!selectedFiles || selectedFiles.length === 0) return;

    const validFiles: File[] = [];
    const invalidFiles: string[] = [];

    Array.from(selectedFiles).forEach((file) => {
      const fileType = file.type;
      if (fileType === "image/png" || fileType === "image/jpeg") {
        validFiles.push(file);
      } else {
        invalidFiles.push(file.name);
      }
    });

    if (invalidFiles.length > 0) {
      toast.error(
        `Invalid file format: ${invalidFiles.join(", ")}. Only PNG and JPG are allowed.`,
      );
    }

    if (validFiles.length > 0) {
      setFiles((prev) => [...prev, ...validFiles]);
      toast.success(`${validFiles.length} file(s) added`);
    }

    // Reset input
    e.target.value = "";
  };

  const removeFile = (index: number) => {
    setFiles((prev) => prev.filter((_, i) => i !== index));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (files.length === 0) {
      toast.error("Please upload at least one banner image");
      return;
    }

    if (redirectType === null) {
      toast.error("Please select a redirect type");
      return;
    }

    if (segment === null) {
      toast.error("Please select a segment");
      return;
    }

    const formData = new FormData();

    // Append all banner files
    files.forEach((file) => {
      formData.append("banners", file);
    });

    // Append redirect type and segment
    formData.append("redirectType", redirectType.toString());
    formData.append("segment", segment.toString());

    createMutation.mutate(formData);
  };

  const resetForm = () => {
    setFiles([]);
    setRedirectType(null);
    setSegment(null);
  };

  const handleOpenChange = (newOpen: boolean) => {
    if (!newOpen && !createMutation.isPending) {
      resetForm();
    }
    onOpenChange(newOpen);
  };

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-[600px]">
        <form onSubmit={handleSubmit}>
          <DialogHeader>
            <DialogTitle>Create Banner</DialogTitle>
            <DialogDescription>
              Upload a new banner and configure its settings
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="bannerFiles">Banner Images</Label>
              <div className="flex items-center gap-2">
                <Input
                  id="bannerFiles"
                  type="file"
                  accept="image/png,image/jpeg"
                  multiple
                  onChange={handleFileChange}
                  disabled={createMutation.isPending}
                />
              </div>
              <p className="text-muted-foreground text-xs">
                Accepted formats: PNG, JPG. You can select multiple files.
              </p>

              {files.length > 0 && (
                <div className="mt-3 space-y-2">
                  <Label className="text-sm">
                    Selected Files ({files.length})
                  </Label>
                  <div className="grid grid-cols-2 gap-2">
                    {files.map((file, index) => (
                      <div
                        key={index}
                        className="relative h-24 overflow-hidden rounded-md border"
                      >
                        <Image
                          src={URL.createObjectURL(file)}
                          alt={file.name}
                          fill
                          className="object-cover"
                        />
                        <Button
                          type="button"
                          variant="destructive"
                          size="sm"
                          className="absolute top-1 right-1 h-6 w-6 p-0"
                          onClick={() => removeFile(index)}
                          disabled={createMutation.isPending}
                        >
                          <X className="h-3 w-3" />
                        </Button>
                        <p className="truncate bg-black/50 px-2 py-1 text-xs text-white">
                          {file.name}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="redirectType">Redirect Type *</Label>
              {isLoadingRedirectTypes ? (
                <Skeleton className="h-10 w-full" />
              ) : (
                <Select
                  value={redirectType?.toString()}
                  onValueChange={(value) => setRedirectType(Number(value))}
                >
                  <SelectTrigger id="redirectType" className="w-full">
                    <SelectValue placeholder="Select redirect type" />
                  </SelectTrigger>
                  <SelectContent>
                    {redirectTypesData?.data.map((type) => (
                      <SelectItem key={type.code} value={type.code.toString()}>
                        {type.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="segment">Display Segment *</Label>
              {isLoadingSegments ? (
                <Skeleton className="h-10 w-full" />
              ) : (
                <Select
                  value={segment?.toString()}
                  onValueChange={(value) => setSegment(Number(value))}
                >
                  <SelectTrigger id="segment" className="w-full">
                    <SelectValue placeholder="Select display segment" />
                  </SelectTrigger>
                  <SelectContent>
                    {bannerSegmentsData?.data.map((seg) => (
                      <SelectItem key={seg.code} value={seg.code.toString()}>
                        {seg.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              )}
            </div>
          </div>

          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => handleOpenChange(false)}
              disabled={createMutation.isPending}
            >
              Cancel
            </Button>
            <Button type="submit" disabled={createMutation.isPending}>
              {createMutation.isPending
                ? "Creating..."
                : `Create Banner${files.length > 1 ? "s" : ""}`}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
