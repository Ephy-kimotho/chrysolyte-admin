"use client"

import { useRef, useState } from "react"
import { EllipsisVertical, Pencil, Trash2 } from "lucide-react"

import { ConfirmDialog } from "@/components/confirm-dialog"
import { LoadError } from "@/components/load-error"
import {
  AddToolboxTalkDialog,
  UpdateToolboxTalkDialog,
} from "@/components/safety-quality/toolbox-talk-form-dialog"
import {
  TableCard,
  tableCellClassName,
  tableHeadClassName,
} from "@/components/table-card"
import { Button } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { Skeleton } from "@/components/ui/skeleton"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { useStaffNames } from "@/hooks/use-staff-names"
import {
  useDeleteToolboxTalk,
  useToolboxTalks,
} from "@/hooks/use-toolbox-talks"
import { formatDate } from "@/lib/format"
import type { ToolboxTalk } from "@/lib/types/safety-quality"

const columnCount = 6

type OpenDialog = "update" | "delete" | null

/** A project's toolbox talks, with add, edit and delete actions. */
export function ToolboxTalksTab({ projectId }: { projectId: string }) {
  const talksQuery = useToolboxTalks(projectId)
  const talks = talksQuery.data ?? []
  const staffNames = useStaffNames()

  return (
    <TableCard
      titleId="toolbox-talks-heading"
      title="Toolbox talks"
      titleClassName="text-xl text-heading"
      action={<AddToolboxTalkDialog projectId={projectId} />}
    >
      {talksQuery.isError ? (
        <LoadError
          error={talksQuery.error}
          fallback="We couldn't load the toolbox talks."
          onRetry={() => talksQuery.refetch()}
          isRetrying={talksQuery.isFetching}
        />
      ) : (
        <Table className="min-w-[46rem]">
          <TableHeader>
            <TableRow className="hover:bg-transparent">
              <TableHead className={tableHeadClassName}>Date</TableHead>
              <TableHead className={tableHeadClassName}>Topic</TableHead>
              <TableHead className={tableHeadClassName}>Facilitator</TableHead>
              <TableHead className={tableHeadClassName}>Attendees</TableHead>
              <TableHead className={tableHeadClassName}>Sign-off</TableHead>
              <TableHead className={`${tableHeadClassName} w-12`}>
                <span className="sr-only">Actions</span>
              </TableHead>
            </TableRow>
          </TableHeader>
          <TableBody className="[&_tr:last-child]:border-b">
            {talksQuery.isPending ? (
              [0, 1].map((row) => (
                <TableRow key={row} className="hover:bg-transparent">
                  {Array.from({ length: columnCount }, (_, cell) => (
                    <TableCell key={cell} className={tableCellClassName}>
                      <Skeleton className="h-4 w-20" />
                    </TableCell>
                  ))}
                </TableRow>
              ))
            ) : talks.length === 0 ? (
              <TableRow className="hover:bg-transparent">
                <TableCell
                  colSpan={columnCount}
                  className="px-2.5 py-8 text-center text-muted-foreground"
                >
                  No toolbox talks for this project yet.
                </TableCell>
              </TableRow>
            ) : (
              talks.map((talk) => (
                <TableRow key={talk.id}>
                  <TableCell
                    className={`${tableCellClassName} whitespace-nowrap tabular-nums`}
                  >
                    <time dateTime={talk.talkDate}>
                      {formatDate(talk.talkDate)}
                    </time>
                  </TableCell>
                  <TableCell className={`${tableCellClassName} min-w-56`}>
                    {talk.topic}
                  </TableCell>
                  <TableCell className={tableCellClassName}>
                    {staffNames.get(talk.facilitatorId) ?? "—"}
                  </TableCell>
                  <TableCell
                    className={`${tableCellClassName} tabular-nums`}
                  >
                    {talk.attendeeCount}
                  </TableCell>
                  <TableCell className={tableCellClassName}>
                    {talk.signOffUrl ? (
                      <a
                        href={talk.signOffUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="text-primary underline-offset-4 hover:underline"
                      >
                        View sheet
                      </a>
                    ) : (
                      "—"
                    )}
                  </TableCell>
                  <TableCell
                    className={`${tableCellClassName} py-2 text-right`}
                  >
                    <ToolboxTalkActions talk={talk} />
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      )}
    </TableCard>
  )
}

function ToolboxTalkActions({ talk }: { talk: ToolboxTalk }) {
  const [openDialog, setOpenDialog] = useState<OpenDialog>(null)
  const triggerRef = useRef<HTMLButtonElement>(null)
  const deleteTalk = useDeleteToolboxTalk(talk.projectId)

  function focusTrigger(event: Event) {
    event.preventDefault()
    triggerRef.current?.focus()
  }

  function handleDeleteDialogChange(open: boolean) {
    if (!open && !deleteTalk.isPending) deleteTalk.reset()
    setOpenDialog(open ? "delete" : null)
  }

  return (
    <>
      <DropdownMenu modal={false}>
        <DropdownMenuTrigger asChild>
          <Button
            ref={triggerRef}
            variant="ghost"
            size="icon-lg"
            aria-label={`Actions for ${talk.topic}`}
            className="rounded-full text-muted-foreground aria-expanded:bg-muted aria-expanded:text-foreground"
          >
            <EllipsisVertical aria-hidden="true" />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="w-48 p-1.5">
          <DropdownMenuItem
            className="h-9 px-2"
            onSelect={() => setOpenDialog("update")}
          >
            <Pencil aria-hidden="true" />
            Update talk
          </DropdownMenuItem>
          <DropdownMenuItem
            variant="destructive"
            className="h-9 px-2"
            onSelect={() => setOpenDialog("delete")}
          >
            <Trash2 aria-hidden="true" />
            Delete talk
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>

      <UpdateToolboxTalkDialog
        talk={talk}
        open={openDialog === "update"}
        onOpenChange={(open) => setOpenDialog(open ? "update" : null)}
        onCloseAutoFocus={focusTrigger}
      />
      <ConfirmDialog
        open={openDialog === "delete"}
        onOpenChange={handleDeleteDialogChange}
        title="Delete this toolbox talk?"
        description={`${talk.topic} (${talk.talkDate}) will be removed. You can't undo this.`}
        confirmLabel="Delete talk"
        pendingLabel="Deleting…"
        isPending={deleteTalk.isPending}
        error={deleteTalk.error}
        errorFallback="We couldn't delete this toolbox talk. Try again."
        destructive
        onConfirm={() =>
          deleteTalk.mutate(talk, { onSuccess: () => setOpenDialog(null) })
        }
        onCloseAutoFocus={focusTrigger}
      />
    </>
  )
}
