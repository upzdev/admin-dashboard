import { useState, useMemo } from "react";
import { useMutation } from "@tanstack/react-query";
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
import { toast } from "sonner";
import apiClient from "@/lib/axios";
import { useAuthStore } from "@/store/auth-store";
import { Plus, Trash2 } from "lucide-react";
import { BrandSelector } from "./brand-selector";
import { AddressGeocoder } from "@/components/ui/address-geocoder";

interface CreateBranchDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSuccess?: () => void;
  brandId?: string;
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

interface CreateBranchData {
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

const DAYS_OF_WEEK: DayOfWeek[] = [
  "MONDAY",
  "TUESDAY",
  "WEDNESDAY",
  "THURSDAY",
  "FRIDAY",
  "SATURDAY",
  "SUNDAY",
];

export function CreateBranchDialog({
  open,
  onOpenChange,
  onSuccess,
  brandId,
}: CreateBranchDialogProps) {
  const user = useAuthStore((state) => state.user);

  // Determine if user is super-admin
  const isSuperAdmin = useMemo(() => {
    return user?.roles.some((role) => role === "SUPER-ADMIN") || false;
  }, [user?.roles]);

  // State for selected brand (for super-admin users)
  const [selectedBrandId, setSelectedBrandId] = useState<string | null>(
    brandId || null,
  );

  const [formData, setFormData] = useState<CreateBranchData>({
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

  // Create mutation
  const createMutation = useMutation({
    mutationFn: async (data: CreateBranchData) => {
      // Determine endpoint based on user role
      const endpoint = isSuperAdmin ? `/branch/${selectedBrandId}` : `/branch`;

      console.log("Creating branch with:", {
        isSuperAdmin,
        selectedBrandId,
        endpoint,
        data,
      });

      const response = await apiClient.post(endpoint, data);

      if (response.data?.hasError === true) {
        throw new Error(
          response.data.messages?.[0] || "Failed to create branch",
        );
      }

      return response.data;
    },
    onSuccess: () => {
      toast.success("Branch created successfully");
      // Reset form
      resetForm();
      onOpenChange(false);
      onSuccess?.();
    },
    onError: (error: Error) => {
      const errorMessage = error.message || "Failed to create branch";
      toast.error(errorMessage);
    },
  });

  const resetForm = () => {
    setSelectedBrandId(brandId || null);
    setFormData({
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
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    // Basic validation
    if (!formData.branchName.trim()) {
      toast.error("Please enter a branch name");
      return;
    }

    // Validate brand selection for super-admin users
    if (isSuperAdmin && !selectedBrandId) {
      toast.error("Please select a brand");
      return;
    }

    if (formData.workingPeriods.length === 0) {
      toast.error("Please add at least one working period");
      return;
    }

    // Validate working periods
    for (const period of formData.workingPeriods) {
      if (!period.timeFrom || !period.timeTo) {
        toast.error("Please fill in all working period times");
        return;
      }
      if (period.timeFrom >= period.timeTo) {
        toast.error(
          "Start time must be before end time for all working periods",
        );
        return;
      }
    }

    if (!formData.branchLocation.country.trim()) {
      toast.error("Please enter a country");
      return;
    }

    if (!formData.branchLocation.city.trim()) {
      toast.error("Please enter a city");
      return;
    }

    if (!formData.branchLocation.area.trim()) {
      toast.error("Please enter an area");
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

    // Validate that super-admin has brandId
    if (isSuperAdmin && !brandId) {
      toast.error("Brand ID is required for super-admin users");
      return;
    }

    createMutation.mutate(formData);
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

  const handleOpenChange = (newOpen: boolean) => {
    if (!newOpen && !createMutation.isPending) {
      resetForm();
    }
    onOpenChange(newOpen);
  };

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent className="mx-4 max-h-[90vh] w-[95vw] max-w-3xl overflow-y-auto sm:max-w-3xl">
        <DialogHeader>
          <DialogTitle>Create New Branch</DialogTitle>
          <DialogDescription>
            Add a new branch with location details and working hours
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="overflow-hidden">
          <div className="space-y-6">
            {/* Brand Selection (Super Admin Only) */}
            {isSuperAdmin && (
              <div className="space-y-4">
                <h4 className="font-medium">Brand Selection</h4>
                <BrandSelector
                  selectedBrandId={selectedBrandId}
                  onBrandChange={setSelectedBrandId}
                />
              </div>
            )}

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
                  disabled={createMutation.isPending}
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
                  disabled={createMutation.isPending}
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
                      disabled={createMutation.isPending}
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
                      disabled={createMutation.isPending}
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
                      disabled={createMutation.isPending}
                    />
                  </div>

                  {formData.workingPeriods.length > 1 && (
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={() => removeWorkingPeriod(index)}
                      disabled={createMutation.isPending}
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
                disabled={createMutation.isPending}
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
                    disabled={createMutation.isPending}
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
                    disabled={createMutation.isPending}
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
                    disabled={createMutation.isPending}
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
                    disabled={createMutation.isPending}
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="buildingNo">Building Number *</Label>
                  <Input
                    id="buildingNo"
                    value={formData.branchLocation.buildingNo}
                    onChange={(e) =>
                      handleChange("branchLocation.buildingNo", e.target.value)
                    }
                    placeholder="Enter building number"
                    disabled={createMutation.isPending}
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
                    disabled={createMutation.isPending}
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
                    disabled={createMutation.isPending}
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
                    disabled={createMutation.isPending}
                    readOnly
                  />
                </div>
              </div>
            </div>
          </div>

          <DialogFooter className="mt-6 flex-col gap-2 sm:flex-row sm:gap-0">
            <Button
              type="button"
              variant="outline"
              onClick={() => handleOpenChange(false)}
              disabled={createMutation.isPending}
              className="w-full sm:w-auto"
            >
              Cancel
            </Button>
            <Button
              type="submit"
              disabled={createMutation.isPending}
              className="w-full sm:w-auto"
            >
              {createMutation.isPending ? "Creating..." : "Create Branch"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
