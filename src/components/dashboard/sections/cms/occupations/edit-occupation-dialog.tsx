import { useState, useEffect } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";
import { toast } from "sonner";
import apiClient from "@/lib/axios";

interface EditOccupationDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  occupationId: number | null;
  onSuccess?: () => void;
}

interface OccupationResponse {
  data: {
    id: number;
    nameEn: string;
    nameAr: string;
  };
  success: boolean;
  hasError: boolean;
  messages: string[];
  code: number;
}

interface UpdateOccupationData {
  nameEn: string;
  nameAr: string;
}

export function EditOccupationDialog({
  open,
  onOpenChange,
  occupationId,
  onSuccess,
}: EditOccupationDialogProps) {
  const [formData, setFormData] = useState<UpdateOccupationData>({
    nameEn: "",
    nameAr: "",
  });

  // Fetch occupation data
  const { data, isLoading } = useQuery({
    queryKey: ["occupation", occupationId],
    queryFn: async () => {
      if (!occupationId) return null;
      const response = await apiClient.get<OccupationResponse>(
        `/cms/occupation/${occupationId}`,
      );
      return response.data;
    },
    enabled: !!occupationId && open,
  });

  // Update form when data is loaded
  useEffect(() => {
    if (data?.data) {
      setFormData({
        nameEn: data.data.nameEn,
        nameAr: data.data.nameAr,
      });
    }
  }, [data]);

  // Update mutation
  const updateMutation = useMutation({
    mutationFn: async (data: UpdateOccupationData) => {
      if (!occupationId) return;
      await apiClient.put(`/cms/occupation/${occupationId}`, data);
    },
    onSuccess: () => {
      toast.success("Occupation updated successfully");
      onOpenChange(false);
      onSuccess?.();
    },
    onError: () => {
      toast.error("Failed to update occupation");
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    // Basic validation
    if (!formData.nameEn.trim() || !formData.nameAr.trim()) {
      toast.error("Please fill in all fields");
      return;
    }

    updateMutation.mutate(formData);
  };

  const handleChange = (field: keyof UpdateOccupationData, value: string) => {
    setFormData((prev) => ({
      ...prev,
      [field]: value,
    }));
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[425px]">
        <form onSubmit={handleSubmit}>
          <DialogHeader>
            <DialogTitle>Edit Occupation</DialogTitle>
            <DialogDescription>Update the occupation details</DialogDescription>
          </DialogHeader>

          {isLoading ? (
            <div className="space-y-4 py-4">
              <div className="space-y-2">
                <Skeleton className="h-4 w-24" />
                <Skeleton className="h-10 w-full" />
              </div>
              <div className="space-y-2">
                <Skeleton className="h-4 w-24" />
                <Skeleton className="h-10 w-full" />
              </div>
            </div>
          ) : (
            <div className="space-y-4 py-4">
              <div className="space-y-2">
                <Label htmlFor="nameEn">Name (English)</Label>
                <Input
                  id="nameEn"
                  value={formData.nameEn}
                  onChange={(e) => handleChange("nameEn", e.target.value)}
                  placeholder="Enter English name"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="nameAr">Name (Arabic)</Label>
                <Input
                  id="nameAr"
                  value={formData.nameAr}
                  onChange={(e) => handleChange("nameAr", e.target.value)}
                  placeholder="Enter Arabic name"
                  className="text-right"
                  dir="rtl"
                />
              </div>
            </div>
          )}

          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              disabled={isLoading || updateMutation.isPending}
            >
              {updateMutation.isPending ? "Saving..." : "Save Changes"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
