"use client";

import { useState } from "react";
import { useMutation } from "@tanstack/react-query";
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
import { Textarea } from "@/components/ui/textarea";
import { toast } from "sonner";
import apiClient from "@/lib/axios";

interface CreateOfferDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSuccess?: () => void;
}

interface CreateOfferData {
  offerTitle: string;
  brand: string;
  offerType: string;
  expiry: string;
  remainingCount: number;
  target: string;
  description?: string;
}

export function CreateOfferDialog({
  open,
  onOpenChange,
  onSuccess,
}: CreateOfferDialogProps) {
  const [offerTitle, setOfferTitle] = useState("");
  const [brand, setBrand] = useState("");
  const [offerType, setOfferType] = useState("");
  const [expiry, setExpiry] = useState("");
  const [remainingCount, setRemainingCount] = useState("");
  const [target, setTarget] = useState("");
  const [description, setDescription] = useState("");

  const createMutation = useMutation({
    mutationFn: async (data: CreateOfferData) => {
      const response = await apiClient.post("/offer/create", data);

      if (response.data.hasError) {
        const errorMessage =
          response.data.messages?.join(", ") || "Failed to create offer";
        throw new Error(errorMessage);
      }

      return response.data;
    },
    onSuccess: () => {
      toast.success("Offer created successfully");
      resetForm();
      onOpenChange(false);
      onSuccess?.();
    },
    onError: (error: Error) => {
      toast.error(error.message || "Failed to create offer");
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (!offerTitle.trim()) {
      toast.error("Please enter an offer title");
      return;
    }

    if (!brand.trim()) {
      toast.error("Please enter a brand name");
      return;
    }

    if (!offerType) {
      toast.error("Please select an offer type");
      return;
    }

    if (!expiry) {
      toast.error("Please select an expiry date");
      return;
    }

    if (!remainingCount || parseInt(remainingCount) < 0) {
      toast.error("Please enter a valid remaining count");
      return;
    }

    if (!target) {
      toast.error("Please select a target audience");
      return;
    }

    const data: CreateOfferData = {
      offerTitle: offerTitle.trim(),
      brand: brand.trim(),
      offerType,
      expiry,
      remainingCount: parseInt(remainingCount),
      target,
    };

    if (description.trim()) {
      data.description = description.trim();
    }

    createMutation.mutate(data);
  };

  const resetForm = () => {
    setOfferTitle("");
    setBrand("");
    setOfferType("");
    setExpiry("");
    setRemainingCount("");
    setTarget("");
    setDescription("");
  };

  const handleOpenChange = (newOpen: boolean) => {
    if (!newOpen && !createMutation.isPending) {
      resetForm();
    }
    onOpenChange(newOpen);
  };

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent className="sm:max-w-[600px]">
        <form onSubmit={handleSubmit}>
          <DialogHeader>
            <DialogTitle>Create Offer</DialogTitle>
            <DialogDescription>Add a new offer to the system</DialogDescription>
          </DialogHeader>

          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="offerTitle">Offer Title *</Label>
              <Input
                id="offerTitle"
                placeholder="Buy 1 Get 1 free"
                value={offerTitle}
                onChange={(e) => setOfferTitle(e.target.value)}
                disabled={createMutation.isPending}
                required
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="brand">Brand *</Label>
                <Input
                  id="brand"
                  placeholder="Brand name"
                  value={brand}
                  onChange={(e) => setBrand(e.target.value)}
                  disabled={createMutation.isPending}
                  required
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="offerType">Offer Type *</Label>
                <Select value={offerType} onValueChange={setOfferType}>
                  <SelectTrigger id="offerType" className="w-full">
                    <SelectValue placeholder="Select type" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="OFFER">Offer</SelectItem>
                    <SelectItem value="DEAL">Deal</SelectItem>
                    <SelectItem value="PROMOTION">Promotion</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="expiry">Expiry Date *</Label>
                <Input
                  id="expiry"
                  type="date"
                  value={expiry}
                  onChange={(e) => setExpiry(e.target.value)}
                  disabled={createMutation.isPending}
                  min={new Date().toISOString().split("T")[0]}
                  required
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="remainingCount">Remaining Count *</Label>
                <Input
                  id="remainingCount"
                  type="number"
                  placeholder="100"
                  value={remainingCount}
                  onChange={(e) => setRemainingCount(e.target.value)}
                  disabled={createMutation.isPending}
                  min="0"
                  required
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="target">Target Audience *</Label>
              <Select value={target} onValueChange={setTarget}>
                <SelectTrigger id="target" className="w-full">
                  <SelectValue placeholder="Select target" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="All">All Users</SelectItem>
                  <SelectItem value="Specific">Specific Users</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="description">Description (Optional)</Label>
              <Textarea
                id="description"
                placeholder="Enter offer description..."
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                disabled={createMutation.isPending}
                rows={3}
              />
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
              {createMutation.isPending ? "Creating..." : "Create Offer"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
