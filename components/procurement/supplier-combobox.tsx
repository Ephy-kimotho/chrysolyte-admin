"use client"

import { Combobox, type ComboboxOption } from "@/components/combobox"
import { useSuppliers } from "@/hooks/use-procurement"

type SupplierComboboxProps = Omit<
  React.ComponentProps<typeof Combobox>,
  "options" | "emptyMessage"
>

/** Picks a supplier from the directory. */
export function SupplierCombobox(props: SupplierComboboxProps) {
  const suppliers = useSuppliers()
  const options: ComboboxOption[] = (suppliers.data ?? []).map((supplier) => ({
    value: supplier.id,
    label: supplier.name,
    description: supplier.contact || supplier.email || undefined,
  }))

  let emptyMessage = "No suppliers match that search."
  if (suppliers.isPending) emptyMessage = "Loading suppliers…"
  else if (suppliers.isError) emptyMessage = "Couldn't load suppliers."
  else if (options.length === 0) {
    emptyMessage = "No suppliers yet. Add one on the Suppliers tab."
  }

  return (
    <Combobox
      placeholder="Choose a supplier"
      searchPlaceholder="Search suppliers"
      {...props}
      options={options}
      emptyMessage={emptyMessage}
    />
  )
}
