/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import { useState, useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import {
  ArrowLeft,
  Building,
  Phone,
  Briefcase,
  Trophy,
  HandCoins,
  Wallet,
  Percent,
  Info,
  Gift,
  FileText,
  FileCheck,
  ExternalLink,
  CreditCard,
  Sparkles,
} from "lucide-react";
import { toast } from "sonner";
import apiClient from "@/lib/axios";
import { handleApiError } from "@/lib/error-handler";
import Image from "next/image";
import BrandMetrics from "./brand-detail-metrics";
import { SubscriptionHistoryTable } from "./subscription-history-table";
import { SubscriptionStatus } from "./subscription-status";
import { SubscriptionModal } from "./subscription-modal";

interface ContactInfo {
  contactName: string;
  contactMobile: string;
  country: string;
  contactEmail: string;
  brandId: string;
}

interface Category {
  id: number;
  categoryName: string;
  isActive: boolean;
}

interface SubCategory {
  id: number;
  nameAr: string;
  nameEn: string;
  categoryId: number;
}

interface BrandInfo {
  brandName: string;
  brandId: string;
  brandLogoUrl?: string;
  brandBannerUrl?: string;
  accountStatus: string;
  contactInfo: ContactInfo;
  category: Category;
  subCategories: SubCategory[];
}

interface BusinessSetup {
  brandId: string;
  cashBackRate: string;
  isCashBackEnabled: boolean;
  rewardValue: number;
  isRewardEnabled: boolean;
  upzCommission: number;
  orderCountToReward?: number;
  rewardType?: string;
  documentUrls: string[];
}

interface BrandDetailViewProps {
  brandId: string;
}

const checkApiResponse = (response: any) => {
  if (response.data?.hasError === true) {
    const errorMessage = response.data?.messages?.[0] || "Operation failed";
    throw new Error(errorMessage);
  }
  return response;
};

export default function BrandDetail({ brandId }: BrandDetailViewProps) {
  const router = useRouter();
  const params = useParams();
  const locale = (params.locale as string) || "en";

  const [activeTab, setActiveTab] = useState("brand-info");
  const [loading, setLoading] = useState(true);
  const [brandInfo, setBrandInfo] = useState<BrandInfo | null>(null);
  const [businessSetup, setBusinessSetup] = useState<BusinessSetup | null>(
    null,
  );
  const [contactInfo, setContactInfo] = useState<ContactInfo | null>(null);
  const [isSubscriptionModalOpen, setIsSubscriptionModalOpen] = useState(false);

  useEffect(() => {
    if (brandId) {
      fetchBrandDetails();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [brandId]);

  const fetchBrandDetails = async () => {
    try {
      setLoading(true);

      // Fetch all data in parallel
      const [brandResponse, businessResponse, contactResponse] =
        await Promise.all([
          apiClient.get(`/brand/brand-info/${brandId}`),
          apiClient.get(`/brand/business-setup/${brandId}`),
          apiClient.get(`/brand/contact-info/${brandId}`),
        ]);

      // Check responses for errors
      checkApiResponse(brandResponse);
      checkApiResponse(businessResponse);
      checkApiResponse(contactResponse);

      // Set data
      setBrandInfo(brandResponse.data.data);
      setBusinessSetup(businessResponse.data.data);
      setContactInfo(contactResponse.data.data);
    } catch (error) {
      console.error("Error fetching brand details:", error);
      if (error instanceof Error) {
        toast.error(error.message);
      } else {
        const errorResult = handleApiError(error);
        toast.error(errorResult.message);
      }
    } finally {
      setLoading(false);
    }
  };

  const getStatusBadgeVariant = (status: string) => {
    switch (status?.toLowerCase()) {
      case "active":
        return "default";
      case "pending":
        return "secondary";
      case "inactive":
        return "destructive";
      default:
        return "outline";
    }
  };

  if (loading) {
    return (
      <div className="space-y-8">
        <Skeleton className="h-8 w-48" />
        <Card>
          <CardHeader>
            <Skeleton className="h-6 w-64" />
          </CardHeader>
          <CardContent className="space-y-4">
            <Skeleton className="h-32 w-full" />
            <Skeleton className="h-32 w-full" />
            <Skeleton className="h-32 w-full" />
          </CardContent>
        </Card>
      </div>
    );
  }

  if (!brandInfo) {
    return (
      <div className="py-12 text-center">
        <h2 className="mb-2 text-2xl font-semibold">Brand not found</h2>
        <p className="text-muted-foreground mb-4">
          The requested brand could not be found.
        </p>
        <Button onClick={() => router.push(`/${locale}/dashboard/brands`)}>
          Back to Brands
        </Button>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Button
            variant="ghost"
            size="icon"
            onClick={() => router.push(`/${locale}/dashboard/brands`)}
          >
            <ArrowLeft className="h-4 w-4" />
          </Button>
          <div>
            <h1 className="text-2xl font-bold">{brandInfo.brandName}</h1>
            <p className="text-muted-foreground text-sm">
              Brand ID: {brandInfo.brandId}
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <Badge variant={getStatusBadgeVariant(brandInfo.accountStatus)}>
            {brandInfo.accountStatus}
          </Badge>
          <Button
            size="sm"
            className="bg-amber-600 text-white hover:bg-amber-700"
            onClick={() => setIsSubscriptionModalOpen(true)}
          >
            <Sparkles className="mr-2 h-4 w-4" />
            Upgrade
          </Button>
          <Button
            onClick={() =>
              router.push(`/${locale}/dashboard/brands/${brandId}/edit`)
            }
            size="sm"
          >
            Edit Brand
          </Button>
        </div>
      </div>

      {/* Brand Metric */}
      <BrandMetrics brandId={brandId} />

      {/* Tabs */}
      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="brand-info" className="flex items-center gap-2">
            <Building className="h-4 w-4" />
            Brand Info
          </TabsTrigger>
          <TabsTrigger
            value="business-setup"
            className="flex items-center gap-2"
          >
            <Briefcase className="h-4 w-4" />
            Business Setup
          </TabsTrigger>
          <TabsTrigger value="contact-info" className="flex items-center gap-2">
            <Phone className="h-4 w-4" />
            Contact Info
          </TabsTrigger>
          <TabsTrigger
            value="subscription-history"
            className="flex items-center gap-2"
          >
            <CreditCard className="h-4 w-4" />
            Subscription
          </TabsTrigger>
        </TabsList>

        {/* Brand Info Tab */}
        <TabsContent value="brand-info">
          <Card>
            <CardHeader>
              <CardTitle>Brand Information</CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              {/* Logo and Banner */}
              <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
                {brandInfo.brandLogoUrl && (
                  <div>
                    <p className="mb-2 text-sm font-medium">Brand Logo</p>
                    <div className="relative h-32 w-32 overflow-hidden rounded-lg border">
                      <Image
                        src={brandInfo.brandLogoUrl}
                        alt="Brand Logo"
                        fill
                        className="object-cover"
                      />
                    </div>
                  </div>
                )}
                {brandInfo.brandBannerUrl && (
                  <div>
                    <p className="mb-2 text-sm font-medium">Brand Banner</p>
                    <div className="relative h-32 w-64 overflow-hidden rounded-lg border">
                      <Image
                        src={brandInfo.brandBannerUrl}
                        alt="Brand Banner"
                        fill
                        className="object-cover"
                      />
                    </div>
                  </div>
                )}
              </div>

              {/* Category Information */}
              <div className="space-y-4">
                <div>
                  <p className="text-muted-foreground text-sm font-medium">
                    Category
                  </p>
                  <p className="text-base">{brandInfo.category.categoryName}</p>
                </div>

                {brandInfo.subCategories.length > 0 && (
                  <div>
                    <p className="text-muted-foreground mb-2 text-sm font-medium">
                      Subcategories
                    </p>
                    <div className="flex flex-wrap gap-2">
                      {brandInfo.subCategories.map((subCategory) => (
                        <Badge key={subCategory.id} variant="secondary">
                          {locale === "ar"
                            ? subCategory.nameAr
                            : subCategory.nameEn}
                        </Badge>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Business Setup Tab */}
        <TabsContent value="business-setup">
          <Card>
            <CardHeader className="border-b bg-gray-50/50">
              <CardTitle className="text-2xl">Business Setup</CardTitle>
              <p className="text-muted-foreground mt-1 text-sm">
                Configure cashback, rewards, and commission settings
              </p>
            </CardHeader>
            <CardContent className="space-y-6">
              {businessSetup && (
                <>
                  {/* Cashback and Rewards Grid */}
                  <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
                    {/* Cashback Settings Card */}
                    <div className="relative overflow-hidden rounded-xl bg-gradient-to-br from-blue-50 to-blue-100/50 p-6 transition-transform">
                      <div className="mb-4 flex items-start justify-between">
                        <div className="flex items-center gap-3">
                          <div className="rounded-lg bg-blue-600 p-2">
                            <Wallet className="h-5 w-5 text-white" />
                          </div>
                          <h3 className="text-lg font-semibold">
                            Cashback Settings
                          </h3>
                        </div>
                        <Badge
                          variant={
                            businessSetup.isCashBackEnabled
                              ? "default"
                              : "secondary"
                          }
                          className={
                            businessSetup.isCashBackEnabled
                              ? "bg-green-100 text-green-800 hover:bg-green-100"
                              : ""
                          }
                        >
                          {businessSetup.isCashBackEnabled
                            ? "Enabled"
                            : "Disabled"}
                        </Badge>
                      </div>

                      {businessSetup.isCashBackEnabled && (
                        <div className="space-y-4">
                          <div className="rounded-lg bg-white/80 p-4 backdrop-blur">
                            <div className="flex items-center justify-between">
                              <div>
                                <p className="text-sm font-medium text-gray-600">
                                  Cashback Rate
                                </p>
                                <p className="mt-1 text-2xl font-bold text-gray-900">
                                  {businessSetup.cashBackRate}
                                </p>
                              </div>
                              <div className="rounded-full bg-blue-100 p-3">
                                <Percent className="h-6 w-6 text-blue-600" />
                              </div>
                            </div>
                          </div>

                          <div className="flex items-center gap-2 text-sm text-gray-600">
                            <Info className="h-4 w-4" />
                            <span>Applied to all eligible purchases</span>
                          </div>
                        </div>
                      )}
                    </div>

                    {/* Reward Settings Card */}
                    <div className="relative overflow-hidden rounded-xl bg-gradient-to-br from-purple-50 to-purple-100/50 p-6 transition-transform">
                      <div className="mb-4 flex items-start justify-between">
                        <div className="flex items-center gap-3">
                          <div className="rounded-lg bg-purple-600 p-2">
                            <Gift className="h-5 w-5 text-white" />
                          </div>
                          <h3 className="text-lg font-semibold">
                            Reward Settings
                          </h3>
                        </div>
                        <Badge
                          variant={
                            businessSetup.isRewardEnabled
                              ? "default"
                              : "secondary"
                          }
                          className={
                            businessSetup.isRewardEnabled
                              ? "bg-green-100 text-green-800 hover:bg-green-100"
                              : ""
                          }
                        >
                          {businessSetup.isRewardEnabled
                            ? "Enabled"
                            : "Disabled"}
                        </Badge>
                      </div>

                      {businessSetup.isRewardEnabled && (
                        <div className="space-y-4">
                          <div className="grid grid-cols-3 gap-3">
                            <div className="rounded-lg bg-white/80 p-4 backdrop-blur">
                              <p className="text-sm font-medium text-gray-600">
                                Reward Value
                              </p>
                              <p className="mt-1 text-2xl font-bold text-gray-900">
                                {businessSetup.rewardValue}
                              </p>
                            </div>
                            {businessSetup.orderCountToReward && (
                              <div className="rounded-lg bg-white/80 p-4 backdrop-blur">
                                <p className="text-sm font-medium text-gray-600">
                                  Orders Required
                                </p>
                                <p className="mt-1 text-2xl font-bold text-gray-900">
                                  {businessSetup.orderCountToReward}
                                </p>
                              </div>
                            )}
                            {businessSetup.rewardType && (
                              <div className="rounded-lg bg-white/80 p-4 backdrop-blur">
                                <p className="text-sm font-medium text-gray-600">
                                  Reward Type
                                </p>
                                <p className="mt-1 text-2xl font-bold text-gray-900">
                                  {businessSetup.rewardType}
                                </p>
                              </div>
                            )}
                          </div>

                          <div className="flex items-center gap-2 text-sm text-gray-600">
                            <Trophy className="h-4 w-4" />
                            <span>Customers earn after completing orders</span>
                          </div>
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Commission Section */}
                  <div className="relative overflow-hidden rounded-xl bg-gradient-to-r from-amber-50 to-orange-50 p-6">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <div className="rounded-lg bg-orange-600 p-2">
                          <HandCoins className="h-5 w-5 text-white" />
                        </div>
                        <div>
                          <h3 className="text-lg font-semibold">
                            UPZ Commission
                          </h3>
                          <p className="mt-1 text-sm text-gray-600">
                            Platform commission rate on transactions
                          </p>
                        </div>
                      </div>
                      <div className="text-right">
                        <p className="text-3xl font-bold text-gray-900">
                          {businessSetup.upzCommission}
                        </p>
                        <p className="text-sm text-gray-500">per transaction</p>
                      </div>
                    </div>
                  </div>

                  {/* Contract Documents Section */}
                  {businessSetup.documentUrls &&
                    businessSetup.documentUrls.length > 0 && (
                      <div className="rounded-xl bg-gray-50 p-6">
                        <div className="mb-4 flex items-center gap-3">
                          <div className="rounded-lg bg-gray-600 p-2">
                            <FileText className="h-5 w-5 text-white" />
                          </div>
                          <h3 className="text-lg font-semibold">
                            Contract Documents
                          </h3>
                        </div>

                        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
                          {businessSetup.documentUrls.map((url, index) => (
                            <div
                              key={index}
                              className="flex items-center justify-between rounded-lg bg-white p-4 transition-shadow hover:shadow-md"
                            >
                              <div className="flex items-center gap-3">
                                <div className="rounded-lg bg-gray-100 p-2">
                                  <FileCheck className="h-5 w-5 text-gray-600" />
                                </div>
                                <div>
                                  <p className="font-medium text-gray-900">
                                    Document {index + 1}
                                  </p>
                                  <p className="text-sm text-gray-500">
                                    Contract file
                                  </p>
                                </div>
                              </div>
                              <a
                                href={url}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="rounded-lg p-2 transition-colors hover:bg-gray-100"
                              >
                                <ExternalLink className="h-4 w-4 text-gray-600" />
                              </a>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                </>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        {/* Contact Info Tab */}
        <TabsContent value="contact-info">
          <Card>
            <CardHeader>
              <CardTitle>Contact Information</CardTitle>
            </CardHeader>
            <CardContent>
              {contactInfo && (
                <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
                  <div className="space-y-4">
                    <div>
                      <p className="text-muted-foreground text-sm font-medium">
                        Contact Name
                      </p>
                      <p className="text-base">{contactInfo.contactName}</p>
                    </div>
                    <div>
                      <p className="text-muted-foreground text-sm font-medium">
                        Email
                      </p>
                      <p className="text-base">{contactInfo.contactEmail}</p>
                    </div>
                  </div>
                  <div className="space-y-4">
                    <div>
                      <p className="text-muted-foreground text-sm font-medium">
                        Mobile
                      </p>
                      <p className="text-base">{contactInfo.contactMobile}</p>
                    </div>
                    <div>
                      <p className="text-muted-foreground text-sm font-medium">
                        Country
                      </p>
                      <p className="text-base">{contactInfo.country}</p>
                    </div>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        {/* Subscription History Tab */}
        <TabsContent value="subscription-history" className="space-y-6">
          <SubscriptionStatus brandId={brandId} />
          <SubscriptionHistoryTable
            brandId={brandId}
            onAddSubscription={() => setIsSubscriptionModalOpen(true)}
          />
        </TabsContent>
      </Tabs>

      <SubscriptionModal
        brandId={brandId}
        isOpen={isSubscriptionModalOpen}
        onClose={() => setIsSubscriptionModalOpen(false)}
      />
    </div>
  );
}
