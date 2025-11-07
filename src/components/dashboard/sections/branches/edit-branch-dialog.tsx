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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { toast } from "sonner";
import apiClient from "@/lib/axios";
import { Branch } from "@/types/branch";
import { Plus, Trash2 } from "lucide-react";
import { AddressGeocoder } from "@/components/ui/address-geocoder";

interface EditBranchDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  branchId: number | null;
  onSuccess?: () => void;
}

type DayOfWeek =
  | "MONDAY"
  | "TUESDAY"
  | "WEDNESDAY"
  | "THURSDAY"
  | "FRIDAY"
  | "SATURDAY"
  | "SUNDAY";

interface WorkingPeriod {
  dayOfWeek: DayOfWeek;
  timeFrom: string;
  timeTo: string;
}

interface UpdateBranchData {
  branchName: string;
  workingPeriods: WorkingPeriod[];
  branchLocation: {
    longitude: number;
    latitude: number;
    country: string;
    buildingNo: string;
    street: string;
    area: string;
    city: string;
    extraAddress: string;
  };
}

interface BranchResponse {
  data: Branch;
  success: boolean;
  hasError: boolean;
  messages: string[];
}

const DAYS_OF_WEEK: DayOfWeek[] = [
  "MONDAY",
  "TUESDAY",
  "WEDNESDAY",
  "THURSDAY",
  "FRIDAY",
  "SATURDAY",
  "SUNDAY",
];

