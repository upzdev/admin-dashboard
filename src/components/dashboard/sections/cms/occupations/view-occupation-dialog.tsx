import { useQuery } from "@tanstack/react-query";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Skeleton } from "@/components/ui/skeleton";
import apiClient from "@/lib/axios";

interface ViewOccupationDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  occupationId: number | null;
}

interface OccupationResponse {
  data: {
    id: number;
    nameEn: string;
    nameAr: string;
  };
  success: boolean;
  hasError: boolean;
  messages: string[];
  code: number;
}

export function ViewOccupationDialog({
  open,
  onOpenChange,
  occupationId,
}: ViewOccupationDialogProps) {
  const { data, isLoading } = useQuery({
    queryKey: ["occupation", occupationId],
    queryFn: async () => {
      if (!occupationId) return null;
      const response = await apiClient.get<OccupationResponse>(
        `/cms/occupation/${occupationId}`,
      );
      return response.data;
    },
    enabled: !!occupationId && open,
  });

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle>View Occupation</DialogTitle>
          <DialogDescription>Occupation details</DialogDescription>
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
            <div>
              <label className="text-muted-foreground text-sm font-medium">
                ID
              </label>
              <p className="text-lg font-medium">{data.data.id}</p>
            </div>
            <div>
              <label className="text-muted-foreground text-sm font-medium">
                Name (English)
              </label>
              <p className="text-lg">{data.data.nameEn}</p>
            </div>
            <div>
              <label className="text-muted-foreground text-sm font-medium">
                Name (Arabic)
              </label>
              <p className="font-arabic text-right text-lg" dir="rtl">
                {data.data.nameAr}
              </p>
            </div>
          </div>
        ) : (
          <p className="text-muted-foreground text-center">
            Failed to load occupation details
          </p>
        )}
      </DialogContent>
    </Dialog>
  );
}
