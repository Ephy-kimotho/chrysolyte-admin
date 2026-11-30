"use client"

import { useRef, useState } from "react"
import { Banknote, Download, EllipsisVertical, Trash2 } from "lucide-react"

import { DeleteWageDialog } from "@/components/projects/delete-wage-dialog"
import { Button } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { useMarkWagePaid } from "@/hooks/use-mark-wage-paid"
import { downloadWagePdf } from "@/lib/api/finance"
import { saveBlob } from "@/lib/download"
import { notifyError } from "@/lib/notify"
import { canDeleteWage, canPayWage } from "@/lib/permissions"
import type { WageRecord } from "@/lib/types/wages"
import { useAuth } from "@/providers/auth-provider"

type WageActionsProps = {
  wage: WageRecord
  workerName: string
}

/** The ⋮ menu for a wage record: mark paid or delete it. */
export function WageActions({ wage, workerName }: WageActionsProps) {
  const [deleteOpen, setDeleteOpen] = useState(false)
  const triggerRef = useRef<HTMLButtonElement>(null)
  const { user } = useAuth()
  const markPaid = useMarkWagePaid()

  const canPay = !wage.paid && canPayWage(user)
  const canDelete = canDeleteWage(user)
  const [downloading, setDownloading] = useState(false)

  async function downloadPayslip() {
    setDownloading(true)
    try {
      const blob = await downloadWagePdf(wage.id)
      saveBlob(blob, `payslip-${workerName.replace(/\s+/g, "-").toLowerCase()}-${wage.weekStart}.pdf`)
    } catch (error) {
      notifyError("Couldn't download the payslip", error)
    } finally {
      setDownloading(false)
    }
  }

  // The delete dialog opens from a menu that's gone by the time it closes,
  // so send focus back to the ⋮ button instead.
  function focusTrigger(event: Event) {
    event.preventDefault()
    triggerRef.current?.focus()
  }

  return (
    <>
      {/* Non-modal, so the menu closing doesn't fight the dialog for focus. */}
      <DropdownMenu modal={false}>
        <DropdownMenuTrigger asChild>
          <Button
            ref={triggerRef}
            variant="ghost"
            size="icon-lg"
            aria-label={`Actions for ${workerName}'s wages`}
            className="rounded-full text-muted-foreground aria-expanded:bg-muted aria-expanded:text-foreground"
          >
            <EllipsisVertical aria-hidden="true" />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="w-48 p-1.5">
          <DropdownMenuItem
            className="h-9 px-2"
            disabled={downloading}
            onSelect={downloadPayslip}
          >
            <Download aria-hidden="true" />
            Download payslip
          </DropdownMenuItem>
          {canPay && (
            <DropdownMenuItem
              className="h-9 px-2"
              disabled={markPaid.isPending}
              onSelect={() => markPaid.mutate({ wage, workerName })}
            >
              <Banknote aria-hidden="true" />
              Mark as paid
            </DropdownMenuItem>
          )}
          {canDelete && (
            <DropdownMenuItem
              variant="destructive"
              className="h-9 px-2"
              onSelect={() => setDeleteOpen(true)}
            >
              <Trash2 aria-hidden="true" />
              Delete wages
            </DropdownMenuItem>
          )}
        </DropdownMenuContent>
      </DropdownMenu>

      <DeleteWageDialog
        wage={wage}
        workerName={workerName}
        open={deleteOpen}
        onOpenChange={setDeleteOpen}
        onCloseAutoFocus={focusTrigger}
      />
    </>
  )
}
