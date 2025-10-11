"use client";

import { useState, useEffect } from "react";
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
import { toast } from "sonner";
import apiClient from "@/lib/axios";
import { MarkdownEditor } from "./markdown-editor";
import { Skeleton } from "@/components/ui/skeleton";

interface CreatePageDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSuccess?: () => void;
  editPageType?: number | null;
}

interface PageType {
  name: string;
  code: number;
}

interface PageTypesResponse {
  data: PageType[];
  timestamp: string;
  success: boolean;
  hasError: boolean;
  messages: string[];
  code: number;
  paginated: boolean;
}

interface CreatePageData {
  pageType: number;
  content: string;
}

interface PageContentResponse {
  data: {
    id: number;
    pageType: number;
    content: string;
  };
  timestamp: string;
  success: boolean;
  hasError: boolean;
  messages: string[];
  code: number;
}

export function CreatePageDialog({
  open,
  onOpenChange,
  onSuccess,
  editPageType,
}: CreatePageDialogProps) {
  const [selectedPageType, setSelectedPageType] = useState<number | null>(null);
  const [content, setContent] = useState("");

  const isEditMode = editPageType !== null && editPageType !== undefined;

  // Fetch page types
  const { data: pageTypesData, isLoading: isLoadingPageTypes } = useQuery({
    queryKey: ["page-types"],
    queryFn: async () => {
      const response = await apiClient.get<PageTypesResponse>(
        "/settings/page-types",
      );
      return response.data;
    },
    enabled: open,
  });

  // Fetch existing page content when editing
  const { data: pageContentData, isLoading: isLoadingContent } = useQuery({
    queryKey: ["page-content", editPageType],
    queryFn: async () => {
      if (!editPageType) return null;
      const response = await apiClient.get<PageContentResponse>(
        `/cms/pages/${editPageType}`,
      );
      return response.data;
    },
    enabled: open && isEditMode,
  });

  // Set form data when editing
  useEffect(() => {
    if (isEditMode && editPageType) {
      setSelectedPageType(editPageType);
      if (pageContentData?.data) {
        setContent(pageContentData.data.content);
      }
    } else {
      setSelectedPageType(null);
      setContent("");
    }
  }, [isEditMode, editPageType, pageContentData, open]);

  const createMutation = useMutation({
    mutationFn: async (data: CreatePageData) => {
      await apiClient.post("/cms/pages", data);
    },
    onSuccess: () => {
      toast.success(
        isEditMode ? "Page updated successfully" : "Page created successfully",
      );
      setSelectedPageType(null);
      setContent("");
      onOpenChange(false);
      onSuccess?.();
    },
    onError: () => {
      toast.error(
        isEditMode ? "Failed to update page" : "Failed to create page",
      );
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (selectedPageType === null) {
      toast.error("Please select a page type");
      return;
    }

    if (!content.trim()) {
      toast.error("Please add content to the page");
      return;
    }

    createMutation.mutate({
      pageType: selectedPageType,
      content: content.trim(),
    });
  };

  const handleOpenChange = (newOpen: boolean) => {
    if (!newOpen && !createMutation.isPending) {
      setSelectedPageType(null);
      setContent("");
    }
    onOpenChange(newOpen);
  };

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-[700px]">
        <form onSubmit={handleSubmit}>
          <DialogHeader>
            <DialogTitle>
              {isEditMode ? "Edit Page" : "Create Page"}
            </DialogTitle>
            <DialogDescription>
              {isEditMode
                ? "Update the page content using markdown"
                : "Select a page type and add content using markdown"}
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="pageType">Page Type</Label>
              {isLoadingPageTypes ? (
                <Skeleton className="h-10 w-full" />
              ) : (
                <Select
                  value={selectedPageType?.toString()}
                  onValueChange={(value) => setSelectedPageType(Number(value))}
                  disabled={isEditMode}
                >
                  <SelectTrigger id="pageType">
                    <SelectValue placeholder="Select a page type" />
                  </SelectTrigger>
                  <SelectContent>
                    {pageTypesData?.data.map((pageType) => (
                      <SelectItem
                        key={pageType.code}
                        value={pageType.code.toString()}
                      >
                        {pageType.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              )}
            </div>

            <div className="space-y-2">
              <Label>Content</Label>
              {isLoadingContent ? (
                <Skeleton className="h-[300px] w-full" />
              ) : (
                <MarkdownEditor
                  content={content}
                  onChange={setContent}
                  placeholder="Write your page content here..."
                />
              )}
              <p className="text-muted-foreground text-xs">
                Use the toolbar to format your content
              </p>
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
                ? isEditMode
                  ? "Updating..."
                  : "Creating..."
                : isEditMode
                  ? "Update Page"
                  : "Create Page"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
