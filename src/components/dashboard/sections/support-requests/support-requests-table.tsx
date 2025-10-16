"use client";

import { useState } from "react";
import { DataTable } from "@/components/ui/data-table/data-table";
import { createSupportRequestColumns } from "./support-requests-data-column";
import { useQueryClient } from "@tanstack/react-query";
import { ViewSupportRequestDialog } from "./view-support-request-dialog";
import { ChangeStatusDialog } from "./change-status-dialog";
import { AddNotesDialog } from "./add-notes-dialog";

interface SupportRequest {
  requestId: number;
  fullName: string;
  emailAddress: string;
  subject: string;
  body: string;
  status: string;
  createdAt: string;
}

export function SupportRequestsTable() {
  const queryClient = useQueryClient();

  // View dialog state
  const [viewDialogOpen, setViewDialogOpen] = useState(false);
  const [selectedRequestId, setSelectedRequestId] = useState<number | null>(
    null,
  );

  // Change status dialog state
  const [changeStatusDialogOpen, setChangeStatusDialogOpen] = useState(false);
  const [requestToChangeStatus, setRequestToChangeStatus] =
    useState<SupportRequest | null>(null);

  // Add notes dialog state
  const [addNotesDialogOpen, setAddNotesDialogOpen] = useState(false);
  const [requestToAddNotes, setRequestToAddNotes] =
    useState<SupportRequest | null>(null);

  const handleView = (id: number) => {
    setSelectedRequestId(id);
    setViewDialogOpen(true);
  };

  const handleChangeStatus = (request: SupportRequest) => {
    setRequestToChangeStatus(request);
    setChangeStatusDialogOpen(true);
  };

  const handleAddNotes = (request: SupportRequest) => {
    setRequestToAddNotes(request);
    setAddNotesDialogOpen(true);
  };

  const columns = createSupportRequestColumns(
    handleView,
    handleChangeStatus,
    handleAddNotes,
  );

  return (
    <>
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold">Support Requests</h1>
            <p className="text-muted-foreground">
              Manage customer support requests
            </p>
          </div>
        </div>

        <DataTable
          columns={columns}
          queryKey="support-requests"
          apiUrl="/support-request/all"
          searchPlaceholder="Search support requests..."
          filterableColumns={[]}
        />
      </div>

      {/* View Support Request Dialog */}
      <ViewSupportRequestDialog
        open={viewDialogOpen}
        onOpenChange={setViewDialogOpen}
        requestId={selectedRequestId}
      />

      {/* Change Status Dialog */}
      <ChangeStatusDialog
        open={changeStatusDialogOpen}
        onOpenChange={setChangeStatusDialogOpen}
        requestId={requestToChangeStatus?.requestId ?? null}
        currentStatus={requestToChangeStatus?.status ?? ""}
        onSuccess={() => {
          queryClient.invalidateQueries({ queryKey: ["support-requests"] });
        }}
      />

      {/* Add Notes Dialog */}
      <AddNotesDialog
        open={addNotesDialogOpen}
        onOpenChange={setAddNotesDialogOpen}
        requestId={requestToAddNotes?.requestId ?? null}
        onSuccess={() => {
          queryClient.invalidateQueries({ queryKey: ["support-requests"] });
        }}
      />
    </>
  );
}
