"use client"

import { useRef, useState } from "react"
import { EllipsisVertical, RotateCcw, Trash2 } from "lucide-react"

import { DeleteWelfareIssuanceDialog } from "@/components/stores/delete-welfare-issuance-dialog"
import { ReturnWelfareIssuanceDialog } from "@/components/stores/return-welfare-issuance-dialog"
import { Button } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { canDeleteWelfare, canIssueWelfare } from "@/lib/permissions"
import type { WelfareIssuance } from "@/lib/types/people"
import { useAuth } from "@/providers/auth-provider"

type WelfareIssuanceActionsProps = {
  issuance: WelfareIssuance
  staffName: string
}

type OpenDialog = "return" | "delete" | null

/** The ⋮ menu for a welfare issuance: return it or delete the record. */
export function WelfareIssuanceActions({
  issuance,
  staffName,
}: WelfareIssuanceActionsProps) {
  const [openDialog, setOpenDialog] = useState<OpenDialog>(null)
  const triggerRef = useRef<HTMLButtonElement>(null)
  const { user } = useAuth()

  const canReturn = !issuance.returnedDate && canIssueWelfare(user)
  const canDelete = canDeleteWelfare(user)

  if (!canReturn && !canDelete) return null

  // The dialogs open from a menu that's gone by the time they close, so
  // send focus back to the ⋮ button instead.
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
            aria-label={`Actions for ${staffName}'s ${issuance.item}`}
            className="rounded-full text-muted-foreground aria-expanded:bg-muted aria-expanded:text-foreground"
          >
            <EllipsisVertical aria-hidden="true" />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="w-48 p-1.5">
          {canReturn && (
            <DropdownMenuItem
              className="h-9 px-2"
              onSelect={() => setOpenDialog("return")}
            >
              <RotateCcw aria-hidden="true" />
              Record return
            </DropdownMenuItem>
          )}
          {canDelete && (
            <DropdownMenuItem
              variant="destructive"
              className="h-9 px-2"
              onSelect={() => setOpenDialog("delete")}
            >
              <Trash2 aria-hidden="true" />
              Delete issuance
            </DropdownMenuItem>
          )}
        </DropdownMenuContent>
      </DropdownMenu>

      <ReturnWelfareIssuanceDialog
        issuance={issuance}
        staffName={staffName}
        open={openDialog === "return"}
        onOpenChange={(open) => setOpenDialog(open ? "return" : null)}
        onCloseAutoFocus={focusTrigger}
      />
      <DeleteWelfareIssuanceDialog
        issuance={issuance}
        staffName={staffName}
        open={openDialog === "delete"}
        onOpenChange={(open) => setOpenDialog(open ? "delete" : null)}
        onCloseAutoFocus={focusTrigger}
      />
    </>
  )
}
