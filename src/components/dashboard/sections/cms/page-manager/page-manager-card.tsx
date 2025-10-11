"use client";

import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";
import { Plus, FileText } from "lucide-react";
import apiClient from "@/lib/axios";
import { CreatePageDialog } from "./create-page-dialog";
import { MarkdownViewer } from "./markdown-viewer";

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

export function PageManagerCard() {
  const [selectedPageType, setSelectedPageType] = useState<number | null>(null);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editPageType, setEditPageType] = useState<number | null>(null);

  // Fetch page types
  const { data: pageTypesData, isLoading: isLoadingPageTypes } = useQuery({
    queryKey: ["page-types"],
    queryFn: async () => {
      const response = await apiClient.get<PageTypesResponse>(
        "/settings/page-types",
      );
      return response.data;
    },
  });

  // Fetch page content when a page type is selected
  const { data: pageContent, isLoading: isLoadingContent } = useQuery({
    queryKey: ["page-content", selectedPageType],
    queryFn: async () => {
      if (!selectedPageType) return null;
      const response = await apiClient.get<PageContentResponse>(
        `/cms/pages/${selectedPageType}`,
      );
      return response.data;
    },
    enabled: !!selectedPageType,
  });

  const selectedPageName = pageTypesData?.data.find(
    (pt) => pt.code === selectedPageType,
  )?.name;

  return (
    <>
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold">Page Manager</h1>
            <p className="text-muted-foreground">
              Manage content pages for your application
            </p>
          </div>
          <Button
            onClick={() => {
              setEditPageType(null);
              setDialogOpen(true);
            }}
          >
            <Plus className="mr-2 h-4 w-4" />
            Create Page
          </Button>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Select Page</CardTitle>
            <CardDescription>
              Choose a page type to view or edit its content
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="space-y-2">
              <Label htmlFor="pageTypeSelect">Page Type</Label>
              {isLoadingPageTypes ? (
                <Skeleton className="h-10 w-full" />
              ) : (
                <Select
                  value={selectedPageType?.toString()}
                  onValueChange={(value) => setSelectedPageType(Number(value))}
                >
                  <SelectTrigger id="pageTypeSelect">
                    <SelectValue placeholder="Select a page to view" />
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

            {selectedPageType && (
              <div className="space-y-4">
                {isLoadingContent ? (
                  <div className="space-y-3">
                    <Skeleton className="h-4 w-32" />
                    <Skeleton className="h-32 w-full" />
                  </div>
                ) : pageContent?.data ? (
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <Label className="text-base">{selectedPageName}</Label>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => {
                          setEditPageType(selectedPageType);
                          setDialogOpen(true);
                        }}
                      >
                        Edit
                      </Button>
                    </div>
                    <div className="bg-muted/50 rounded-lg border p-4">
                      <MarkdownViewer content={pageContent.data.content} />
                    </div>
                  </div>
                ) : (
                  <div className="flex flex-col items-center justify-center rounded-lg border border-dashed py-12 text-center">
                    <div className="bg-muted flex h-16 w-16 items-center justify-center rounded-full">
                      <FileText className="text-muted-foreground h-8 w-8" />
                    </div>
                    <h3 className="mt-4 text-lg font-semibold">
                      No content available
                    </h3>
                    <p className="text-muted-foreground mt-2 text-sm">
                      This page hasn&apos;t been created yet
                    </p>
                    <Button
                      onClick={() => {
                        setEditPageType(null);
                        setDialogOpen(true);
                      }}
                      className="mt-4"
                      size="sm"
                    >
                      <Plus className="mr-2 h-4 w-4" />
                      Create Content
                    </Button>
                  </div>
                )}
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      <CreatePageDialog
        open={dialogOpen}
        onOpenChange={setDialogOpen}
        editPageType={editPageType}
        onSuccess={() => {
          // Refetch if we have a selected page type
          if (selectedPageType) {
            // The query will auto-refetch due to query invalidation
          }
        }}
      />
    </>
  );
}
