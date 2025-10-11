import { useState, useEffect } from "react";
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
import { toast } from "sonner";
import apiClient from "@/lib/axios";

interface CreateContactDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  existingData?: {
    contactEmail: string;
    contactPhone: string;
    contactWhatsAppUrl: string;
  };
  onSuccess?: () => void;
}

interface ContactData {
  contactEmail: string;
  contactPhone: string;
  contactWhatsAppUrl: string;
}

export function CreateContactDialog({
  open,
  onOpenChange,
  existingData,
  onSuccess,
}: CreateContactDialogProps) {
  const [formData, setFormData] = useState<ContactData>({
    contactEmail: "",
    contactPhone: "",
    contactWhatsAppUrl: "",
  });

  // Update form when existing data changes
  useEffect(() => {
    if (existingData) {
      setFormData(existingData);
    } else {
      setFormData({
        contactEmail: "",
        contactPhone: "",
        contactWhatsAppUrl: "",
      });
    }
  }, [existingData, open]);

  const createMutation = useMutation({
    mutationFn: async (data: ContactData) => {
      await apiClient.post("/cms/contact-info", data);
    },
    onSuccess: () => {
      toast.success(
        existingData
          ? "Contact updated successfully"
          : "Contact created successfully",
      );
      onOpenChange(false);
      onSuccess?.();
    },
    onError: () => {
      toast.error("Failed to save contact information");
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    // Basic validation
    if (
      !formData.contactEmail.trim() ||
      !formData.contactPhone.trim() ||
      !formData.contactWhatsAppUrl.trim()
    ) {
      toast.error("Please fill in all fields");
      return;
    }

    // Email validation
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(formData.contactEmail)) {
      toast.error("Please enter a valid email address");
      return;
    }

    // Phone validation (basic)
    if (!formData.contactPhone.startsWith("+")) {
      toast.error("Phone number must start with + and country code");
      return;
    }

    createMutation.mutate(formData);
  };

  const handleChange = (field: keyof ContactData, value: string) => {
    setFormData((prev) => ({
      ...prev,
      [field]: value,
    }));
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[500px]">
        <form onSubmit={handleSubmit}>
          <DialogHeader>
            <DialogTitle>
              {existingData
                ? "Update Contact Information"
                : "Add Contact Information"}
            </DialogTitle>
            <DialogDescription>
              {existingData
                ? "Update the contact details for your application"
                : "Add contact details for your application"}
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="contactEmail">Email Address</Label>
              <Input
                id="contactEmail"
                type="email"
                value={formData.contactEmail}
                onChange={(e) => handleChange("contactEmail", e.target.value)}
                placeholder="contact@example.com"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="contactPhone">Phone Number</Label>
              <Input
                id="contactPhone"
                type="tel"
                value={formData.contactPhone}
                onChange={(e) => handleChange("contactPhone", e.target.value)}
                placeholder="+965992238228"
              />
              <p className="text-muted-foreground text-xs">
                Include country code (e.g., +965)
              </p>
            </div>

            <div className="space-y-2">
              <Label htmlFor="contactWhatsAppUrl">WhatsApp URL</Label>
              <Input
                id="contactWhatsAppUrl"
                type="url"
                value={formData.contactWhatsAppUrl}
                onChange={(e) =>
                  handleChange("contactWhatsAppUrl", e.target.value)
                }
                placeholder="https://wa.me/+9659926800"
              />
              <p className="text-muted-foreground text-xs">
                Format: https://wa.me/+[country code][number]
              </p>
            </div>
          </div>

          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
              disabled={createMutation.isPending}
            >
              Cancel
            </Button>
            <Button type="submit" disabled={createMutation.isPending}>
              {createMutation.isPending
                ? "Saving..."
                : existingData
                  ? "Update"
                  : "Create"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
