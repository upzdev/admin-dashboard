import { useState } from "react";
import { useMutation } from "@tanstack/react-query";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { toast } from "sonner";
import apiClient from "@/lib/axios";

interface AddNotesDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  requestId: number | null;
  onSuccess?: () => void;
}

interface AddNotesData {
  id: number;
  note: string;
}

export function AddNotesDialog({
  open,
  onOpenChange,
  requestId,
  onSuccess,
}: AddNotesDialogProps) {
  const [note, setNote] = useState("");

  // Add notes mutation
  const addNotesMutation = useMutation({
    mutationFn: async (data: AddNotesData) => {
      const response = await apiClient.put("/support-request/add-Notes", data);

      if (response.data?.hasError === true) {
        throw new Error(response.data.messages?.[0] || "Failed to add notes");
      }

      return response.data;
    },
    onSuccess: () => {
      toast.success("Notes added successfully");
      setNote("");
      onOpenChange(false);
      onSuccess?.();
    },
    onError: () => {
      toast.error("Failed to add notes");
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (!note.trim()) {
      toast.error("Please enter a note");
      return;
    }

    if (!requestId) {
      toast.error("Invalid request ID");
      return;
    }

    addNotesMutation.mutate({
      id: requestId,
      note: note.trim(),
    });
  };

  const handleOpenChange = (newOpen: boolean) => {
    if (!newOpen && !addNotesMutation.isPending) {
      setNote("");
    }
    onOpenChange(newOpen);
  };

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent className="sm:max-w-[500px]">
        <form onSubmit={handleSubmit}>
          <DialogHeader>
            <DialogTitle>Add Notes</DialogTitle>
            <DialogDescription>
              Add notes to this support request
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="note">Note</Label>
              <Textarea
                id="note"
                value={note}
                onChange={(e) => setNote(e.target.value)}
                placeholder="Enter your notes here..."
                rows={6}
              />
            </div>
          </div>

          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => handleOpenChange(false)}
              disabled={addNotesMutation.isPending}
            >
              Cancel
            </Button>
            <Button type="submit" disabled={addNotesMutation.isPending}>
              {addNotesMutation.isPending ? "Adding..." : "Add Notes"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
