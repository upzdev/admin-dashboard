"use client";

import { useState } from "react";
import { Banner } from "./banners-data-column";
import { Button } from "@/components/ui/button";
import {
  Plus,
  MoreVertical,
  Eye,
  Pencil,
  Trash2,
  Power,
  Maximize2,
  Target,
  ArrowUpNarrowWide,
} from "lucide-react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Card, CardContent, CardFooter } from "@/components/ui/card";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Badge } from "@/components/ui/badge";
import Image from "next/image";
import { useQuery } from "@tanstack/react-query";
import apiClient from "@/lib/axios";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { ViewBannerDialog } from "./view-banner-dialog";
import { EditBannerDialog } from "./edit-banner-dialog";
import { CreateBannerDialog } from "./create-banner-dialog";
import { SetDimensionsDialog } from "./set-dimensions-dialog";
import { AssignTargetDialog } from "./assign-target-dialog";
import { OrderBannerDialog } from "./order-banner-dialog";

interface Segment {
  name: string;
  code: number;
}

export function BannersTable() {
  const queryClient = useQueryClient();
  const [activeTab, setActiveTab] = useState<string>("");

  // Fetch segments
  const { data: segmentsData, isLoading: isLoadingSegments } = useQuery({
    queryKey: ["banner-segments"],
    queryFn: async () => {
      const response = await apiClient.get("/settings/banner-display-segments");
      return response.data;
    },
  });

  const segments: Segment[] = segmentsData?.data || [];

  // Set initial active tab when segments load
  if (activeTab === "" && segments.length > 0) {
    setActiveTab(segments[0].name);
  }

  // Fetch banners
  const { data: bannersData, isLoading: isLoadingBanners } = useQuery({
    queryKey: ["banners"],
    queryFn: async () => {
      const response = await apiClient.get("/cms/banners");
      return response.data;
    },
  });

  // Delete dialog state
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [bannerToDelete, setBannerToDelete] = useState<Banner | null>(null);

  // View dialog state
  const [viewDialogOpen, setViewDialogOpen] = useState(false);
  const [selectedBanner, setSelectedBanner] = useState<Banner | null>(null);

  // Edit dialog state
  const [editDialogOpen, setEditDialogOpen] = useState(false);
  const [bannerToEdit, setBannerToEdit] = useState<Banner | null>(null);

  // Create dialog state
  const [createDialogOpen, setCreateDialogOpen] = useState(false);

  // Set dimensions dialog state
  const [dimensionsDialogOpen, setDimensionsDialogOpen] = useState(false);
  const [bannerForDimensions, setBannerForDimensions] = useState<Banner | null>(
    null,
  );

  // Assign target dialog state
  const [targetDialogOpen, setTargetDialogOpen] = useState(false);
  const [bannerForTarget, setBannerForTarget] = useState<Banner | null>(null);

  // Order banner dialog state
  const [orderDialogOpen, setOrderDialogOpen] = useState(false);
  const [bannerForOrder, setBannerForOrder] = useState<Banner | null>(null);

  // Group banners by segment
  const bannersBySegment = (bannersData?.data || []).reduce(
    (acc: Record<string, Banner[]>, banner: Banner) => {
      const segment = banner.segment || segments[0]?.name || "";
      if (!acc[segment]) {
        acc[segment] = [];
      }
      acc[segment].push(banner);
      return acc;
    },
    {},
  );

  const isLoading = isLoadingSegments || isLoadingBanners;

  const deleteMutation = useMutation({
    mutationFn: async (banner: Banner) => {
      await apiClient.delete(`/cms/banners/${banner.id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["banners"] });
      toast.success("Banner deleted successfully");
      setDeleteDialogOpen(false);
      setBannerToDelete(null);
    },
    onError: () => {
      toast.error("Failed to delete banner");
    },
  });

  const toggleStatusMutation = useMutation({
    mutationFn: async (banner: Banner) => {
      const response = await apiClient.put(
        `/cms/toggle-banner-status/${banner.id}`,
      );

      if (response.data.hasError) {
        const errorMessage =
          response.data.messages?.[0] || "Failed to update banner status";
        throw new Error(errorMessage);
      }

      return response.data;
    },
    onSuccess: (_, banner) => {
      queryClient.invalidateQueries({ queryKey: ["banners"] });
      toast.success(
        `Banner ${banner.active ? "deactivated" : "activated"} successfully`,
      );
    },
    onError: (error: Error) => {
      toast.error(error.message || "Failed to update banner status");
    },
  });

  const handleView = (banner: Banner) => {
    setSelectedBanner(banner);
    setViewDialogOpen(true);
  };

  const handleEdit = (banner: Banner) => {
    setBannerToEdit(banner);
    setEditDialogOpen(true);
  };

  const handleDelete = (banner: Banner) => {
    setBannerToDelete(banner);
    setDeleteDialogOpen(true);
  };

  const handleToggleStatus = (banner: Banner) => {
    toggleStatusMutation.mutate(banner);
  };

  const handleSetDimensions = (banner: Banner) => {
    setBannerForDimensions(banner);
    setDimensionsDialogOpen(true);
  };

  const handleAssignTarget = (banner: Banner) => {
    setBannerForTarget(banner);
    setTargetDialogOpen(true);
  };

  const handleOrderBanner = (banner: Banner) => {
    setBannerForOrder(banner);
    setOrderDialogOpen(true);
  };

  const confirmDelete = () => {
    if (bannerToDelete) {
      deleteMutation.mutate(bannerToDelete);
    }
  };

  const renderBannerCard = (banner: Banner) => (
    <Card key={banner.id} className="overflow-hidden">
      <CardContent className="p-0">
        <div className="relative h-48 w-full">
          <Image
            src={banner.bannerUrl}
            alt="Banner"
            fill
            className="object-cover"
            sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
          />
        </div>
      </CardContent>
      <CardFooter className="flex items-center justify-between p-4">
        <div className="flex flex-col gap-2">
          <div className="flex items-center gap-2">
            <Badge variant="outline" className="font-normal">
              {banner.target}
            </Badge>
            <Badge variant={banner.active ? "default" : "secondary"}>
              {banner.active ? "Active" : "Inactive"}
            </Badge>
          </div>
          {banner.width && banner.height && (
            <span className="text-muted-foreground text-xs">
              {banner.width} × {banner.height}
            </span>
          )}
        </div>
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" size="icon">
              <MoreVertical className="h-4 w-4" />
              <span className="sr-only">Open menu</span>
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuItem onClick={() => handleView(banner)}>
              <Eye className="mr-2 h-4 w-4" />
              View details
            </DropdownMenuItem>
            <DropdownMenuItem onClick={() => handleEdit(banner)}>
              <Pencil className="mr-2 h-4 w-4" />
              Edit banner
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem onClick={() => handleToggleStatus(banner)}>
              <Power className="mr-2 h-4 w-4" />
              {banner.active ? "Deactivate" : "Activate"}
            </DropdownMenuItem>
            <DropdownMenuItem onClick={() => handleSetDimensions(banner)}>
              <Maximize2 className="mr-2 h-4 w-4" />
              Set dimensions
            </DropdownMenuItem>
            <DropdownMenuItem onClick={() => handleAssignTarget(banner)}>
              <Target className="mr-2 h-4 w-4" />
              Assign target
            </DropdownMenuItem>
            <DropdownMenuItem onClick={() => handleOrderBanner(banner)}>
              <ArrowUpNarrowWide className="mr-2 h-4 w-4" />
              Order banner
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem
              onClick={() => handleDelete(banner)}
              className="text-destructive"
            >
              <Trash2 className="mr-2 h-4 w-4" />
              Delete banner
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </CardFooter>
    </Card>
  );

  return (
    <>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold">Banner Manager</h1>
            <p className="text-muted-foreground">
              Manage banners and promotional content
            </p>
          </div>
          <Button onClick={() => setCreateDialogOpen(true)}>
            <Plus className="mr-2 h-4 w-4" />
            Create Banner
          </Button>
        </div>

        <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
          <TabsList
            className="grid w-full"
            style={{
              gridTemplateColumns: `repeat(${segments.length}, minmax(0, 1fr))`,
            }}
          >
            {segments.map((segment: Segment) => (
              <TabsTrigger key={segment.code} value={segment.name}>
                {segment.name}
                {bannersBySegment[segment.name]?.length > 0 && (
                  <span className="bg-primary/10 ml-2 rounded-full px-2 py-0.5 text-xs">
                    {bannersBySegment[segment.name].length}
                  </span>
                )}
              </TabsTrigger>
            ))}
          </TabsList>

          {segments.map((segment: Segment) => (
            <TabsContent
              key={segment.code}
              value={segment.name}
              className="mt-6"
            >
              {isLoading ? (
                <div className="flex items-center justify-center py-12">
                  <p className="text-muted-foreground">Loading banners...</p>
                </div>
              ) : bannersBySegment[segment.name]?.length > 0 ? (
                <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                  {bannersBySegment[segment.name].map((banner: Banner) =>
                    renderBannerCard(banner),
                  )}
                </div>
              ) : (
                <div className="flex flex-col items-center justify-center py-12 text-center">
                  <p className="text-muted-foreground">
                    No banners found in {segment.name} segment
                  </p>
                  <Button
                    variant="outline"
                    className="mt-4"
                    onClick={() => setCreateDialogOpen(true)}
                  >
                    <Plus className="mr-2 h-4 w-4" />
                    Create Banner
                  </Button>
                </div>
              )}
            </TabsContent>
          ))}
        </Tabs>
      </div>

      {/* View Banner Dialog */}
      <ViewBannerDialog
        open={viewDialogOpen}
        onOpenChange={setViewDialogOpen}
        banner={selectedBanner}
      />

      {/* Create Banner Dialog */}
      <CreateBannerDialog
        open={createDialogOpen}
        onOpenChange={setCreateDialogOpen}
        onSuccess={() => {
          queryClient.invalidateQueries({ queryKey: ["banners"] });
        }}
      />

      {/* Edit Banner Dialog */}
      <EditBannerDialog
        open={editDialogOpen}
        onOpenChange={setEditDialogOpen}
        banner={bannerToEdit}
        onSuccess={() => {
          queryClient.invalidateQueries({ queryKey: ["banners"] });
        }}
      />

      {/* Set Dimensions Dialog */}
      <SetDimensionsDialog
        open={dimensionsDialogOpen}
        onOpenChange={setDimensionsDialogOpen}
        banner={bannerForDimensions}
        onSuccess={() => {
          queryClient.invalidateQueries({ queryKey: ["banners"] });
        }}
      />

      {/* Assign Target Dialog */}
      <AssignTargetDialog
        open={targetDialogOpen}
        onOpenChange={setTargetDialogOpen}
        banner={bannerForTarget}
        onSuccess={() => {
          queryClient.invalidateQueries({ queryKey: ["banners"] });
        }}
      />

      {/* Order Banner Dialog */}
      <OrderBannerDialog
        open={orderDialogOpen}
        onOpenChange={setOrderDialogOpen}
        banner={bannerForOrder}
        onSuccess={() => {
          queryClient.invalidateQueries({ queryKey: ["banners"] });
        }}
      />

      {/* Delete Confirmation Dialog */}
      <AlertDialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Are you sure?</AlertDialogTitle>
            <AlertDialogDescription>
              This will permanently delete this banner. This action cannot be
              undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={confirmDelete}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}