export function EditBranchDialog({
  open,
  onOpenChange,
  branchId,
  onSuccess,
}: EditBranchDialogProps) {
  const [formData, setFormData] = useState<UpdateBranchData>({
    branchName: "",
    workingPeriods: [
      {
        dayOfWeek: "MONDAY",
        timeFrom: "09:00",
        timeTo: "17:00",
      },
    ],
    branchLocation: {
      longitude: 0,
      latitude: 0,
      country: "",
      buildingNo: "",
      street: "",
      area: "",
      city: "",
      extraAddress: "",
    },
  });

  // Fetch branch data
  const { data, isLoading } = useQuery({
    queryKey: ["branch", branchId],
    queryFn: async () => {
      if (!branchId) return null;
      const response = await apiClient.get<BranchResponse>(
        `/branch/${branchId}`,
      );
      return response.data;
    },
    enabled: !!branchId && open,
  });

  // Update form when data is loaded
  useEffect(() => {
    if (data?.data) {
      setFormData({
        branchName: data.data.branchName,
        workingPeriods: data.data.workingPeriods || [
          {
            dayOfWeek: "MONDAY",
            timeFrom: "09:00",
            timeTo: "17:00",
          },
        ],
        branchLocation: {
          longitude: data.data.branchLocation.longitude,
          latitude: data.data.branchLocation.latitude,
          country: data.data.branchLocation.country,
          buildingNo: data.data.branchLocation.buildingNo,
          street: data.data.branchLocation.street,
          area: data.data.branchLocation.area || "",
          city: data.data.branchLocation.city || "",
          extraAddress: data.data.branchLocation.extraAddress || "",
        },
      });
    }
  }, [data]);

  // Update mutation
  const updateMutation = useMutation({
    mutationFn: async (data: UpdateBranchData) => {
      if (!branchId) return;
      const response = await apiClient.put(`/branch/${branchId}`, data);

      if (response.data?.hasError === true) {
        throw new Error(
          response.data.messages?.[0] || "Failed to update branch",
        );
      }

      return response.data;
    },
    onSuccess: () => {
      toast.success("Branch updated successfully");
      onOpenChange(false);
      onSuccess?.();
    },
    onError: (error: Error) => {
      const errorMessage = error.message || "Failed to update branch";
      toast.error(errorMessage);
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    // Basic validation
    if (!formData.branchName.trim()) {
      toast.error("Please enter a branch name");
      return;
    }

    if (!formData.workingPeriods.length) {
      toast.error("Please add at least one working period");
      return;
    }

    if (!formData.branchLocation.country.trim()) {
      toast.error("Please enter a country");
      return;
    }

    if (!formData.branchLocation.street.trim()) {
      toast.error("Please enter a street address");
      return;
    }

    if (!formData.branchLocation.buildingNo.trim()) {
      toast.error("Please enter a building number");
      return;
    }

    if (
      isNaN(formData.branchLocation.latitude) ||
      isNaN(formData.branchLocation.longitude)
    ) {
      toast.error("Please enter valid latitude and longitude coordinates");
      return;
    }

    updateMutation.mutate(formData);
  };

  const handleChange = (field: string, value: string | number) => {
    if (field.startsWith("branchLocation.")) {
      const locationField = field.replace("branchLocation.", "");
      setFormData((prev) => ({
        ...prev,
        branchLocation: {
          ...prev.branchLocation,
          [locationField]: value,
        },
      }));
    } else {
      setFormData((prev) => ({
        ...prev,
        [field]: value,
      }));
    }
  };

  const addWorkingPeriod = () => {
    setFormData((prev) => ({
      ...prev,
      workingPeriods: [
        ...prev.workingPeriods,
        {
          dayOfWeek: "MONDAY",
          timeFrom: "09:00",
          timeTo: "17:00",
        },
      ],
    }));
  };

  const removeWorkingPeriod = (index: number) => {
    setFormData((prev) => ({
      ...prev,
      workingPeriods: prev.workingPeriods.filter((_, i) => i !== index),
    }));
  };

  const updateWorkingPeriod = (
    index: number,
    field: keyof WorkingPeriod,
    value: string,
  ) => {
    setFormData((prev) => ({
      ...prev,
      workingPeriods: prev.workingPeriods.map((period, i) =>
        i === index ? { ...period, [field]: value } : period,
      ),
    }));
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="mx-4 max-h-[90vh] w-[95vw] max-w-2xl overflow-y-auto sm:max-w-2xl">
        <DialogHeader>
          <DialogTitle>Edit Branch</DialogTitle>
          <DialogDescription>
            Update branch information and location details
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="w-full overflow-hidden">
          {isLoading ? (
            <div className="space-y-4">
              <Skeleton className="h-4 w-1/4" />
              <Skeleton className="h-10 w-full" />
              <Skeleton className="h-4 w-1/4" />
              <Skeleton className="h-10 w-full" />
              <Skeleton className="h-20 w-full" />
            </div>
          ) : (
            <div className="space-y-6">
              {/* Basic Information */}
              <div className="space-y-4">
                <h4 className="font-medium">Basic Information</h4>

                <div className="space-y-2">
                  <Label htmlFor="branchName">Branch Name *</Label>
                  <Input
                    id="branchName"
                    value={formData.branchName}
                    onChange={(e) => handleChange("branchName", e.target.value)}
                    placeholder="Enter branch name"
                    disabled={updateMutation.isPending}
                  />
                </div>
              </div>

              {/* Working Periods */}
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <h4 className="font-medium">Working Periods *</h4>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={addWorkingPeriod}
                    disabled={updateMutation.isPending}
                  >
                    <Plus className="mr-2 h-4 w-4" />
                    Add Period
                  </Button>
                </div>

                {formData.workingPeriods.map((period, index) => (
                  <div
                    key={index}
                    className="flex flex-col gap-4 rounded-lg border p-4 sm:flex-row sm:items-end"
                  >
                    <div className="flex-1">
                      <Label className="mb-2">Day of Week</Label>
                      <Select
                        value={period.dayOfWeek}
                        onValueChange={(value) =>
                          updateWorkingPeriod(
                            index,
                            "dayOfWeek",
                            value as DayOfWeek,
                          )
                        }
                        disabled={updateMutation.isPending}
                      >
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          {DAYS_OF_WEEK.map((day) => (
                            <SelectItem key={day} value={day}>
                              {day.charAt(0) + day.slice(1).toLowerCase()}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>

                    <div className="flex-1">
                      <Label className="mb-2">From</Label>
                      <Input
                        type="time"
                        value={period.timeFrom}
                        onChange={(e) =>
                          updateWorkingPeriod(index, "timeFrom", e.target.value)
                        }
                        disabled={updateMutation.isPending}
                      />
                    </div>

                    <div className="flex-1">
                      <Label className="mb-2">To</Label>
                      <Input
                        type="time"
                        value={period.timeTo}
                        onChange={(e) =>
                          updateWorkingPeriod(index, "timeTo", e.target.value)
                        }
                        disabled={updateMutation.isPending}
                      />
                    </div>

                    {formData.workingPeriods.length > 1 && (
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={() => removeWorkingPeriod(index)}
                        disabled={updateMutation.isPending}
                        className="mt-2 w-full sm:mt-0 sm:w-auto"
                      >
                        <Trash2 className="mr-2 h-4 w-4 sm:mr-0" />
                        <span className="sm:hidden">Remove Period</span>
                      </Button>
                    )}
                  </div>
                ))}
              </div>

              {/* Location Information */}
              <div className="space-y-4">
                <h4 className="font-medium">Location Information</h4>

                {/* Address Geocoder */}
                <AddressGeocoder
                  onAddressSelect={(addressData) => {
                    setFormData((prev) => ({
                      ...prev,
                      branchLocation: {
                        ...prev.branchLocation,
                        latitude: addressData.latitude,
                        longitude: addressData.longitude,
                        country: addressData.country,
                        city: addressData.city,
                        area: addressData.area,
                        street: addressData.street,
                        buildingNo: addressData.buildingNo,
                      },
                    }));
                  }}
                  disabled={updateMutation.isPending}
                  placeholder="Search for branch address..."
                />

                <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                  <div className="space-y-2">
                    <Label htmlFor="country">Country *</Label>
                    <Input
                      id="country"
                      value={formData.branchLocation.country}
                      onChange={(e) =>
                        handleChange("branchLocation.country", e.target.value)
                      }
                      placeholder="Enter country"
                      disabled={updateMutation.isPending}
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="city">City *</Label>
                    <Input
                      id="city"
                      value={formData.branchLocation.city}
                      onChange={(e) =>
                        handleChange("branchLocation.city", e.target.value)
                      }
                      placeholder="Enter city"
                      disabled={updateMutation.isPending}
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="area">Area *</Label>
                    <Input
                      id="area"
                      value={formData.branchLocation.area}
                      onChange={(e) =>
                        handleChange("branchLocation.area", e.target.value)
                      }
                      placeholder="Enter area"
                      disabled={updateMutation.isPending}
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="street">Street *</Label>
                    <Input
                      id="street"
                      value={formData.branchLocation.street}
                      onChange={(e) =>
                        handleChange("branchLocation.street", e.target.value)
                      }
                      placeholder="Enter street address"
                      disabled={updateMutation.isPending}
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="buildingNo">Building Number *</Label>
                    <Input
                      id="buildingNo"
                      value={formData.branchLocation.buildingNo}
                      onChange={(e) =>
                        handleChange(
                          "branchLocation.buildingNo",
                          e.target.value,
                        )
                      }
                      placeholder="Enter building number"
                      disabled={updateMutation.isPending}
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="extraAddress">Extra Address</Label>
                    <Input
                      id="extraAddress"
                      value={formData.branchLocation.extraAddress}
                      onChange={(e) =>
                        handleChange(
                          "branchLocation.extraAddress",
                          e.target.value,
                        )
                      }
                      placeholder="Additional address info (optional)"
                      disabled={updateMutation.isPending}
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                  <div className="space-y-2">
                    <Label htmlFor="latitude">Latitude *</Label>
                    <Input
                      id="latitude"
                      type="number"
                      step="any"
                      value={formData.branchLocation.latitude}
                      onChange={(e) =>
                        handleChange(
                          "branchLocation.latitude",
                          parseFloat(e.target.value) || 0,
                        )
                      }
                      placeholder="Enter latitude"
                      disabled={updateMutation.isPending}
                      readOnly
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="longitude">Longitude *</Label>
                    <Input
                      id="longitude"
                      type="number"
                      step="any"
                      value={formData.branchLocation.longitude}
                      onChange={(e) =>
                        handleChange(
                          "branchLocation.longitude",
                          parseFloat(e.target.value) || 0,
                        )
                      }
                      placeholder="Enter longitude"
                      disabled={updateMutation.isPending}
                      readOnly
                    />
                  </div>
                </div>
              </div>
            </div>
          )}

          <DialogFooter className="mt-6 flex-col gap-2 sm:flex-row sm:gap-0">
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
              disabled={updateMutation.isPending}
              className="w-full sm:w-auto"
            >
              Cancel
            </Button>
            <Button
              type="submit"
              disabled={isLoading || updateMutation.isPending}
              className="w-full sm:w-auto"
            >
              {updateMutation.isPending ? "Saving..." : "Save Changes"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
