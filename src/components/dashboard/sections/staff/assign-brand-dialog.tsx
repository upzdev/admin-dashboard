"use client";

import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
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
import { Loader2, Building2 } from "lucide-react";
import { toast } from "sonner";
import apiClient from "@/lib/axios";
import { Staff } from "@/types/staff";
import { Brand, BrandsResponse } from "@/types/brand";

interface AssignBrandDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  staff: Staff | null;
  onSuccess?: () => void;
}

export function AssignBrandDialog({
  open,
  onOpenChange,
  staff,
  onSuccess,
}: AssignBrandDialogProps) {
  const queryClient = useQueryClient();
  const [selectedBrandId, setSelectedBrandId] = useState<string>("");

  // Fetch brands
  const { data: brandsResponse, isLoading: isLoadingBrands } = useQuery({
    queryKey: ["brands"],
    queryFn: async (): Promise<BrandsResponse> => {
      const response = await apiClient.get<BrandsResponse>("/brand/list");
      
      if (response.data.hasError) {
        throw new Error(response.data.messages?.join(", ") || "Failed to fetch brands");
      }
      
      return response.data;
    },
    enabled: open,
  });

  const brands = brandsResponse?.data || [];

  // Assign brand mutation
  const assignBrandMutation = useMutation({
    mutationFn: async ({ brandId, staffId }: { brandId: string; staffId: string }) => {
      const response = await apiClient.put(`/staff/assign-to-brand/${brandId}/${staffId}`);
      
      if (response.data?.hasError) {
        throw new Error(response.data.messages?.join(", ") || "Failed to assign staff to brand");
      }
      
      return response.data;
    },
    onSuccess: () => {
      toast.success("Staff successfully assigned to brand");
      queryClient.invalidateQueries({ queryKey: ["staff"] });
      queryClient.invalidateQueries({ queryKey: ["staff-details", staff?.staffId] });
      onSuccess?.();
      handleClose();
    },
    onError: (error: Error) => {
      toast.error(error.message || "Failed to assign staff to brand");
    },
  });

  const handleAssign = () => {
    if (!selectedBrandId || !staff?.staffId) {
      toast.error("Please select a brand");
      return;
    }

    assignBrandMutation.mutate({
      brandId: selectedBrandId,
      staffId: staff.staffId,
    });
  };

  const handleClose = () => {
    setSelectedBrandId("");
    onOpenChange(false);
  };

  if (!staff) return null;

  return (
    <Dialog open={open} onOpenChange={handleClose}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Building2 className="h-5 w-5" />
            Assign to Brand
          </DialogTitle>
          <DialogDescription>
            Assign <span className="font-medium">{staff.name}</span> to a brand. This will give them access to manage that brand&apos;s operations.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4 py-4">
          <div className="space-y-2">
            <Label htmlFor="brand-select">Select Brand</Label>
            {isLoadingBrands ? (
              <div className="flex items-center justify-center py-8">
                <Loader2 className="h-6 w-6 animate-spin" />
                <span className="ml-2 text-sm text-muted-foreground">Loading brands...</span>
              </div>
            ) : (
              <Select value={selectedBrandId} onValueChange={setSelectedBrandId}>
                <SelectTrigger id="brand-select" className="w-full">
                  <SelectValue placeholder="Choose a brand..." />
                </SelectTrigger>
                <SelectContent>
                  {brands.map((brand) => (
                    <SelectItem key={brand.brandId} value={brand.brandId}>
                      {brand.brandName}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            )}
          </div>

          {brands.length === 0 && !isLoadingBrands && (
            <div className="text-center py-8 text-muted-foreground">
              <Building2 className="h-12 w-12 mx-auto mb-2 opacity-50" />
              <p>No brands available</p>
            </div>
          )}
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={handleClose} disabled={assignBrandMutation.isPending}>
            Cancel
          </Button>
          <Button 
            onClick={handleAssign} 
            disabled={!selectedBrandId || assignBrandMutation.isPending || isLoadingBrands}
          >
            {assignBrandMutation.isPending ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Assigning...
              </>
            ) : (
              "Assign to Brand"
            )}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}