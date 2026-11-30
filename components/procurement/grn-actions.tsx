"use client"

import { useRef, useState } from "react"
import { EllipsisVertical, Trash2 } from "lucide-react"

import { DeleteGrnDialog } from "@/components/procurement/delete-grn-dialog"
import { Button } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import type { Grn } from "@/lib/types/procurement"

/** The ⋮ menu for a goods received note. */
export function GrnActions({ grn }: { grn: Grn }) {
  const [deleteOpen, setDeleteOpen] = useState(false)
  const triggerRef = useRef<HTMLButtonElement>(null)

  function focusTrigger(event: Event) {
    event.preventDefault()
    triggerRef.current?.focus()
  }

  return (
    <>
      <DropdownMenu modal={false}>
        <DropdownMenuTrigger asChild>
          <Button
            ref={triggerRef}
            variant="ghost"
            size="icon-lg"
            aria-label={`Actions for ${grn.number}`}
            className="rounded-full text-muted-foreground aria-expanded:bg-muted aria-expanded:text-foreground"
          >
            <EllipsisVertical aria-hidden="true" />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="w-48 p-1.5">
          <DropdownMenuItem
            variant="destructive"
            className="h-9 px-2"
            onSelect={() => setDeleteOpen(true)}
          >
            <Trash2 aria-hidden="true" />
            Delete GRN
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>

      <DeleteGrnDialog
        grn={grn}
        open={deleteOpen}
        onOpenChange={setDeleteOpen}
        onCloseAutoFocus={focusTrigger}
      />
    </>
  )
}
