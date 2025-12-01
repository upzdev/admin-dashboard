/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import { useEffect, useMemo, useState } from "react";
import { useParams, useRouter, useSearchParams } from "next/navigation";
import { useAuthStore } from "@/store/auth-store";
import { useQuery, useMutation } from "@tanstack/react-query";
import apiClient from "@/lib/axios";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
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
import { Badge } from "@/components/ui/badge";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Skeleton } from "@/components/ui/skeleton";
import { BrandSelector } from "@/components/dashboard/sections/branches/brand-selector";
import {
  Building2,
  ChevronLeft,
  ChevronRight,
  ShoppingCart,
  User,
  X,
  CheckCircle2,
  AlertCircle,
  CreditCard,
  Hash,
  DollarSign,
  Copy,
} from "lucide-react";
import { toast } from "sonner";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "@/components/ui/command";
import { Checkbox } from "@/components/ui/checkbox";
import { handleApiError } from "@/lib/error-handler";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { Plus, Minus, Trash2, Tag } from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";

type OrderItemInput = {
  productId: string;
  quantity: string;
  discount: string;
  addOnIds: string[];
  optionId: string;
};

export default function CreateOrderForm() {
  const params = useParams();
  const router = useRouter();
  const searchParams = useSearchParams();
  const locale = (params.locale as string) || "en";
  const user = useAuthStore((state) => state.user);

  const isSuperAdmin = useMemo(() => {
    return user?.roles.some((role) => role === "SUPER-ADMIN");
  }, [user?.roles]);

  const [step, setStep] = useState(0);
  const [showStep0Errors, setShowStep0Errors] = useState(false);
  const [showStep1Errors, setShowStep1Errors] = useState(false);
  const [showStep2Errors, setShowStep2Errors] = useState(false);
  const [selectedBrandId, setSelectedBrandId] = useState<string | null>(null);
  const [branchId, setBranchId] = useState<string | undefined>(undefined);
  const [customerId, setCustomerId] = useState("");
  const [customerOpen, setCustomerOpen] = useState(false);
  const [customerSearch, setCustomerSearch] = useState("");
  const [orderItems, setOrderItems] = useState<OrderItemInput[]>([
    { productId: "", quantity: "", discount: "0", addOnIds: [], optionId: "" },
  ]);
  const [offerIds, setOfferIds] = useState<string[]>([]);
  const [productSearch, setProductSearch] = useState("");
  const [productSelectorOpenIndex, setProductSelectorOpenIndex] = useState<
    number | null
  >(null);

  const branchesApiUrl = useMemo(() => {
    if (isSuperAdmin) {
      if (!selectedBrandId) return null;
      return `/branch/list-branch/${selectedBrandId}`;
    }
    return "/branch/list-branch";
  }, [isSuperAdmin, selectedBrandId]);

  const { data: branchesResponse, isLoading: branchesLoading } = useQuery({
    queryKey: ["branches-for-order", branchesApiUrl],
    queryFn: async () => {
      if (!branchesApiUrl) return null;
      const res = await apiClient.get(branchesApiUrl);
      return res.data;
    },
    enabled: !!branchesApiUrl,
  });

  useEffect(() => {
    const initialBrandId = searchParams?.get("brandId");
    if (initialBrandId) {
      setSelectedBrandId(initialBrandId);
    }
  }, [searchParams]);

  const { data: managerBrands } = useQuery({
    queryKey: ["manager-brands"],
    queryFn: async () => {
      const res = await apiClient.get("/brand/list");
      return res.data?.data || [];
    },
    enabled: !isSuperAdmin && !selectedBrandId,
  });

  useEffect(() => {
    if (
      !isSuperAdmin &&
      !selectedBrandId &&
      Array.isArray(managerBrands) &&
      managerBrands.length > 0
    ) {
      const first = managerBrands[0];
      if (first?.brandId) setSelectedBrandId(String(first.brandId));
    }
  }, [isSuperAdmin, selectedBrandId, managerBrands]);

  const { data: customersResponse, isLoading: customersLoading } = useQuery({
    queryKey: ["customers-select", customerSearch],
    queryFn: async () => {
      const params = new URLSearchParams();
      if (customerSearch.trim()) params.set("search", customerSearch.trim());
      const res = await apiClient.get(
        `/customers/fetch-customers?${params.toString()}`,
      );
      return res.data;
    },
    enabled: customerSearch.trim().length > 0,
  });

  const customers: Array<{
    customerId: string;
    fullName?: string;
    status?: string;
  }> = Array.isArray(customersResponse?.data) ? customersResponse.data : [];

  const { data: productsResponse, isLoading: productsLoading } = useQuery({
    queryKey: ["products-for-order", selectedBrandId, productSearch],
    queryFn: async () => {
      if (!selectedBrandId) return null;
      const params = new URLSearchParams();
      params.set("page", "1");
      params.set("pageSize", "10");
      params.set("brandId", String(selectedBrandId));
      if (productSearch.trim()) params.set("search", productSearch.trim());
      const res = await apiClient.get(`/product?${params.toString()}`);
      return res.data;
    },
    enabled: !!selectedBrandId,
    staleTime: 60 * 1000,
  });

  const products: Array<{
    id: number;
    productName: string;
    basePrice?: number;
    imageUrl?: string;
  }> = Array.isArray(productsResponse?.data) ? productsResponse.data : [];

  const branches: Array<{ id: number; branchName: string }> = Array.isArray(
    branchesResponse?.data,
  )
    ? branchesResponse.data
        .map((b: any) => ({
          id: Number(b.branchId ?? b.id),
          branchName: String(b.branchName ?? b.name ?? ""),
        }))
        .filter((b: any) => Number.isFinite(b.id) && b.branchName.length > 0)
    : [];

  const addItem = () => {
    setOrderItems((prev) => [
      ...prev,
      {
        productId: "",
        quantity: "",
        discount: "0",
        addOnIds: [],
        optionId: "",
      },
    ]);
  };

  const removeItem = (index: number) => {
    setOrderItems((prev) => prev.filter((_, i) => i !== index));
  };

  const updateItem = (
    index: number,
    field: keyof OrderItemInput,
    value: string | string[],
  ) => {
    setOrderItems((prev) =>
      prev.map((item, i) => (i === index ? { ...item, [field]: value } : item)),
    );
  };

  const canProceedStep0 = useMemo(() => {
    if (isSuperAdmin && !selectedBrandId) return false;
    if (!branchId) return false;
    return true;
  }, [isSuperAdmin, selectedBrandId, branchId]);

  const canProceedStep1 = useMemo(() => {
    return customerId.trim().length > 0;
  }, [customerId]);

  const canSubmit = useMemo(() => {
    if (!canProceedStep0 || !canProceedStep1) return false;
    const validItems = orderItems.filter(
      (i) => i.productId && Number(i.quantity) > 0 && Number(i.productId) >= 0,
    );
    return validItems.length > 0;
  }, [canProceedStep0, canProceedStep1, orderItems]);

  const [showSuccessDialog, setShowSuccessDialog] = useState(false);
  const [createdOrderData, setCreatedOrderData] = useState<{
    orderRef: string;
    qrCode: string;
    customerId: string;
  } | null>(null);
  const [selectedPaymentStatus, setSelectedPaymentStatus] =
    useState<string>("");
  const [showVerificationDialog, setShowVerificationDialog] = useState(false);
  const [verificationResult, setVerificationResult] = useState<any>(null);

  const { data: paymentStatusesResponse, isLoading: paymentStatusesLoading } =
    useQuery({
      queryKey: ["payment-statuses"],
      queryFn: async () => {
        const res = await apiClient.get("/settings/payment-statuses");
        return res.data;
      },
    });

  const paymentStatuses: Array<{ name: string; code: number }> = Array.isArray(
    paymentStatusesResponse?.data,
  )
    ? paymentStatusesResponse.data
    : [];

  const updatePaymentMutation = useMutation({
    mutationFn: async (data: { orderRef: string; status: number }) => {
      const res = await apiClient.post("/orders/update-cash-payment", data);
      return res.data;
    },
    onSuccess: (data) => {
      if (data?.hasError || data?.success === false) {
        toast.error(
          data?.messages?.join(", ") || "Failed to update payment status",
        );
        return;
      }
      toast.success("Payment status updated successfully");
      // Optionally close dialog or refresh data
      // setShowSuccessDialog(false);
      // router.push(`/${locale}/dashboard/orders`);
    },
    onError: (err: unknown) => {
      const message =
        err instanceof Error ? err.message : "Failed to update payment status";
      toast.error(message);
    },
  });

  const createMutation = useMutation({
    mutationFn: async () => {
      if (!branchId) throw new Error("Branch is required");
      const payload = {
        customerId: customerId.trim(),
        orderItems: orderItems.map((i) => ({
          productId: Number(i.productId),
          quantity: Number(i.quantity),
          discount: Number(i.discount || 0),
          addOnIds: i.addOnIds
            .map((id) => Number(id))
            .filter((n) => Number.isFinite(n)),
          optionId: Number(i.optionId || 0),
        })),
        offerIds: offerIds
          .map((id) => Number(id))
          .filter((n) => Number.isFinite(n)),
      };
      const res = await apiClient.post(`/orders/${branchId}`, payload);
      return res.data;
    },
    onSuccess: (data) => {
      if (data?.hasError || data?.success === false) {
        toast.error(data?.messages?.join(", ") || "Failed to create order");
        return;
      }
      toast.success("Order created successfully");

      if (data?.data?.qrCode && data?.data?.orderRef) {
        setCreatedOrderData(data.data);
        setShowSuccessDialog(true);
      } else {
        // Fallback if no QR code returned, though expected
        router.push(`/${locale}/dashboard/orders`);
      }
    },
    onError: (err: unknown) => {
      const message =
        err instanceof Error ? err.message : "Failed to create order";
      toast.error(message);
    },
  });

  const verifyPaymentMutation = useMutation({
    mutationFn: async (orderRef: string) => {
      const res = await apiClient.get(`/orders/${orderRef}`);
      return res.data;
    },
    onSuccess: (data) => {
      setVerificationResult(data);
      setShowVerificationDialog(true);
    },
    onError: (err: unknown) => {
      const message =
        err instanceof Error ? err.message : "Failed to verify payment";
      toast.error(message);
    },
  });

  return (
    <div className="mx-auto max-w-4xl space-y-8 px-3 sm:px-0">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Create Order</h1>
          <p className="text-muted-foreground">
            Add a new order with customer and items
          </p>
        </div>
      </div>

      <div className="flex items-center gap-3">
        <div
          className={`flex items-center gap-2 rounded-full px-3 py-1 text-sm ${step === 0 ? "bg-primary/10 text-primary" : "bg-muted text-muted-foreground"}`}
        >
          <span className="bg-primary/20 text-primary inline-flex h-6 w-6 items-center justify-center rounded-full">
            1
          </span>
          <span>Brand & Branch</span>
        </div>
        <div
          className={`flex items-center gap-2 rounded-full px-3 py-1 text-sm ${step === 1 ? "bg-primary/10 text-primary" : "bg-muted text-muted-foreground"}`}
        >
          <span className="bg-primary/20 text-primary inline-flex h-6 w-6 items-center justify-center rounded-full">
            2
          </span>
          <span>Customer</span>
        </div>
        <div
          className={`flex items-center gap-2 rounded-full px-3 py-1 text-sm ${step === 2 ? "bg-primary/10 text-primary" : "bg-muted text-muted-foreground"}`}
        >
          <span className="bg-primary/20 text-primary inline-flex h-6 w-6 items-center justify-center rounded-full">
            3
          </span>
          <span>Items & Offers</span>
        </div>
      </div>

      <div className="grid gap-6">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <ShoppingCart className="h-5 w-5" />
              {step === 0
                ? "Select Brand & Branch"
                : step === 1
                  ? "Customer"
                  : "Items & Offers"}
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            {step === 0 && (
              <div className="space-y-6">
                {isSuperAdmin && (
                  <div className="space-y-2">
                    <Label>
                      Brand <span className="text-red-500">*</span>
                    </Label>
                    <BrandSelector
                      selectedBrandId={selectedBrandId}
                      onBrandChange={setSelectedBrandId}
                    />
                    {showStep0Errors && isSuperAdmin && !selectedBrandId && (
                      <p className="text-sm text-red-600">
                        Please select a brand.
                      </p>
                    )}
                  </div>
                )}

                <div className="space-y-2">
                  <Label>
                    Branch <span className="text-red-500">*</span>
                  </Label>
                  {isSuperAdmin && !selectedBrandId ? (
                    <Alert>
                      <Building2 className="h-4 w-4" />
                      <AlertDescription>
                        Select a brand first to view its branches.
                      </AlertDescription>
                    </Alert>
                  ) : branchesLoading ? (
                    <Skeleton className="h-10 w-full" />
                  ) : (
                    <Select value={branchId} onValueChange={setBranchId}>
                      <SelectTrigger className="w-full">
                        <SelectValue placeholder="Select a branch" />
                      </SelectTrigger>
                      <SelectContent>
                        {branches.map((b) => (
                          <SelectItem key={b.id} value={String(b.id)}>
                            {b.branchName}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  )}
                  {showStep0Errors && !branchId && (
                    <p className="text-sm text-red-600">
                      Please select a branch.
                    </p>
                  )}
                </div>
              </div>
            )}

            {step === 1 && (
              <div className="space-y-4">
                <div className="space-y-2">
                  <Label>
                    Customer <span className="text-red-500">*</span>
                  </Label>
                  <Input
                    value={customerSearch}
                    onChange={(e) => setCustomerSearch(e.target.value)}
                    placeholder="Search customers by name or ID"
                    className="h-10"
                  />
                  <div className="rounded-md border">
                    {customersLoading ? (
                      <div className="p-3">
                        <Skeleton className="h-6 w-full" />
                      </div>
                    ) : customers.length === 0 &&
                      customerSearch.trim().length > 0 ? (
                      <div className="text-muted-foreground p-3 text-sm">
                        No customers found.
                      </div>
                    ) : customerSearch.trim().length === 0 ? (
                      <div className="text-muted-foreground p-3 text-sm">
                        Start typing to search customers.
                      </div>
                    ) : (
                      <div className="max-h-60 overflow-y-auto">
                        {customers.map((cust) => (
                          <button
                            key={cust.customerId}
                            type="button"
                            onClick={() => setCustomerId(cust.customerId)}
                            className={`hover:bg-muted/40 flex w-full items-center justify-between px-3 py-2 text-left ${customerId === cust.customerId ? "bg-muted" : ""}`}
                          >
                            <span className="truncate">
                              {cust.fullName || cust.customerId}
                            </span>
                            <Badge
                              variant={
                                cust.status === "Active"
                                  ? "default"
                                  : "secondary"
                              }
                            >
                              {cust.status}
                            </Badge>
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                  {customerId && (
                    <p className="text-muted-foreground text-xs">
                      Selected: {customerId}
                    </p>
                  )}
                  {showStep1Errors && !customerId && (
                    <p className="text-sm text-red-600">
                      Please select a customer.
                    </p>
                  )}
                </div>
              </div>
            )}

            {step === 2 && (
              <div className="space-y-6">
                <div className="space-y-6">
                  <div className="flex items-center justify-between">
                    <Label className="text-lg font-semibold">Order Items</Label>
                    <Button variant="outline" size="sm" onClick={addItem}>
                      <Plus className="mr-2 h-4 w-4" />
                      Add Item
                    </Button>
                  </div>

                  <div className="space-y-4">
                    {orderItems.map((item, idx) => (
                      <Card
                        key={idx}
                        className="relative overflow-hidden border-dashed"
                      >
                        <div className="absolute top-2 right-2 z-10">
                          <Button
                            variant="ghost"
                            size="icon"
                            className="text-muted-foreground hover:text-destructive h-8 w-8"
                            onClick={() => removeItem(idx)}
                            disabled={orderItems.length === 1}
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </div>
                        <CardContent className="space-y-4 p-4">
                          <div className="grid grid-cols-1 gap-4 md:grid-cols-12">
                            {/* Product Selector */}
                            <div className="space-y-2 md:col-span-5">
                              <Label className="text-muted-foreground text-xs">
                                Product
                              </Label>
                              <Popover
                                open={productSelectorOpenIndex === idx}
                                onOpenChange={(open) =>
                                  setProductSelectorOpenIndex(open ? idx : null)
                                }
                              >
                                <PopoverTrigger asChild>
                                  <Button
                                    variant="outline"
                                    className="h-10 w-full justify-start text-left font-normal"
                                  >
                                    {item.productId ? (
                                      (() => {
                                        const selectedProduct = products.find(
                                          (p) =>
                                            String(p.id) ===
                                            String(item.productId),
                                        );
                                        return (
                                          <div className="flex items-center gap-2">
                                            <Avatar className="h-6 w-6">
                                              <AvatarImage
                                                src={selectedProduct?.imageUrl}
                                              />
                                              <AvatarFallback>
                                                {selectedProduct?.productName?.charAt(
                                                  0,
                                                )}
                                              </AvatarFallback>
                                            </Avatar>
                                            <span>
                                              {selectedProduct?.productName ||
                                                item.productId}
                                            </span>
                                          </div>
                                        );
                                      })()
                                    ) : (
                                      <span className="text-muted-foreground">
                                        Select product...
                                      </span>
                                    )}
                                  </Button>
                                </PopoverTrigger>
                                <PopoverContent
                                  className="w-[300px] p-0"
                                  align="start"
                                >
                                  <Command>
                                    <CommandInput
                                      placeholder="Search products..."
                                      value={productSearch}
                                      onValueChange={setProductSearch}
                                      disabled={!selectedBrandId}
                                    />
                                    <CommandList>
                                      {!selectedBrandId ? (
                                        <div className="text-muted-foreground p-3 text-sm">
                                          Select a brand first
                                        </div>
                                      ) : productsLoading ? (
                                        <div className="p-3">
                                          <Skeleton className="h-6 w-full" />
                                        </div>
                                      ) : (
                                        <CommandGroup>
                                          {products.map((prod) => (
                                            <CommandItem
                                              key={prod.id}
                                              onSelect={() => {
                                                updateItem(
                                                  idx,
                                                  "productId",
                                                  String(prod.id),
                                                );
                                                setProductSelectorOpenIndex(
                                                  null,
                                                );
                                              }}
                                            >
                                              <div className="flex w-full items-center justify-between">
                                                <div className="flex items-center gap-2">
                                                  <Avatar className="h-8 w-8">
                                                    <AvatarImage
                                                      src={prod.imageUrl}
                                                    />
                                                    <AvatarFallback>
                                                      {prod.productName?.charAt(
                                                        0,
                                                      )}
                                                    </AvatarFallback>
                                                  </Avatar>
                                                  <span>
                                                    {prod.productName}
                                                  </span>
                                                </div>
                                                {typeof prod.basePrice ===
                                                  "number" && (
                                                  <Badge variant="secondary">
                                                    {prod.basePrice.toFixed(2)}
                                                  </Badge>
                                                )}
                                              </div>
                                            </CommandItem>
                                          ))}
                                        </CommandGroup>
                                      )}
                                    </CommandList>
                                  </Command>
                                </PopoverContent>
                              </Popover>
                            </div>

                            {/* Quantity */}
                            <div className="space-y-2 md:col-span-3">
                              <Label className="text-muted-foreground text-xs">
                                Quantity
                              </Label>
                              <div className="flex items-center gap-2">
                                <Button
                                  variant="outline"
                                  size="icon"
                                  className="h-10 w-10"
                                  onClick={() => {
                                    const val = Number(item.quantity) || 0;
                                    updateItem(
                                      idx,
                                      "quantity",
                                      String(Math.max(1, val - 1)),
                                    );
                                  }}
                                >
                                  <Minus className="h-3 w-3" />
                                </Button>
                                <Input
                                  value={item.quantity}
                                  onChange={(e) =>
                                    updateItem(idx, "quantity", e.target.value)
                                  }
                                  className="h-10 text-center"
                                  placeholder="1"
                                />
                                <Button
                                  variant="outline"
                                  size="icon"
                                  className="h-10 w-10"
                                  onClick={() => {
                                    const val = Number(item.quantity) || 0;
                                    updateItem(
                                      idx,
                                      "quantity",
                                      String(val + 1),
                                    );
                                  }}
                                >
                                  <Plus className="h-3 w-3" />
                                </Button>
                              </div>
                            </div>

                            {/* Discount */}
                            <div className="space-y-2 md:col-span-4">
                              <Label className="text-muted-foreground text-xs">
                                Discount
                              </Label>
                              <div className="relative">
                                <Input
                                  value={item.discount}
                                  onChange={(e) =>
                                    updateItem(idx, "discount", e.target.value)
                                  }
                                  className="h-10 pl-8"
                                  placeholder="0"
                                />
                                <span className="text-muted-foreground absolute top-1/2 left-3 -translate-y-1/2 text-sm">
                                  %
                                </span>
                              </div>
                            </div>
                          </div>

                          {/* Customization Accordion */}
                          <div className="pt-2">
                            <OrderItemAddOnGroups
                              brandId={selectedBrandId}
                              selectedAddOnGroupIds={item.addOnIds}
                              selectedOptionGroupId={item.optionId}
                              onToggleAddonGroup={(id, checked) => {
                                const set = new Set(item.addOnIds);
                                if (checked) set.add(String(id));
                                else set.delete(String(id));
                                updateItem(idx, "addOnIds", Array.from(set));
                              }}
                              onSelectOptionGroup={(id) =>
                                updateItem(idx, "optionId", String(id))
                              }
                            />
                          </div>
                        </CardContent>
                      </Card>
                    ))}
                  </div>
                </div>

                <OffersSelector
                  brandId={selectedBrandId}
                  branchId={branchId}
                  selectedOfferIds={offerIds}
                  onChange={setOfferIds}
                />
              </div>
            )}

            <div className="flex items-center justify-between">
              <Button
                variant="ghost"
                onClick={() => setStep((s) => Math.max(0, s - 1))}
                disabled={step === 0}
              >
                <ChevronLeft className="mr-2 h-4 w-4" />
                Back
              </Button>
              {step < 2 ? (
                <Button
                  onClick={() => {
                    if (step === 0 && !canProceedStep0) {
                      setShowStep0Errors(true);
                      return;
                    }
                    if (step === 1 && !canProceedStep1) {
                      setShowStep1Errors(true);
                      return;
                    }
                    setStep((s) => Math.min(2, s + 1));
                  }}
                >
                  Next
                  <ChevronRight className="ml-2 h-4 w-4" />
                </Button>
              ) : (
                <Button
                  onClick={() => {
                    if (!canSubmit) {
                      setShowStep2Errors(true);
                      return;
                    }
                    createMutation.mutate();
                  }}
                  disabled={createMutation.isPending}
                >
                  {createMutation.isPending ? "Submitting..." : "Create Order"}
                </Button>
              )}
            </div>
          </CardContent>
        </Card>
      </div>

      <Dialog
        open={showSuccessDialog}
        onOpenChange={(open) => {
          if (!open) {
            router.push(`/${locale}/dashboard/orders`);
          }
          setShowSuccessDialog(open);
        }}
      >
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="text-center text-xl">
              Order Created Successfully
            </DialogTitle>
          </DialogHeader>
          <div className="flex flex-col items-center justify-center space-y-6 py-4">
            {createdOrderData?.qrCode && (
              <div className="relative flex h-64 w-64 items-center justify-center overflow-hidden rounded-xl border bg-white shadow-sm">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={`data:image/png;base64,${createdOrderData.qrCode}`}
                  alt="Order QR Code"
                  className="h-full w-full object-contain p-2"
                />
              </div>
            )}

            <div className="space-y-1 text-center">
              <p className="text-muted-foreground text-sm">Order Reference</p>
              <p className="font-mono text-lg font-medium">
                {createdOrderData?.orderRef}
              </p>
            </div>

            <div className="bg-muted/30 w-full space-y-3 rounded-lg border p-4">
              <div className="flex items-center justify-between">
                <Label className="text-base font-medium">
                  Make Cash Payment
                </Label>
                {updatePaymentMutation.isPending && (
                  <span className="text-muted-foreground animate-pulse text-xs">
                    Updating...
                  </span>
                )}
              </div>

              <div className="flex gap-2">
                <Select
                  value={selectedPaymentStatus}
                  onValueChange={(val) => setSelectedPaymentStatus(val)}
                  disabled={updatePaymentMutation.isPending}
                >
                  <SelectTrigger className="bg-background w-full">
                    <SelectValue placeholder="Select status" />
                  </SelectTrigger>
                  <SelectContent>
                    {paymentStatusesLoading ? (
                      <div className="text-muted-foreground p-2 text-xs">
                        Loading statuses...
                      </div>
                    ) : (
                      paymentStatuses.map((status) => (
                        <SelectItem
                          key={status.code}
                          value={String(status.code)}
                        >
                          {status.name}
                        </SelectItem>
                      ))
                    )}
                  </SelectContent>
                </Select>

                <Button
                  onClick={() => {
                    if (!createdOrderData?.orderRef || !selectedPaymentStatus)
                      return;
                    updatePaymentMutation.mutate({
                      orderRef: createdOrderData.orderRef,
                      status: Number(selectedPaymentStatus),
                    });
                  }}
                  disabled={
                    !selectedPaymentStatus || updatePaymentMutation.isPending
                  }
                >
                  Update
                </Button>
              </div>
            </div>

            <div className="w-full">
              <Button
                variant="secondary"
                className="w-full"
                onClick={() => {
                  if (createdOrderData?.orderRef) {
                    verifyPaymentMutation.mutate(createdOrderData.orderRef);
                  }
                }}
                disabled={verifyPaymentMutation.isPending}
              >
                {verifyPaymentMutation.isPending
                  ? "Verifying..."
                  : "Verify Payment"}
              </Button>
            </div>
          </div>
          <DialogFooter className="sm:justify-center">
            <Button
              variant="outline"
              className="w-full sm:w-auto"
              onClick={() => {
                setShowSuccessDialog(false);
                router.push(`/${locale}/dashboard/orders`);
              }}
            >
              Close & Go to Orders
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog
        open={showVerificationDialog}
        onOpenChange={setShowVerificationDialog}
      >
        <DialogContent className="sm:max-w-lg">
          <DialogHeader>
            <DialogTitle>Payment Verification Result</DialogTitle>
          </DialogHeader>
          {verificationResult && (
            <div className="space-y-6">
              {/* Status Banner */}
              <div
                className={`flex flex-col items-center justify-center rounded-xl border p-6 text-center ${
                  String(
                    verificationResult?.data?.orderDetails?.details
                      ?.orderStatus,
                  ).toLowerCase() === "paid"
                    ? "border-green-200 bg-green-50 text-green-700"
                    : "border-yellow-200 bg-yellow-50 text-yellow-700"
                }`}
              >
                {String(
                  verificationResult?.data?.orderDetails?.details?.orderStatus,
                ).toLowerCase() === "paid" ? (
                  <CheckCircle2 className="mb-3 h-12 w-12" />
                ) : (
                  <AlertCircle className="mb-3 h-12 w-12" />
                )}
                <p className="text-xl font-bold tracking-wide uppercase">
                  {verificationResult?.data?.orderDetails?.details
                    ?.orderStatus || "Unknown Status"}
                </p>
                <p className="mt-1 text-sm opacity-90">
                  {String(
                    verificationResult?.data?.orderDetails?.details
                      ?.orderStatus,
                  ).toLowerCase() === "paid"
                    ? "Payment has been verified successfully."
                    : "Payment verification is pending or incomplete."}
                </p>
              </div>

              {/* Details Grid */}
              <div className="bg-card grid gap-4 rounded-xl border p-4 shadow-sm">
                <div className="flex items-center justify-between border-b pb-3 last:border-0 last:pb-0">
                  <div className="text-muted-foreground flex items-center gap-3">
                    <User className="h-4 w-4" />
                    <span className="text-sm">Customer</span>
                  </div>
                  <p className="text-sm font-medium">
                    {verificationResult?.data?.customer?.fullName}
                  </p>
                </div>

                <div className="flex items-center justify-between border-b pb-3 last:border-0 last:pb-0">
                  <div className="text-muted-foreground flex items-center gap-3">
                    <Hash className="h-4 w-4" />
                    <span className="text-sm">Order ID</span>
                  </div>
                  <p className="font-mono text-sm font-medium">
                    {verificationResult?.data?.orderDetails?.details?.orderId}
                  </p>
                </div>

                <div className="flex items-center justify-between border-b pb-3 last:border-0 last:pb-0">
                  <div className="text-muted-foreground flex items-center gap-3">
                    <Copy className="h-4 w-4" />
                    <span className="text-sm">Transaction ID</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <p
                      className="max-w-[150px] truncate font-mono text-sm font-medium"
                      title={
                        verificationResult?.data?.orderDetails?.details
                          ?.transactionId
                      }
                    >
                      {verificationResult?.data?.orderDetails?.details
                        ?.transactionId || "-"}
                    </p>
                  </div>
                </div>

                <div className="flex items-center justify-between border-b pb-3 last:border-0 last:pb-0">
                  <div className="text-muted-foreground flex items-center gap-3">
                    <CreditCard className="h-4 w-4" />
                    <span className="text-sm">Payment Method</span>
                  </div>
                  <p className="text-sm font-medium">
                    {
                      verificationResult?.data?.orderDetails?.details
                        ?.paymentMethod
                    }
                  </p>
                </div>

                <div className="flex items-center justify-between pt-2">
                  <div className="text-foreground flex items-center gap-3">
                    <DollarSign className="h-4 w-4" />
                    <span className="text-sm font-semibold">Total Amount</span>
                  </div>
                  <p className="text-primary text-lg font-bold">
                    {verificationResult?.data?.orderDetails?.details?.total}
                  </p>
                </div>
              </div>
            </div>
          )}
          <DialogFooter>
            <Button onClick={() => setShowVerificationDialog(false)}>
              Close
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

function OrderItemAddOnGroups({
  brandId,
  selectedAddOnGroupIds,
  selectedOptionGroupId,
  onToggleAddonGroup,
  onSelectOptionGroup,
}: {
  brandId: string | null;
  selectedAddOnGroupIds: string[];
  selectedOptionGroupId: string;
  onToggleAddonGroup: (id: number, checked: boolean) => void;
  onSelectOptionGroup: (id: number) => void;
}) {
  const { data, isLoading, isError } = useQuery({
    queryKey: ["add-on-groups", brandId],
    queryFn: async () => {
      if (!brandId) return null;
      const params = new URLSearchParams();
      params.set("page", "1");
      params.set("pageSize", "50"); // Fetch more to avoid pagination issues in accordion
      params.set("brandId", String(brandId));
      const res = await apiClient.get(`/add-on/groups?${params.toString()}`);
      return res.data;
    },
    enabled: !!brandId,
    staleTime: 60 * 1000,
  });

  const rawGroups: any[] = Array.isArray(data?.data) ? data.data : [];
  const addonGroups = rawGroups.filter((g) => g.productType === "Addons");
  const optionGroups = rawGroups.filter((g) => g.productType === "Options");

  if (isLoading) return <Skeleton className="h-12 w-full" />;
  if (isError)
    return (
      <div className="text-sm text-red-500">Failed to load customizations</div>
    );
  if (addonGroups.length === 0 && optionGroups.length === 0) return null;

  return (
    <Accordion
      type="multiple"
      className="bg-background/50 w-full rounded-lg border"
    >
      {addonGroups.map((group: any) => (
        <AccordionItem
          key={group.id}
          value={`addon-${group.id}`}
          className="border-b-0 px-4"
        >
          <AccordionTrigger className="py-3 hover:no-underline">
            <div className="flex items-center gap-2 text-sm">
              <span className="font-medium">
                {group.nameEn || group.nameAr || `Add-on Group ${group.id}`}
              </span>
              <Badge variant="outline" className="h-5 text-[10px]">
                Add-ons
              </Badge>
            </div>
          </AccordionTrigger>
          <AccordionContent>
            <GroupItemsList
              groupId={group.id}
              type="addon"
              selectedIds={selectedAddOnGroupIds}
              onToggle={(id, checked) => onToggleAddonGroup(id, checked)}
            />
          </AccordionContent>
        </AccordionItem>
      ))}

      {optionGroups.map((group: any) => (
        <AccordionItem
          key={group.id}
          value={`option-${group.id}`}
          className="border-b-0 px-4"
        >
          <AccordionTrigger className="py-3 hover:no-underline">
            <div className="flex items-center gap-2 text-sm">
              <span className="font-medium">
                {group.nameEn || group.nameAr || `Option Group ${group.id}`}
              </span>
              <Badge variant="outline" className="h-5 text-[10px]">
                Option
              </Badge>
            </div>
          </AccordionTrigger>
          <AccordionContent>
            <GroupItemsList
              groupId={group.id}
              type="option"
              selectedId={selectedOptionGroupId}
              onSelect={(id) => onSelectOptionGroup(id)}
            />
          </AccordionContent>
        </AccordionItem>
      ))}
    </Accordion>
  );
}

function GroupItemsList({
  groupId,
  type,
  selectedIds,
  selectedId,
  onToggle,
  onSelect,
}: {
  groupId: number;
  type: "addon" | "option";
  selectedIds?: string[];
  selectedId?: string;
  onToggle?: (id: number, checked: boolean) => void;
  onSelect?: (id: number) => void;
}) {
  const { data, isLoading } = useQuery({
    queryKey: ["add-on-group-items", groupId],
    queryFn: async () => {
      const params = new URLSearchParams();
      params.set("groupId", String(groupId));
      const res = await apiClient.get(
        `/add-on/addon-options?${params.toString()}`,
      );
      return res.data;
    },
  });

  const items: any[] = Array.isArray(data?.data) ? data.data : [];

  if (isLoading)
    return (
      <div className="py-2">
        <Skeleton className="h-8 w-full" />
      </div>
    );
  if (items.length === 0)
    return (
      <div className="text-muted-foreground py-2 text-sm">No items found</div>
    );

  return (
    <div className="grid grid-cols-1 gap-2 pb-3 sm:grid-cols-2">
      {items.map((item: any) => {
        const isSelected =
          type === "addon"
            ? selectedIds?.includes(String(item.id))
            : String(selectedId) === String(item.id);

        return (
          <div
            key={item.id}
            onClick={() => {
              if (type === "addon" && onToggle) onToggle(item.id, !isSelected);
              if (type === "option" && onSelect) onSelect(item.id);
            }}
            className={`flex cursor-pointer items-center justify-between rounded-md border p-2 transition-colors ${isSelected ? "border-primary bg-primary/5" : "border-border hover:bg-muted/50"} `}
          >
            <div className="text-sm">
              <p className="leading-none font-medium">
                {item.nameEn || item.nameAr}
              </p>
              {item.price > 0 && (
                <p className="text-muted-foreground mt-1 text-xs">
                  + {item.price}
                </p>
              )}
            </div>
            {isSelected && <div className="bg-primary h-2 w-2 rounded-full" />}
          </div>
        );
      })}
    </div>
  );
}

function OffersSelector({
  brandId,
  branchId,
  selectedOfferIds,
  onChange,
}: {
  brandId: string | null;
  branchId: string | undefined;
  selectedOfferIds: string[];
  onChange: (ids: string[]) => void;
}) {
  const [search, setSearch] = useState("");
  const { data, isLoading } = useQuery({
    queryKey: ["offers-for-order", brandId, branchId, search],
    queryFn: async () => {
      if (!brandId || !branchId) return null;
      const params = new URLSearchParams();
      params.set("page", "1");
      params.set("pageSize", "10");
      params.set("brandId", String(brandId));
      params.set("branchId", String(branchId));
      if (search.trim()) params.set("search", search.trim());
      const res = await apiClient.get(`/offer/fetchAll?${params.toString()}`);
      return res.data;
    },
    enabled: !!brandId && !!branchId,
    staleTime: 60 * 1000,
  });

  const offers: any[] = Array.isArray(data?.data) ? data.data : [];

  return (
    <div className="space-y-2">
      <Label>Offers</Label>
      <Popover>
        <PopoverTrigger asChild>
          <Button variant="outline" className="h-10 w-full justify-start">
            {selectedOfferIds.length > 0
              ? `${selectedOfferIds.length} selected`
              : "Select offers (optional)"}
          </Button>
        </PopoverTrigger>
        <PopoverContent className="p-0" align="start">
          <Command>
            <CommandInput
              placeholder="Search offers..."
              value={search}
              onValueChange={setSearch}
            />
            <CommandList>
              {isLoading ? (
                <div className="p-3">
                  <Skeleton className="h-6 w-full" />
                </div>
              ) : (
                <>
                  <CommandEmpty>No offers found.</CommandEmpty>
                  <CommandGroup>
                    {offers.map((o) => {
                      const checked = selectedOfferIds.includes(String(o.id));
                      return (
                        <CommandItem
                          key={o.id}
                          onSelect={() => {
                            if (checked) {
                              onChange(
                                selectedOfferIds.filter(
                                  (id) => id !== String(o.id),
                                ),
                              );
                            } else {
                              onChange([...selectedOfferIds, String(o.id)]);
                            }
                          }}
                        >
                          <div className="flex w-full items-center justify-between">
                            <span className="truncate">
                              {o.offerTitle || o.name || `Offer ${o.id}`}
                            </span>
                            <Badge
                              variant={
                                o.status === "Active" ? "default" : "secondary"
                              }
                            >
                              {o.status}
                            </Badge>
                          </div>
                        </CommandItem>
                      );
                    })}
                  </CommandGroup>
                </>
              )}
            </CommandList>
          </Command>
        </PopoverContent>
      </Popover>
      {selectedOfferIds.length > 0 && (
        <div className="flex flex-wrap gap-2">
          {selectedOfferIds.map((oid) => (
            <Badge
              key={oid}
              variant="secondary"
              className="flex items-center gap-2"
            >
              <span>{oid}</span>
              <button
                type="button"
                onClick={() =>
                  onChange(selectedOfferIds.filter((x) => x !== oid))
                }
                className="inline-flex items-center"
              >
                <X className="h-3 w-3" />
              </button>
            </Badge>
          ))}
        </div>
      )}
    </div>
  );
}
