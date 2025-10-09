import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import {
  AlertCircle,
  DollarSign,
  Package,
  Percent,
  Receipt,
  Store,
  TrendingUp,
} from "lucide-react";
import { Alert, AlertDescription } from "@/components/ui/alert";
import apiClient from "@/lib/axios";

interface BrandMetricsProps {
  brandId: string;
}

interface MetricData {
  brandId: string;
  totalOrders: number;
  totalRevenue: number;
  totalOffers: number;
  totalBranches: number;
  totalRewardGiven: number;
  totalGivenCashBack: number;
  totalUpzCommission: number;
  brandPayOut: number;
}

interface ApiResponse {
  data: MetricData;
  timestamp: string;
  success: boolean;
  hasError: boolean;
  messages: string[];
  code: number;
  paginated: boolean;
}

const MetricCard = ({
  title,
  value,
  icon: Icon,
  format = "number",
}: {
  title: string;
  value: number;
  icon: React.ElementType;
  format?: "currency" | "number";
}) => {
  const formattedValue =
    format === "currency"
      ? new Intl.NumberFormat("en-US", {
          style: "currency",
          currency: "USD",
        }).format(value)
      : new Intl.NumberFormat("en-US").format(value);

  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
        <CardTitle className="text-sm font-medium">{title}</CardTitle>
        <Icon className="text-muted-foreground h-4 w-4" />
      </CardHeader>
      <CardContent>
        <div className="text-2xl font-bold">{formattedValue}</div>
      </CardContent>
    </Card>
  );
};

const MetricCardSkeleton = () => (
  <Card>
    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
      <Skeleton className="h-4 w-[100px]" />
      <Skeleton className="h-4 w-4" />
    </CardHeader>
    <CardContent>
      <Skeleton className="h-8 w-[120px]" />
    </CardContent>
  </Card>
);

export default function BrandMetrics({ brandId }: BrandMetricsProps) {
  const { data, isLoading, error } = useQuery<ApiResponse>({
    queryKey: ["brandMetrics", brandId],
    queryFn: async () => {
      const response = await apiClient.get(`/brand/metric/${brandId}`);
      return response.data;
    },
    enabled: !!brandId,
    // staleTime: 5 * 60 * 1000, // 5 minutes
    // gcTime: 10 * 60 * 1000, // 10 minutes
  });

  if (!brandId) {
    return (
      <Alert>
        <AlertCircle className="h-4 w-4" />
        <AlertDescription>No brand ID provided</AlertDescription>
      </Alert>
    );
  }

  if (error) {
    return (
      <Alert variant="destructive">
        <AlertCircle className="h-4 w-4" />
        <AlertDescription>
          Failed to load brand metrics. Please try again later.
        </AlertDescription>
      </Alert>
    );
  }

  if (isLoading) {
    return (
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        {[...Array(8)].map((_, i) => (
          <MetricCardSkeleton key={i} />
        ))}
      </div>
    );
  }

  if (!data?.data || data.hasError) {
    return (
      <Alert variant="destructive">
        <AlertCircle className="h-4 w-4" />
        <AlertDescription>
          {data?.messages?.join(", ") || "Unable to retrieve metrics data"}
        </AlertDescription>
      </Alert>
    );
  }

  const metrics = data.data;

  const metricItems = [
    {
      title: "Total Orders",
      value: metrics.totalOrders,
      icon: Package,
      format: "number" as const,
    },
    {
      title: "Total Revenue",
      value: metrics.totalRevenue,
      icon: DollarSign,
      format: "currency" as const,
    },
    {
      title: "Total Offers",
      value: metrics.totalOffers,
      icon: Percent,
      format: "number" as const,
    },
    {
      title: "Total Branches",
      value: metrics.totalBranches,
      icon: Store,
      format: "number" as const,
    },
    {
      title: "Rewards Given",
      value: metrics.totalRewardGiven,
      icon: TrendingUp,
      format: "number" as const,
    },
    {
      title: "Cashback Given",
      value: metrics.totalGivenCashBack,
      icon: Receipt,
      format: "currency" as const,
    },
    {
      title: "Upz Commission",
      value: metrics.totalUpzCommission,
      icon: DollarSign,
      format: "currency" as const,
    },
    {
      title: "Brand Payout",
      value: metrics.brandPayOut,
      icon: DollarSign,
      format: "currency" as const,
    },
  ];

  return (
    <div className="space-y-4">
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        {metricItems.map((item, index) => (
          <MetricCard
            key={index}
            title={item.title}
            value={item.value}
            icon={item.icon}
            format={item.format}
          />
        ))}
      </div>
    </div>
  );
}
