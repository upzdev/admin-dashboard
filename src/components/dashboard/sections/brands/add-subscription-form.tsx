"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { useQuery, useMutation } from "@tanstack/react-query";
import apiClient from "@/lib/axios";
import { useRouter, useParams } from "next/navigation";
import { toast } from "sonner";
import { Loader2, Upload, FileText, X } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
  FormDescription,
} from "@/components/ui/form";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { BrandSelector } from "@/components/dashboard/sections/branches/brand-selector";

// Schema
const formSchema = z.object({
  brandId: z.string().min(1, "Brand is required"),
  subscriptionType: z.string().min(1, "Subscription type is required"),
  amount: z.string().min(1, "Amount is required"),
  receipt: z
    .any()
    .refine((file) => file instanceof File, "Receipt is required")
    .refine((file) => {
      if (!(file instanceof File)) return false;
      const allowedTypes = [
        "image/jpeg",
        "image/png",
        "image/gif",
        "image/webp",
      ];
      return allowedTypes.includes(file.type);
    }, "File must be JPG, PNG, GIF, or WEBP"),
  notes: z.string().optional(),
});

interface SubscriptionType {
  id: number;
  type: string;
  price: number;
  currency: string;
}

export function AddSubscriptionForm() {
  const router = useRouter();
  const params = useParams();
  const locale = (params.locale as string) || "en";
  const [selectedFile, setSelectedFile] = useState<File | null>(null);

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      brandId: "",
      subscriptionType: "",
      amount: "",
      notes: "",
    },
  });

  const selectedBrandId = form.watch("brandId");

  // Fetch Subscription Types
  const { data: subscriptionTypes, isLoading: isLoadingTypes } = useQuery({
    queryKey: ["subscription-types", selectedBrandId],
    queryFn: async () => {
      if (!selectedBrandId) return [];
      const response = await apiClient.get(
        `/subscriptions/types/${selectedBrandId}`,
      );
      if (response.data?.hasError) {
        throw new Error(
          response.data.messages?.[0] || "Failed to fetch subscription types",
        );
      }
      const subscriptions: SubscriptionType[] =
        response.data?.data?.subscriptions || [];
      return subscriptions.filter((sub) => sub.type !== "Trial");
    },
    enabled: !!selectedBrandId,
  });

  // Handle subscription type change to update amount
  const handleSubscriptionTypeChange = (value: string) => {
    form.setValue("subscriptionType", value, { shouldValidate: true });
    const selectedType = subscriptionTypes?.find(
      (t) => t.id.toString() === value,
    );
    if (selectedType) {
      form.setValue("amount", selectedType.price.toString(), {
        shouldValidate: true,
      });
    }
  };

  // Mutation
  const { mutate: addSubscription, isPending: isSubmitting } = useMutation({
    mutationFn: async (values: z.infer<typeof formSchema>) => {
      const formData = new FormData();
      formData.append("receipt", values.receipt);

      // Construct URL with query params
      const params = new URLSearchParams();
      params.append("subscriptionId", values.subscriptionType);
      params.append("amount", values.amount);
      if (values.notes) {
        params.append("notes", values.notes);
      }

      // NOTE: Do not encodeURIComponent brandId as requested by user
      const brandId = values.brandId;
      const url = `/subscriptions/add-to-brand/${brandId}?${params.toString()}`;

      const response = await apiClient.post(url, formData, {
        headers: {
          "Content-Type": "multipart/form-data",
        },
      });

      if (response.data?.hasError) {
        throw new Error(
          response.data.messages?.[0] || "Failed to add subscription",
        );
      }

      return response.data;
    },
    onSuccess: () => {
      toast.success("Subscription added successfully");
      form.reset();
      setSelectedFile(null);
      // Redirect to brands list
      router.push(`/${locale}/dashboard/brands`);
    },
    onError: (error: unknown) => {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const err = error as any;
      const message =
        err?.response?.data?.messages?.[0] ||
        err.message ||
        "Failed to add subscription";
      toast.error(message);
    },
  });

  const onSubmit = (values: z.infer<typeof formSchema>) => {
    addSubscription(values);
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setSelectedFile(file);
      form.setValue("receipt", file, { shouldValidate: true });
    }
  };

  const removeFile = () => {
    setSelectedFile(null);
    form.setValue("receipt", undefined, { shouldValidate: true });
  };

  return (
    <Card className="mx-auto w-full max-w-2xl">
      <CardHeader>
        <CardTitle>Add Subscription</CardTitle>
        <CardDescription>
          Manually add a subscription for a brand.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
            {/* Brand Selection */}
            <FormField
              control={form.control}
              name="brandId"
              render={({ field }) => (
                <FormItem>
                  <BrandSelector
                    selectedBrandId={field.value}
                    onBrandChange={field.onChange}
                  />
                  <FormMessage />
                </FormItem>
              )}
            />

            <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
              {/* Subscription Type */}
              <FormField
                control={form.control}
                name="subscriptionType"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Subscription Type</FormLabel>
                    <Select
                      onValueChange={handleSubscriptionTypeChange}
                      value={field.value}
                      disabled={isLoadingTypes || !selectedBrandId}
                    >
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue
                            placeholder={
                              !selectedBrandId
                                ? "Select brand first"
                                : "Select type"
                            }
                          />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        {subscriptionTypes?.map((type: SubscriptionType) => (
                          <SelectItem key={type.id} value={type.id.toString()}>
                            {type.type} ({type.currency} {type.price.toFixed(2)}
                            )
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />

              {/* Amount */}
              <FormField
                control={form.control}
                name="amount"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Amount</FormLabel>
                    <FormControl>
                      <Input
                        type="number"
                        placeholder="0.00"
                        {...field}
                        readOnly
                        className="bg-muted"
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            {/* Receipt Upload */}
            <FormField
              control={form.control}
              name="receipt"
              render={() => (
                <FormItem>
                  <FormLabel>Receipt</FormLabel>
                  <FormControl>
                    <div className="flex items-center gap-4">
                      {!selectedFile ? (
                        <div className="flex w-full items-center justify-center">
                          <label
                            htmlFor="receipt-upload"
                            className="flex h-32 w-full cursor-pointer flex-col items-center justify-center rounded-lg border-2 border-dashed bg-gray-50 hover:bg-gray-100 dark:border-gray-800 dark:bg-gray-900 dark:hover:border-gray-700"
                          >
                            <div className="flex flex-col items-center justify-center pt-5 pb-6">
                              <Upload className="mb-2 h-8 w-8 text-gray-500 dark:text-gray-400" />
                              <p className="mb-2 text-sm text-gray-500 dark:text-gray-400">
                                <span className="font-semibold">
                                  Click to upload
                                </span>{" "}
                                or drag and drop
                              </p>
                              <p className="text-xs text-gray-500 dark:text-gray-400">
                                JPG, PNG, GIF, WEBP (MAX. 5MB)
                              </p>
                            </div>
                            <input
                              id="receipt-upload"
                              type="file"
                              className="hidden"
                              accept="image/jpeg,image/png,image/gif,image/webp"
                              onChange={handleFileChange}
                            />
                          </label>
                        </div>
                      ) : (
                        <div className="flex w-full items-center justify-between rounded-lg border bg-gray-50 p-4 dark:bg-gray-900">
                          <div className="flex items-center gap-3">
                            <div className="rounded-md bg-white p-2 dark:bg-gray-800">
                              <FileText className="h-6 w-6 text-blue-500" />
                            </div>
                            <div>
                              <p className="max-w-[200px] truncate text-sm font-medium">
                                {selectedFile.name}
                              </p>
                              <p className="text-muted-foreground text-xs">
                                {(selectedFile.size / 1024 / 1024).toFixed(2)}{" "}
                                MB
                              </p>
                            </div>
                          </div>
                          <Button
                            type="button"
                            variant="ghost"
                            size="icon"
                            onClick={removeFile}
                            className="text-red-500 hover:bg-red-50 hover:text-red-700 dark:hover:bg-red-950"
                          >
                            <X className="h-4 w-4" />
                          </Button>
                        </div>
                      )}
                    </div>
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            {/* Notes */}
            <FormField
              control={form.control}
              name="notes"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Notes (Optional)</FormLabel>
                  <FormControl>
                    <Textarea
                      placeholder="Enter any additional notes..."
                      className="resize-none"
                      {...field}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <div className="flex justify-end pt-4">
              <Button type="submit" disabled={isSubmitting}>
                {isSubmitting && (
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                )}
                Add Subscription
              </Button>
            </div>
          </form>
        </Form>
      </CardContent>
    </Card>
  );
}
