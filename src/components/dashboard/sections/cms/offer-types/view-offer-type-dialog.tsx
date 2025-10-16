import { useQuery } from "@tanstack/react-query";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Skeleton } from "@/components/ui/skeleton";
import { Badge } from "@/components/ui/badge";
import apiClient from "@/lib/axios";

interface ViewOfferTypeDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  offerTypeId: number | null;
}

interface OfferTypeResponse {
  data: {
    id: number;
    titleEn: string;
    titleAr: string | null;
    emoji: string | null;
    status: boolean;
  };
  success: boolean;
  hasError: boolean;
  messages: string[];
  code: number;
}

export function ViewOfferTypeDialog({
  open,
  onOpenChange,
  offerTypeId,
}: ViewOfferTypeDialogProps) {
  const { data, isLoading } = useQuery({
    queryKey: ["offer-type", offerTypeId],
    queryFn: async () => {
      if (!offerTypeId) return null;
      const response = await apiClient.get<OfferTypeResponse>(
        `/cms/offer-type/${offerTypeId}`,
      );
      return response.data;
    },
    enabled: !!offerTypeId && open,
  });

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle>View Offer Type</DialogTitle>
          <DialogDescription>Offer type details</DialogDescription>
        </DialogHeader>

        {isLoading ? (
          <div className="space-y-4">
            <div className="space-y-2">
              <Skeleton className="h-4 w-16" />
              <Skeleton className="h-8 w-full" />
            </div>
            <div className="space-y-2">
              <Skeleton className="h-4 w-16" />
              <Skeleton className="h-8 w-full" />
            </div>
            <div className="space-y-2">
              <Skeleton className="h-4 w-16" />
              <Skeleton className="h-8 w-full" />
            </div>
          </div>
        ) : data?.data ? (
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="text-muted-foreground text-sm font-medium">
                  ID
                </label>
                <p className="text-lg font-medium">{data.data.id}</p>
              </div>
              <div>
                <label className="text-muted-foreground text-sm font-medium">
                  Status
                </label>
                <div className="mt-1">
                  <Badge variant={data.data.status ? "default" : "secondary"}>
                    {data.data.status ? "Active" : "Inactive"}
                  </Badge>
                </div>
              </div>
            </div>

            <div>
              <label className="text-muted-foreground text-sm font-medium">
                Emoji
              </label>
              {data.data.emoji ? (
                <p className="text-4xl">{data.data.emoji}</p>
              ) : (
                <p className="text-muted-foreground text-sm">No emoji set</p>
              )}
            </div>

            <div>
              <label className="text-muted-foreground text-sm font-medium">
                Title (English)
              </label>
              <p className="text-lg">{data.data.titleEn}</p>
            </div>

            <div>
              <label className="text-muted-foreground text-sm font-medium">
                Title (Arabic)
              </label>
              {data.data.titleAr ? (
                <p className="font-arabic text-right text-lg" dir="rtl">
                  {data.data.titleAr}
                </p>
              ) : (
                <p className="text-muted-foreground text-sm">
                  No Arabic title set
                </p>
              )}
            </div>
          </div>
        ) : (
          <p className="text-muted-foreground text-center">
            Failed to load offer type details
          </p>
        )}
      </DialogContent>
    </Dialog>
  );
}
