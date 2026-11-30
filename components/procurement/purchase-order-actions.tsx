"use client"

import { useRef, useState } from "react"
import {
  CheckCircle2,
  EllipsisVertical,
  Pencil,
  Trash2,
} from "lucide-react"

import { DeletePurchaseOrderDialog } from "@/components/procurement/delete-purchase-order-dialog"
import { DeliverPurchaseOrderDialog } from "@/components/procurement/deliver-purchase-order-dialog"
import { UpdatePurchaseOrderDialog } from "@/components/procurement/update-purchase-order-dialog"
import { Button } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import type { PurchaseOrder } from "@/lib/types/procurement"

type OpenDialog = "edit" | "delete" | "deliver" | null

/** The ⋮ menu for a purchase order, with its delivery and edit dialogs. */
export function PurchaseOrderActions({
  purchaseOrder,
}: {
  purchaseOrder: PurchaseOrder
}) {
  const [openDialog, setOpenDialog] = useState<OpenDialog>(null)
  const triggerRef = useRef<HTMLButtonElement>(null)

  const canDeliver =
    purchaseOrder.status === "Issued" ||
    purchaseOrder.status === "PartialDelivery"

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
            aria-label={`Actions for ${purchaseOrder.number}`}
            className="rounded-full text-muted-foreground aria-expanded:bg-muted aria-expanded:text-foreground"
          >
            <EllipsisVertical aria-hidden="true" />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="w-52 p-1.5">
          {canDeliver && (
            <DropdownMenuItem
              className="h-9 px-2"
              onSelect={() => setOpenDialog("deliver")}
            >
              <CheckCircle2 aria-hidden="true" />
              Mark delivered
            </DropdownMenuItem>
          )}
          <DropdownMenuItem
            className="h-9 px-2"
            onSelect={() => setOpenDialog("edit")}
          >
            <Pencil aria-hidden="true" />
            Edit purchase order
          </DropdownMenuItem>
          <DropdownMenuSeparator />
          <DropdownMenuItem
            variant="destructive"
            className="h-9 px-2"
            onSelect={() => setOpenDialog("delete")}
          >
            <Trash2 aria-hidden="true" />
            Delete purchase order
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>

      <UpdatePurchaseOrderDialog
        purchaseOrder={purchaseOrder}
        open={openDialog === "edit"}
        onOpenChange={(open) => setOpenDialog(open ? "edit" : null)}
        onCloseAutoFocus={focusTrigger}
      />
      <DeliverPurchaseOrderDialog
        purchaseOrder={purchaseOrder}
        open={openDialog === "deliver"}
        onOpenChange={(open) => setOpenDialog(open ? "deliver" : null)}
        onCloseAutoFocus={focusTrigger}
      />
      <DeletePurchaseOrderDialog
        purchaseOrder={purchaseOrder}
        open={openDialog === "delete"}
        onOpenChange={(open) => setOpenDialog(open ? "delete" : null)}
        onCloseAutoFocus={focusTrigger}
      />
    </>
  )
}
