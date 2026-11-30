"use client"

import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog"
import { useDeleteSiteReportPhoto } from "@/hooks/use-site-reports"
import { getErrorMessage } from "@/lib/api/errors"

type DeleteSiteReportPhotoDialogProps = {
  reportId: string
  projectId: string
  photoUrl: string
  open: boolean
  onOpenChange: (open: boolean) => void
}

/** Confirms detaching one photo from a site report. */
export function DeleteSiteReportPhotoDialog({
  reportId,
  projectId,
  photoUrl,
  open,
  onOpenChange,
}: DeleteSiteReportPhotoDialogProps) {
  const deletePhoto = useDeleteSiteReportPhoto()

  function handleOpenChange(nextOpen: boolean) {
    if (deletePhoto.isPending) return
    onOpenChange(nextOpen)
    if (!nextOpen) deletePhoto.reset()
  }

  function handleDelete(event: React.MouseEvent) {
    event.preventDefault()
    deletePhoto.mutate(
      { reportId, projectId, url: photoUrl },
      { onSuccess: () => onOpenChange(false) }
    )
  }

  return (
    <AlertDialog open={open} onOpenChange={handleOpenChange}>
      <AlertDialogContent className="rounded-2xl">
        <AlertDialogHeader>
          <AlertDialogTitle className="text-lg font-bold text-heading">
            Delete this photo?
          </AlertDialogTitle>
          <AlertDialogDescription className="leading-relaxed">
            It will be detached from the report and deleted from storage. You
            can&apos;t undo this.
          </AlertDialogDescription>
        </AlertDialogHeader>

        {deletePhoto.isError && (
          <p
            role="alert"
            className="rounded-xl bg-destructive-muted px-3.5 py-2.5 text-sm text-destructive"
          >
            {getErrorMessage(
              deletePhoto.error,
              "We couldn't delete this photo. Try again."
            )}
          </p>
        )}

        <AlertDialogFooter>
          <AlertDialogCancel
            disabled={deletePhoto.isPending}
            className="h-10 rounded-full px-5"
          >
            Cancel
          </AlertDialogCancel>
          <AlertDialogAction
            variant="destructive"
            disabled={deletePhoto.isPending}
            onClick={handleDelete}
            className="h-10 rounded-full px-5"
          >
            {deletePhoto.isPending ? "Deleting…" : "Delete photo"}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  )
}
