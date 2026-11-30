"use client"

import { useState } from "react"
import { Search } from "lucide-react"

import { LoadError } from "@/components/load-error"
import { AddSupplierDialog } from "@/components/procurement/add-supplier-dialog"
import { SupplierActions } from "@/components/procurement/supplier-actions"
import {
  TableCard,
  tableCellClassName,
  tableHeadClassName,
} from "@/components/table-card"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import { Skeleton } from "@/components/ui/skeleton"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { useSuppliers } from "@/hooks/use-procurement"
import { useDebouncedValue } from "@/hooks/use-debounced-value"
import { formatPhoneNumber } from "@/lib/format"

const columnCount = 7
const skeletonRows = [0, 1, 2]

/** The supplier directory: contact details and the categories they supply. */
export function SuppliersTab() {
  const [search, setSearch] = useState("")
  const searchTerm = useDebouncedValue(search.trim())
  const suppliers = useSuppliers({ search: searchTerm || undefined })
  const items = suppliers.data ?? []

  return (
    <TableCard
      titleId="suppliers-heading"
      title="Suppliers"
      titleClassName="text-xl"
      action={<AddSupplierDialog />}
    >
      <div className="relative w-full sm:max-w-sm">
        <Search
          aria-hidden="true"
          className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-muted-foreground"
        />
        <Input
          type="search"
          value={search}
          onChange={(event) => setSearch(event.target.value)}
          placeholder="Search by name, contact or email"
          aria-label="Search suppliers"
          className="h-10 rounded-xl bg-background/60 pr-3.5 pl-10 md:text-sm"
        />
      </div>

      {suppliers.isError ? (
        <LoadError
          error={suppliers.error}
          fallback="We couldn't load the suppliers."
          onRetry={() => suppliers.refetch()}
          isRetrying={suppliers.isFetching}
        />
      ) : (
        <Table
          aria-busy={suppliers.isPending || suppliers.isPlaceholderData}
          className="min-w-[56rem]"
        >
          <TableHeader>
            <TableRow className="hover:bg-transparent">
              <TableHead className={tableHeadClassName}>Supplier</TableHead>
              <TableHead className={tableHeadClassName}>Contact</TableHead>
              <TableHead className={tableHeadClassName}>Phone</TableHead>
              <TableHead className={tableHeadClassName}>Email</TableHead>
              <TableHead className={tableHeadClassName}>Address</TableHead>
              <TableHead className={tableHeadClassName}>Categories</TableHead>
              <TableHead className={tableHeadClassName}>
                <span className="sr-only">Actions</span>
              </TableHead>
            </TableRow>
          </TableHeader>
          <TableBody className="[&_tr:last-child]:border-b">
            {suppliers.isPending ? (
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
                  {searchTerm
                    ? `No suppliers match “${searchTerm}”.`
                    : "No suppliers yet. Add one to start collecting quotes."}
                </TableCell>
              </TableRow>
            ) : (
              items.map((supplier) => (
                <TableRow key={supplier.id}>
                  <TableCell
                    className={`${tableCellClassName} min-w-40 font-medium`}
                  >
                    {supplier.name}
                  </TableCell>
                  <TableCell className={tableCellClassName}>
                    {supplier.contact || "—"}
                  </TableCell>
                  <TableCell
                    className={`${tableCellClassName} whitespace-nowrap tabular-nums`}
                  >
                    {supplier.phone ? formatPhoneNumber(supplier.phone) : "—"}
                  </TableCell>
                  <TableCell
                    className={`${tableCellClassName} max-w-56 text-muted-foreground`}
                  >
                    {supplier.email ? (
                      <span className="break-all">{supplier.email}</span>
                    ) : (
                      "—"
                    )}
                  </TableCell>
                  <TableCell
                    className={`${tableCellClassName} max-w-56 text-muted-foreground`}
                  >
                    {supplier.address || "—"}
                  </TableCell>
                  <TableCell className={tableCellClassName}>
                    {supplier.categories.length === 0 ? (
                      "—"
                    ) : (
                      <div className="flex max-w-56 flex-wrap gap-1">
                        {supplier.categories.map((category) => (
                          <Badge key={category} variant="secondary">
                            {category}
                          </Badge>
                        ))}
                      </div>
                    )}
                  </TableCell>
                  <TableCell className={`${tableCellClassName} w-0 py-1.5`}>
                    <div className="flex justify-end">
                      <SupplierActions supplier={supplier} />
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
