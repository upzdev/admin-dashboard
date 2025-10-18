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

interface ViewSupportRequestDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  requestId: number | null;
}

interface SupportRequestData {
  requestId: number;
  fullName: string;
  emailAddress: string;
  subject: string;
  body: string;
  status: string;
  createdAt: string;
  updatedAt: string;
}

interface SupportRequestResponse {
  data: SupportRequestData;
  success: boolean;
  hasError: boolean;
  messages: string[];
  code: number;
}

const getStatusVariant = (
  status: string,
): "default" | "secondary" | "destructive" | "outline" => {
  switch (status) {
    case "New":
      return "default";
    case "In_progress":
      return "secondary";
    case "Resolved":
      return "outline";
    case "Closed":
      return "destructive";
    default:
      return "default";
  }
};

export function ViewSupportRequestDialog({
  open,
  onOpenChange,
  requestId,
}: ViewSupportRequestDialogProps) {
  const { data, isLoading } = useQuery({
    queryKey: ["support-request", requestId],
    queryFn: async () => {
      if (!requestId) return null;
      const response = await apiClient.get<SupportRequestResponse>(
        `/support-request/single-support-request`,
        { params: { requestId } },
      );
      return response.data;
    },
    enabled: !!requestId && open,
  });

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[600px]">
        <DialogHeader>
          <DialogTitle>View Support Request</DialogTitle>
          <DialogDescription>Support request details</DialogDescription>
        </DialogHeader>

        {isLoading ? (
          <div className="space-y-4">
            <div className="space-y-2">
              <Skeleton className="h-4 w-24" />
              <Skeleton className="h-8 w-full" />
            </div>
            <div className="space-y-2">
              <Skeleton className="h-4 w-24" />
              <Skeleton className="h-8 w-full" />
            </div>
            <div className="space-y-2">
              <Skeleton className="h-4 w-24" />
              <Skeleton className="h-20 w-full" />
            </div>
          </div>
        ) : data?.data ? (
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="text-muted-foreground text-sm font-medium">
                  Request ID
                </label>
                <p className="text-lg font-medium">{data.data.requestId}</p>
              </div>
              <div>
                <label className="text-muted-foreground text-sm font-medium">
                  Status
                </label>
                <div className="mt-1">
                  <Badge variant={getStatusVariant(data.data.status)}>
                    {data.data.status.replace("_", " ")}
                  </Badge>
                </div>
              </div>
            </div>

            <div>
              <label className="text-muted-foreground text-sm font-medium">
                Full Name
              </label>
              <p className="text-lg">{data.data.fullName}</p>
            </div>

            <div>
              <label className="text-muted-foreground text-sm font-medium">
                Email Address
              </label>
              <p className="text-lg">{data.data.emailAddress}</p>
            </div>

            <div>
              <label className="text-muted-foreground text-sm font-medium">
                Subject
              </label>
              <p className="text-lg font-medium">{data.data.subject}</p>
            </div>

            <div>
              <label className="text-muted-foreground text-sm font-medium">
                Message
              </label>
              <div className="bg-muted/50 mt-1 rounded-md border p-4">
                <p className="whitespace-pre-wrap">{data.data.body}</p>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="text-muted-foreground text-sm font-medium">
                  Created At
                </label>
                <p className="text-sm">{data.data.createdAt}</p>
              </div>
              <div>
                <label className="text-muted-foreground text-sm font-medium">
                  Updated At
                </label>
                <p className="text-sm">{data.data.updatedAt}</p>
              </div>
            </div>
          </div>
        ) : (
          <p className="text-muted-foreground text-center">
            Failed to load support request details
          </p>
        )}
      </DialogContent>
    </Dialog>
  );
}
