"use client";

import { useState, useEffect } from "react";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { FileText, X } from "lucide-react";
import apiClient from "@/lib/axios";
import { toast } from "sonner";
import { cn } from "@/lib/utils";

// Types
interface RewardType {
  id: number;
  name: string;
  type: "Percentage" | "Flat";
}

interface BrandFormData {
  enableCashBack?: boolean;
  cashBackRate?: number;
  enableReward?: boolean;
  rewardTypeId?: number;
  rewardValue?: number;
  orderCountToEarnReward?: number;
  upzCommissionRate?: number;
  contracts: File[];
}

interface ValidationError {
  field: string;
  message: string;
}

interface BusinessSetupStepProps {
  data: BrandFormData;
  onUpdate: (data: Partial<BrandFormData>) => void;
  errors?: ValidationError[];
  isEdit?: boolean;
  existingContracts?: Array<{
    contractDocumentId: number;
    documentUrl: string;
    documentName?: string;
  }>;
}

export function BusinessSetupStep({
  data,
  onUpdate,
  errors = [],
  isEdit = false,
  existingContracts = [],
}: BusinessSetupStepProps) {
  const [rewardTypes, setRewardTypes] = useState<RewardType[]>([]);
  const [isLoadingRewardTypes, setIsLoadingRewardTypes] = useState(false);
  const [displayContracts, setDisplayContracts] = useState<
    Array<{
      file?: File;
      name: string;
      size?: number;
      existing?: boolean;
      url?: string;
      id?: number;
    }>
  >([]);

  // Initialize existing contracts on mount for edit mode
  useEffect(() => {
    if (
      isEdit &&
      existingContracts.length > 0 &&
      displayContracts.length === 0
    ) {
      const contracts = existingContracts.map((contract) => ({
        name:
          contract.documentName || `Contract ${contract.contractDocumentId}`,
        existing: true,
        url: contract.documentUrl,
        id: contract.contractDocumentId,
      }));
      setDisplayContracts(contracts);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isEdit, existingContracts]);

  // Fetch reward types when rewards are enabled
  useEffect(() => {
    if (data.enableReward) {
      fetchRewardTypes();
    }
  }, [data.enableReward]);

  const fetchRewardTypes = async () => {
    setIsLoadingRewardTypes(true);
    try {
      const response = await apiClient.get("/settings/get-reward-types");
      if (response.data?.data && Array.isArray(response.data.data)) {
        setRewardTypes(response.data.data);
      }
    } catch {
      toast.error("Failed to load reward types");
    } finally {
      setIsLoadingRewardTypes(false);
    }
  };

  const getFieldError = (fieldName: string) => {
    return errors.find((error) => error.field === fieldName)?.message;
  };

  const hasError = (fieldName: string) => {
    return !!getFieldError(fieldName);
  };

  const handleContractUpload = (files: FileList | null) => {
    if (!files) return;

    // Add new files to display
    const newDisplayContracts = Array.from(files).map((file) => ({
      file,
      name: file.name,
      size: file.size,
      existing: false,
    }));
    setDisplayContracts([...displayContracts, ...newDisplayContracts]);

    // Update form data with new files
    const newContracts = [...data.contracts, ...Array.from(files)];
    onUpdate({ contracts: newContracts });
  };

  const removeContract = (index: number) => {
    const contract = displayContracts[index];

    // Remove from display
    const newDisplayContracts = displayContracts.filter((_, i) => i !== index);
    setDisplayContracts(newDisplayContracts);

    // If it's a new file, update form data
    if (!contract.existing) {
      const newContracts = data.contracts.filter(
        (file) => file !== contract.file,
      );
      onUpdate({ contracts: newContracts });
    }
  };

  // Get selected reward type
  const selectedRewardType = rewardTypes.find(
    (type) => type.id === data.rewardTypeId,
  );

  // Handle percentage input change (for cashback, commission, and percentage rewards)
  // Stores as percentage (1-100) for display, conversion to decimal happens before submission
  const handlePercentageChange = (value: string, field: string) => {
    const numValue = parseFloat(value);
    if (isNaN(numValue) || value === "") {
      onUpdate({ [field]: undefined });
      return;
    }

    // Clamp between 1 and 100, allow up to 2 decimal places
    const clampedValue = Math.max(
      1,
      Math.min(100, Math.round(numValue * 100) / 100),
    );
    onUpdate({ [field]: clampedValue });
  };

  // Handle reward value change
  const handleRewardValueChange = (value: string) => {
    const numValue = parseFloat(value);
    if (isNaN(numValue) || value === "") {
      onUpdate({ rewardValue: undefined });
      return;
    }

    if (selectedRewardType?.type === "Percentage") {
      // For percentage rewards, clamp between 1 and 100, allow up to 2 decimal places
      const clampedValue = Math.max(
        1,
        Math.min(100, Math.round(numValue * 100) / 100),
      );
      onUpdate({ rewardValue: clampedValue });
    } else {
      // For flat rewards, just ensure it's non-negative
      const clampedValue = Math.max(0, numValue);
      onUpdate({ rewardValue: clampedValue });
    }
  };

  return (
    <div className="space-y-6">
      <div className="space-y-4">
        <h3 className="text-lg font-semibold">Business Configuration</h3>

        <Card>
          <CardHeader>
            <CardTitle className="text-base">Cashback Settings</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center justify-between">
              <Label htmlFor="enableCashBack">Enable Cashback</Label>
              <Switch
                id="enableCashBack"
                checked={data.enableCashBack || false}
                onCheckedChange={(checked) =>
                  onUpdate({ enableCashBack: checked })
                }
              />
            </div>

            {data.enableCashBack && (
              <div className="space-y-2">
                <Label htmlFor="cashBackRate">
                  Cashback Rate (%)
                  <span className="ml-1 text-red-500">*</span>
                </Label>
                <Input
                  id="cashBackRate"
                  type="number"
                  min="1"
                  max="100"
                  step="0.01"
                  value={data.cashBackRate || ""}
                  onChange={(e) =>
                    handlePercentageChange(e.target.value, "cashBackRate")
                  }
                  placeholder="Enter cashback rate (1-100)"
                  className={hasError("cashBackRate") ? "border-red-500" : ""}
                />
                <p className="text-muted-foreground text-xs">
                  Enter a value between 1% and 100%
                </p>
                {hasError("cashBackRate") && (
                  <p className="text-sm text-red-500">
                    {getFieldError("cashBackRate")}
                  </p>
                )}
              </div>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-base">Reward Settings</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center justify-between">
              <Label htmlFor="enableReward">Enable Rewards</Label>
              <Switch
                id="enableReward"
                checked={data.enableReward || false}
                onCheckedChange={(checked) =>
                  onUpdate({ enableReward: checked })
                }
              />
            </div>

            {data.enableReward && (
              <>
                {/* Reward Type Selection */}
                <div className="space-y-2">
                  <Label htmlFor="rewardType">
                    Reward Type
                    <span className="ml-1 text-red-500">*</span>
                  </Label>
                  <Select
                    value={data.rewardTypeId?.toString() || ""}
                    onValueChange={(value) => {
                      onUpdate({ rewardTypeId: parseInt(value) });
                      // Reset reward value when type changes
                      onUpdate({ rewardValue: 0 });
                    }}
                    disabled={isLoadingRewardTypes}
                  >
                    <SelectTrigger
                      id="rewardType"
                      className={cn(
                        "w-full",
                        hasError("rewardTypeId") ? "border-red-500" : "",
                      )}
                    >
                      <SelectValue
                        placeholder={
                          isLoadingRewardTypes
                            ? "Loading..."
                            : "Select reward type"
                        }
                      />
                    </SelectTrigger>
                    <SelectContent>
                      {rewardTypes.map((type) => (
                        <SelectItem key={type.id} value={type.id.toString()}>
                          {type.name} ({type.type})
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  {hasError("rewardTypeId") && (
                    <p className="text-sm text-red-500">
                      {getFieldError("rewardTypeId")}
                    </p>
                  )}
                </div>

                <div className="space-y-2">
                  <Label htmlFor="rewardValue">
                    Reward Value{" "}
                    {selectedRewardType?.type === "Percentage"
                      ? "(%)"
                      : "(Amount)"}
                    <span className="ml-1 text-red-500">*</span>
                  </Label>
                  <Input
                    id="rewardValue"
                    type="number"
                    min={selectedRewardType?.type === "Percentage" ? "1" : "0"}
                    max={
                      selectedRewardType?.type === "Percentage"
                        ? "100"
                        : undefined
                    }
                    step="0.01"
                    value={data.rewardValue || ""}
                    onChange={(e) => handleRewardValueChange(e.target.value)}
                    placeholder={
                      selectedRewardType?.type === "Percentage"
                        ? "Enter percentage (1-100)"
                        : "Enter amount"
                    }
                    className={hasError("rewardValue") ? "border-red-500" : ""}
                  />
                  <p className="text-muted-foreground text-xs">
                    {selectedRewardType?.type === "Percentage"
                      ? "Enter a value between 1% and 100%"
                      : "Enter the reward amount"}
                  </p>
                  {hasError("rewardValue") && (
                    <p className="text-sm text-red-500">
                      {getFieldError("rewardValue")}
                    </p>
                  )}
                </div>

                <div className="space-y-2">
                  <Label htmlFor="orderCount">
                    Orders to Earn Reward
                    <span className="ml-1 text-red-500">*</span>
                  </Label>
                  <Input
                    id="orderCount"
                    type="number"
                    min="1"
                    value={data.orderCountToEarnReward || ""}
                    onChange={(e) =>
                      onUpdate({
                        orderCountToEarnReward: parseInt(e.target.value) || 0,
                      })
                    }
                    placeholder="Number of orders required"
                    className={
                      hasError("orderCountToEarnReward") ? "border-red-500" : ""
                    }
                  />
                  {hasError("orderCountToEarnReward") && (
                    <p className="text-sm text-red-500">
                      {getFieldError("orderCountToEarnReward")}
                    </p>
                  )}
                </div>
              </>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-base">Commission Settings</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              <Label htmlFor="commission">
                UPZ Commission Rate (%)
                <span className="ml-1 text-red-500">*</span>
              </Label>
              <Input
                id="commission"
                type="number"
                min="1"
                max="100"
                step="0.01"
                value={data.upzCommissionRate || ""}
                onChange={(e) =>
                  handlePercentageChange(e.target.value, "upzCommissionRate")
                }
                placeholder="Enter commission rate (1-100)"
                className={
                  hasError("upzCommissionRate") ? "border-red-500" : ""
                }
                required
              />
              <p className="text-muted-foreground text-xs">
                Enter a value between 1% and 100%
              </p>
              {hasError("upzCommissionRate") && (
                <p className="text-sm text-red-500">
                  {getFieldError("upzCommissionRate")}
                </p>
              )}
            </div>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Contract Documents</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            {displayContracts.map((contract, index) => (
              <div
                key={index}
                className="flex items-center justify-between rounded-lg border p-2"
              >
                <div className="flex items-center gap-2">
                  <FileText className="text-muted-foreground h-4 w-4" />
                  <span className="text-sm">{contract.name}</span>
                  <span className="text-muted-foreground text-xs">
                    {contract.existing
                      ? "(Existing)"
                      : `(${((contract.size || 0) / 1024).toFixed(1)} KB)`}
                  </span>
                </div>
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  onClick={() => removeContract(index)}
                >
                  <X className="h-4 w-4" />
                </Button>
              </div>
            ))}
          </div>

          <label className="hover:bg-muted/50 flex cursor-pointer items-center justify-center rounded-lg border-2 border-dashed p-4">
            <div className="text-center">
              <FileText className="text-muted-foreground mx-auto mb-2 h-8 w-8" />
              <span className="text-muted-foreground text-sm">
                Click to upload contracts
              </span>
              <p className="text-muted-foreground mt-1 text-xs">
                Accepted formats: PDF, DOC, DOCX
              </p>
            </div>
            <input
              type="file"
              className="hidden"
              multiple
              accept=".pdf,.doc,.docx"
              onChange={(e) => handleContractUpload(e.target.files)}
            />
          </label>

          {isEdit && existingContracts.length > 0 && (
            <p className="text-muted-foreground text-center text-xs">
              Existing contracts will be kept unless removed
            </p>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
