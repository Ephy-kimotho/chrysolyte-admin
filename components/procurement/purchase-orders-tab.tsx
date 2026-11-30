"use client"

import { useState } from "react"
import { X } from "lucide-react"

import { LoadError } from "@/components/load-error"
import { AddPurchaseOrderDialog } from "@/components/procurement/add-purchase-order-dialog"
import { PurchaseOrderActions } from "@/components/procurement/purchase-order-actions"
import { PurchaseOrderStatusBadge } from "@/components/procurement/procurement-badges"
import { ProjectCombobox } from "@/components/projects/project-combobox"
import {
  TableCard,
  tableCellClassName,
  tableHeadClassName,
} from "@/components/table-card"
import { Button } from "@/components/ui/button"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Skeleton } from "@/components/ui/skeleton"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { usePurchaseOrders, useSuppliers } from "@/hooks/use-procurement"
import { useProjects } from "@/hooks/use-projects"
import { formatCurrency, formatDate } from "@/lib/format"
import {
  formatPurchaseOrderStatus,
  purchaseOrderStatuses,
  shortReference,
  summarizeItems,
  type PurchaseOrderStatus,
} from "@/lib/types/procurement"

const columnCount = 9
const skeletonRows = [0, 1, 2]
const allOption = "all"

/** Purchase orders, with project and status filters and delivery actions. */
export function PurchaseOrdersTab() {
  const [projectId, setProjectId] = useState("")
  const [status, setStatus] = useState<PurchaseOrderStatus>()

  const purchaseOrders = usePurchaseOrders({
    projectId: projectId || undefined,
    status,
  })
  const suppliers = useSuppliers()
  const projects = useProjects()
  const items = purchaseOrders.data ?? []

  const projectNames = new Map(
    (projects.data ?? []).map((project) => [project.id, project.name])
  )
  const supplierNames = new Map(
    (suppliers.data ?? []).map((supplier) => [supplier.id, supplier.name])
  )
  const hasFilters = Boolean(projectId || status)

  return (
    <TableCard
      titleId="purchase-orders-heading"
      title="Purchase orders"
      titleClassName="text-xl"
      action={
        <AddPurchaseOrderDialog defaultProjectId={projectId || undefined} />
      }
    >
      <div className="flex flex-col gap-2 sm:flex-row sm:flex-wrap sm:items-center">
        <div className="w-full sm:max-w-64">
          <label htmlFor="purchase-orders-project-filter" className="sr-only">
            Filter by project
          </label>
          <ProjectCombobox
            id="purchase-orders-project-filter"
            value={projectId}
            onChange={(option) => setProjectId(option?.value ?? "")}
            placeholder="All projects"
            clearable
            className="h-10"
          />
        </div>

        <label htmlFor="purchase-orders-status-filter" className="sr-only">
          Filter by status
        </label>
        <Select
          value={status ?? allOption}
          onValueChange={(value) =>
            setStatus(
              value === allOption
                ? undefined
                : (value as PurchaseOrderStatus)
            )
          }
        >
          <SelectTrigger
            id="purchase-orders-status-filter"
            className="h-10! w-full rounded-xl bg-background/60 px-3 sm:w-48"
          >
            <SelectValue />
          </SelectTrigger>
          <SelectContent position="popper">
            <SelectItem value={allOption}>All statuses</SelectItem>
            {purchaseOrderStatuses.map((option) => (
              <SelectItem key={option} value={option}>
                {formatPurchaseOrderStatus(option)}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>

        {hasFilters && (
          <Button
            type="button"
            variant="ghost"
            onClick={() => {
              setProjectId("")
              setStatus(undefined)
            }}
            className="h-10 w-fit rounded-full px-3 text-muted-foreground"
          >
            <X aria-hidden="true" />
            Clear filters
          </Button>
        )}
      </div>

      {purchaseOrders.isError ? (
        <LoadError
          error={purchaseOrders.error}
          fallback="We couldn't load the purchase orders."
          onRetry={() => purchaseOrders.refetch()}
          isRetrying={purchaseOrders.isFetching}
        />
      ) : (
        <Table
          aria-busy={purchaseOrders.isPending || purchaseOrders.isPlaceholderData}
          className="min-w-[64rem]"
        >
          <TableHeader>
            <TableRow className="hover:bg-transparent">
              <TableHead className={tableHeadClassName}>PO</TableHead>
              <TableHead className={tableHeadClassName}>Project</TableHead>
              <TableHead className={tableHeadClassName}>Supplier</TableHead>
              <TableHead className={tableHeadClassName}>Quotation</TableHead>
              <TableHead className={tableHeadClassName}>Items</TableHead>
              <TableHead className={tableHeadClassName}>Total</TableHead>
              <TableHead className={tableHeadClassName}>Status</TableHead>
              <TableHead className={tableHeadClassName}>Expected</TableHead>
              <TableHead className={tableHeadClassName}>
                <span className="sr-only">Actions</span>
              </TableHead>
            </TableRow>
          </TableHeader>
          <TableBody className="[&_tr:last-child]:border-b">
            {purchaseOrders.isPending ? (
              skeletonRows.map((row) => (
                <TableRow key={row} className="hover:bg-transparent">
                  {Array.from({ length: columnCount }, (_, cell) => (
                    <TableCell key={cell} className={tableCellClassName}>
                      <Skeleton className="h-4 w-20" />
                    </TableCell>
                  ))}
                </TableRow>
              ))
            ) : items.length === 0 ? (
              <TableRow className="hover:bg-transparent">
                <TableCell
                  colSpan={columnCount}
                  className="px-2.5 py-8 text-center text-muted-foreground"
                >
                  {hasFilters
                    ? "No purchase orders match these filters."
                    : "No purchase orders yet. Create one after a supplier is selected."}
                </TableCell>
              </TableRow>
            ) : (
              items.map((purchaseOrder) => (
                <TableRow key={purchaseOrder.id}>
                  <TableCell
                    className={`${tableCellClassName} whitespace-nowrap font-medium`}
                  >
                    {purchaseOrder.number}
                  </TableCell>
                  <TableCell
                    className={`${tableCellClassName} min-w-32 text-muted-foreground`}
                  >
                    {projectNames.get(purchaseOrder.projectId) ??
                      purchaseOrder.projectId}
                  </TableCell>
                  <TableCell className={tableCellClassName}>
                    {purchaseOrder.supplierId
                      ? (supplierNames.get(purchaseOrder.supplierId) ?? (
                          <span title={purchaseOrder.supplierId}>
                            Supplier{" "}
                            {shortReference(purchaseOrder.supplierId)}
                          </span>
                        ))
                      : "—"}
                  </TableCell>
                  <TableCell
                    className={`${tableCellClassName} whitespace-nowrap font-mono text-xs`}
                  >
                    {purchaseOrder.quotationId ? (
                      <span title={purchaseOrder.quotationId}>
                        #{shortReference(purchaseOrder.quotationId)}
                      </span>
                    ) : (
                      "—"
                    )}
                  </TableCell>
                  <TableCell
                    className={`${tableCellClassName} min-w-44 text-muted-foreground`}
                  >
                    {summarizeItems(purchaseOrder.items)}
                  </TableCell>
                  <TableCell
                    className={`${tableCellClassName} whitespace-nowrap tabular-nums`}
                  >
                    {formatCurrency(purchaseOrder.totalAmount)}
                  </TableCell>
                  <TableCell className={tableCellClassName}>
                    <PurchaseOrderStatusBadge
                      status={purchaseOrder.status}
                    />
                  </TableCell>
                  <TableCell
                    className={`${tableCellClassName} whitespace-nowrap tabular-nums`}
                  >
                    {purchaseOrder.expectedDelivery
                      ? formatDate(purchaseOrder.expectedDelivery)
                      : "—"}
                  </TableCell>
                  <TableCell className={`${tableCellClassName} w-0 py-1.5`}>
                    <div className="flex justify-end">
                      <PurchaseOrderActions
                        purchaseOrder={purchaseOrder}
                      />
                    </div>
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
