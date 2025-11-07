"use client";

import { useEffect, useMemo, useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "@/components/ui/command";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import apiClient from "@/lib/axios";
import { toast } from "sonner";
import { subscribeCustomerToOffer } from "@/services/customer-service";
import type { Customer } from "@/types/customer";
import type { Offer } from "@/components/dashboard/sections/offers/offers-data-column";
import { Badge } from "@/components/ui/badge";
import { Calendar, Target, Ticket } from "lucide-react";
import { format, parseISO, isPast } from "date-fns";

interface SubscribeToOfferDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  customer: Customer | null;
  onSuccess?: () => void;
}

export function SubscribeToOfferDialog({
  open,
  onOpenChange,
  customer,
  onSuccess,
}: SubscribeToOfferDialogProps) {
  const queryClient = useQueryClient();
  const [selectedOffer, setSelectedOffer] = useState<Offer | null>(null);
  const [filter, setFilter] = useState("");

  // Fetch offers when dialog is open
  const {
    data: offers,
    isLoading,
    isError,
  } = useQuery({
    queryKey: ["offers", open],
    queryFn: async () => {
      const response = await apiClient.get("/offer/fetchAll");
      return (response.data?.data || []) as Offer[];
    },
    enabled: open,
  });

  useEffect(() => {
    if (!open) {
      setSelectedOffer(null);
      setFilter("");
    }
  }, [open]);

  const filteredOffers = useMemo(() => {
    if (!Array.isArray(offers)) return [];
    const q = filter.trim().toLowerCase();
    if (!q) return offers;
    return offers.filter((o) =>
      [o.offerTitle, o.brand, o.offerType, o.target]
        .filter(Boolean)
        .some((field) => field.toLowerCase().includes(q)),
    );
  }, [offers, filter]);

  const handleSelectOffer = (offer: Offer) => {
    const expiry = parseISO(offer.expiry);
    const expired = isPast(expiry);
    if (expired) {
      toast.error("This offer has expired and cannot be selected.");
      return;
    }
    setSelectedOffer(offer);
  };

  const subscribeMutation = useMutation({
    mutationFn: async () => {
      if (!customer?.customerId || !selectedOffer)
        throw new Error("Missing required data");
      const res = await subscribeCustomerToOffer(
        customer.customerId,
        selectedOffer.id,
      );
      if (res?.hasError || res?.success === false) {
        throw new Error(res?.messages?.[0] || "Failed to subscribe to offer");
      }
      return res;
    },
    onSuccess: () => {
      toast.success("Customer subscribed to offer successfully");
      queryClient.invalidateQueries({ queryKey: ["customers"] });
      onSuccess?.();
      onOpenChange(false);
    },
    onError: (error: unknown) => {
      const message =
        error instanceof Error ? error.message : "Subscription failed";
      toast.error(message);
    },
  });

  if (!customer) return null;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[720px]">
        <DialogHeader>
          <DialogTitle>Subscribe to Offer</DialogTitle>
          <DialogDescription>
            Select an offer to subscribe{" "}
            <span className="font-medium">
              {customer.fullName || customer.customerId}
            </span>
            .
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4 py-2">
          <div className="space-y-1">
            <Label className="text-sm">Customer</Label>
            <div className="text-muted-foreground text-sm">
              <span className="text-foreground font-medium">
                {customer.fullName || "N/A"}
              </span>
              {/* <span className="mx-2">•</span>
              <span>{customer.customerId}</span> */}
            </div>
          </div>

          <div className="space-y-2">
            <Label className="text-sm">Offer</Label>
            <div className="rounded-md border">
              <Command>
                <CommandInput
                  placeholder="Search offers by title, brand, type..."
                  value={filter}
                  onValueChange={setFilter}
                />
                <CommandList>
                  <CommandEmpty>
                    {isLoading
                      ? "Loading offers..."
                      : isError
                        ? "Failed to load offers"
                        : "No offers found. Try adjusting your search."}
                  </CommandEmpty>
                  <CommandGroup>
                    <div className="max-h-[320px] overflow-y-auto overscroll-contain">
                      {filteredOffers.map((offer) => {
                        const expiry = parseISO(offer.expiry);
                        const expired = isPast(expiry);
                        const selected = selectedOffer?.id === offer.id;
                        return (
                          <CommandItem
                            key={offer.id}
                            value={offer.offerTitle}
                            onSelect={() => handleSelectOffer(offer)}
                            className={`hover:bg-muted gap-3 rounded-md p-3 ${expired ? "opacity-60" : ""}`}
                          >
                            <div className="mt-0.5">
                              <Ticket className="text-muted-foreground h-5 w-5" />
                            </div>
                            <div className="min-w-0 flex-1 space-y-1">
                              <div className="flex items-center gap-2">
                                <span
                                  className="max-w-[360px] truncate font-medium"
                                  title={offer.offerTitle}
                                >
                                  {offer.offerTitle}
                                </span>
                                {offer.offerType && (
                                  <Badge variant="outline" className="text-xs">
                                    {offer.offerType}
                                  </Badge>
                                )}
                                <Badge
                                  variant={
                                    expired ? "destructive" : "secondary"
                                  }
                                >
                                  {expired ? "Expired" : "Active"}
                                </Badge>
                              </div>
                              <div className="text-muted-foreground flex items-center gap-2 text-xs">
                                {offer.brand && (
                                  <Badge
                                    variant="secondary"
                                    className="h-5 px-2 py-0 text-[10px]"
                                  >
                                    {offer.brand}
                                  </Badge>
                                )}
                                <span className="flex items-center gap-1">
                                  <Target className="h-3 w-3" /> {offer.target}
                                </span>
                                <span>•</span>
                                <span className="flex items-center gap-1">
                                  <Calendar className="h-3 w-3" />{" "}
                                  {format(expiry, "MMM dd, yyyy")}
                                </span>
                              </div>
                            </div>
                            {selected && (
                              <Badge className="ml-auto" variant="outline">
                                Selected
                              </Badge>
                            )}
                          </CommandItem>
                        );
                      })}
                    </div>
                  </CommandGroup>
                </CommandList>
              </Command>
            </div>
          </div>
        </div>

        <DialogFooter>
          <Button
            variant="outline"
            onClick={() => onOpenChange(false)}
            disabled={subscribeMutation.isPending}
          >
            Cancel
          </Button>
          <Button
            onClick={() => subscribeMutation.mutate()}
            disabled={
              !selectedOffer ||
              subscribeMutation.isPending ||
              (selectedOffer ? isPast(parseISO(selectedOffer.expiry)) : false)
            }
          >
            {subscribeMutation.isPending ? "Subscribing..." : "Subscribe"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
