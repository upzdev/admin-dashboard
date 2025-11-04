"use client";

import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { MessageSquare, Smartphone, KeyRound } from "lucide-react";

import { Button } from "@/components/ui/button";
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
import { Label } from "@/components/ui/label";
import { Card, CardContent } from "@/components/ui/card";
import { Staff, ResetPasswordChannel } from "@/types/staff";
import { resetStaffPassword } from "@/services/staff-service";

interface ResetPasswordDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  staff: Staff | null;
}

export function ResetPasswordDialog({ 
  open, 
  onOpenChange, 
  staff 
}: ResetPasswordDialogProps) {
  const queryClient = useQueryClient();
  const [selectedChannel, setSelectedChannel] = useState<ResetPasswordChannel>("Sms");

  const resetPasswordMutation = useMutation({
    mutationFn: async ({ staffId, channel }: { staffId: string; channel: ResetPasswordChannel }) => {
      return await resetStaffPassword(staffId, channel);
    },
    onSuccess: () => {
      const channelName = selectedChannel === "Sms" ? "SMS" : "WhatsApp";
      toast.success(`Password reset ${channelName} sent successfully`);
      queryClient.invalidateQueries({ queryKey: ["staff"] });
      handleClose();
    },
    onError: (error: Error) => {
      const errorMessage = error?.message || "Failed to reset password";
      toast.error(errorMessage);
    },
  });

  const handleClose = () => {
    onOpenChange(false);
    setSelectedChannel("Sms");
  };

  const handleResetPassword = () => {
    if (!staff?.staffId) {
      toast.error("No staff member selected");
      return;
    }

    resetPasswordMutation.mutate({
      staffId: staff.staffId,
      channel: selectedChannel,
    });
  };

  const channelOptions = [
    {
      value: "Sms" as ResetPasswordChannel,
      label: "SMS",
      description: "Send reset link via SMS to mobile number",
      icon: Smartphone,
    },
    {
      value: "WhatsApp" as ResetPasswordChannel,
      label: "WhatsApp",
      description: "Send reset link via WhatsApp message",
      icon: MessageSquare,
    },
  ];

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="w-[95vw] max-w-md mx-auto sm:w-full">
        <DialogHeader className="space-y-3">
          <DialogTitle className="flex items-center gap-2 text-lg sm:text-xl">
            <KeyRound className="h-5 w-5 flex-shrink-0" />
            Reset Password
          </DialogTitle>
          <DialogDescription className="text-sm sm:text-base">
            Choose how to send the password reset instructions to{" "}
            <span className="font-semibold break-words">
              {staff?.name || staff?.email}
            </span>
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4 py-2">
          <div className="space-y-3">
            <Label htmlFor="channel" className="text-sm font-medium">Delivery Method</Label>
            <Select
              value={selectedChannel}
              onValueChange={(value: ResetPasswordChannel) => setSelectedChannel(value)}
            >
              <SelectTrigger className="w-full h-11">
                <SelectValue placeholder="Select delivery method" />
              </SelectTrigger>
              <SelectContent>
                {channelOptions.map((option) => {
                  const IconComponent = option.icon;
                  return (
                    <SelectItem key={option.value} value={option.value} className="py-3">
                      <div className="flex items-center gap-3">
                        <IconComponent className="h-4 w-4 flex-shrink-0" />
                        <span className="text-sm">{option.label}</span>
                      </div>
                    </SelectItem>
                  );
                })}
              </SelectContent>
            </Select>
          </div>

          {/* Channel Information Card */}
          <Card className="border-muted">
            <CardContent className="p-4">
              {channelOptions.map((option) => {
                if (option.value === selectedChannel) {
                  const IconComponent = option.icon;
                  return (
                    <div key={option.value} className="flex items-start gap-3">
                      <IconComponent className="h-5 w-5 text-muted-foreground mt-0.5 flex-shrink-0" />
                      <div className="space-y-2 min-w-0 flex-1">
                        <p className="text-sm font-medium">{option.label}</p>
                        <p className="text-xs sm:text-sm text-muted-foreground leading-relaxed">
                          {option.description}
                        </p>
                        <div className="text-xs text-muted-foreground">
                          <span className="font-medium">Mobile:</span>{" "}
                          <span className="break-all">{staff?.mobile || "Not available"}</span>
                        </div>
                      </div>
                    </div>
                  );
                }
                return null;
              })}
            </CardContent>
          </Card>
        </div>

        <DialogFooter className="flex flex-col-reverse sm:flex-row gap-3 sm:gap-2 pt-4 sm:pt-6">
          <Button
            variant="outline"
            onClick={handleClose}
            disabled={resetPasswordMutation.isPending}
            className="w-full sm:w-auto h-10 sm:h-11 text-sm sm:text-base"
          >
            Cancel
          </Button>
          <Button
            onClick={handleResetPassword}
            disabled={resetPasswordMutation.isPending || !staff?.mobile}
            className="w-full sm:w-auto h-10 sm:h-11 text-sm sm:text-base"
          >
            {resetPasswordMutation.isPending ? "Sending..." : "Send Reset Instructions"}
          </Button>
        </DialogFooter>

        {!staff?.mobile && (
          <div className="text-xs sm:text-sm text-amber-700 bg-amber-50 border border-amber-200 p-3 rounded-md mt-4">
            <strong>Note:</strong> No mobile number available for this staff member. 
            Please update their profile with a valid mobile number first.
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}