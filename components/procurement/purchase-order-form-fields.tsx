"use client"

import { useMemo } from "react"
import { Plus, Trash2 } from "lucide-react"
import {
  Controller,
  useFieldArray,
  useWatch,
  type Control,
  type FieldErrors,
  type UseFormGetValues,
  type UseFormRegister,
  type UseFormSetValue,
} from "react-hook-form"

import { authInputClassName } from "@/components/auth/styles"
import { Combobox } from "@/components/combobox"
import { DatePicker } from "@/components/date-picker"
import { ProjectCombobox } from "@/components/projects/project-combobox"
import { SupplierCombobox } from "@/components/procurement/supplier-combobox"
import {
  Field,
  FieldDescription,
  FieldError,
  FieldLabel,
} from "@/components/ui/field"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import {
  useProcurementRequests,
  useQuotations,
  useSuppliers,
} from "@/hooks/use-procurement"
import { formatCurrency } from "@/lib/format"
import {
  purchaseOrderStatuses,
  shortReference,
  type PurchaseOrderFormValues,
} from "@/lib/types/procurement"

const selectTriggerClassName = "h-11! w-full rounded-xl bg-background/60 px-3.5"

function OptionalLabel({ children }: { children: React.ReactNode }) {
  return (
    <>
      {children}{" "}
      <span className="font-normal text-muted-foreground">(optional)</span>
    </>
  )
}

type PurchaseOrderFormFieldsProps = {
  control: Control<PurchaseOrderFormValues>
  register: UseFormRegister<PurchaseOrderFormValues>
  errors: FieldErrors<PurchaseOrderFormValues>
  setValue: UseFormSetValue<PurchaseOrderFormValues>
  getValues: UseFormGetValues<PurchaseOrderFormValues>
  /** Keeps field ids unique between the add and update forms. */
  idPrefix: string
  mode: "create" | "edit"
}

/** The fields shared by the create and update purchase order forms. */
export function PurchaseOrderFormFields({
  control,
  register,
  errors,
  setValue,
  getValues,
  idPrefix,
  mode,
}: PurchaseOrderFormFieldsProps) {
  const projectId = useWatch({ control, name: "projectId" })
  const requestId = useWatch({ control, name: "requestId" })
  const quotationId = useWatch({ control, name: "quotationId" })

  const requests = useProcurementRequests(
    { projectId: projectId || undefined },
    { enabled: mode === "create" && Boolean(projectId) }
  )
  const quotations = useQuotations(requestId, {
    enabled: mode === "create" && Boolean(requestId),
  })
  const suppliers = useSuppliers()

  const supplierNames = useMemo(
    () =>
      new Map(
        (suppliers.data ?? []).map((supplier) => [supplier.id, supplier.name])
      ),
    [suppliers.data]
  )

  function fillItemsIfEmpty(item: string, qty: number, unit: string | null) {
    const current = getValues("items")
    if (current.length === 1 && !current[0].item.trim()) {
      setValue("items", [{ item, qty, unit: unit ?? "" }], {
        shouldDirty: true,
      })
    }
  }

  return (
    <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
      <Field data-invalid={!!errors.projectId} className="sm:col-span-2">
        <FieldLabel htmlFor={`${idPrefix}-project`}>
          {mode === "create" ? "Project" : "Project (fixed)"}
        </FieldLabel>
        <Controller
          control={control}
          name="projectId"
          render={({ field }) => (
            <ProjectCombobox
              id={`${idPrefix}-project`}
              ref={field.ref}
              name={field.name}
              value={field.value}
              onChange={(option) => {
                field.onChange(option?.value ?? "")
                // A request and quotation belong to one project.
                setValue("requestId", "", { shouldDirty: true })
                setValue("quotationId", "", { shouldDirty: true })
              }}
              onBlur={field.onBlur}
              disabled={mode === "edit"}
              aria-invalid={!!errors.projectId}
            />
          )}
        />
        {mode === "edit" ? (
          <FieldDescription className="text-xs">
            A purchase order stays on the project it was issued for.
          </FieldDescription>
        ) : null}
        <FieldError>{errors.projectId?.message}</FieldError>
      </Field>

      {mode === "create" && (
        <Field data-invalid={!!errors.poNumber}>
          <FieldLabel htmlFor={`${idPrefix}-po-number`}>
            <OptionalLabel>PO number</OptionalLabel>
          </FieldLabel>
          <Input
            id={`${idPrefix}-po-number`}
            autoComplete="off"
            placeholder="e.g. PO-CEL-C-260806-001-001"
            aria-invalid={!!errors.poNumber}
            className={authInputClassName}
            {...register("poNumber")}
          />
          <FieldDescription className="text-xs">
            Leave it blank to let the API generate the next number.
          </FieldDescription>
          <FieldError>{errors.poNumber?.message}</FieldError>
        </Field>
      )}

      <Field data-invalid={!!errors.expectedDelivery}>
        <FieldLabel htmlFor={`${idPrefix}-expected-delivery`}>
          Expected delivery
        </FieldLabel>
        <Controller
          control={control}
          name="expectedDelivery"
          render={({ field }) => (
            <DatePicker
              id={`${idPrefix}-expected-delivery`}
              ref={field.ref}
              name={field.name}
              value={field.value}
              onChange={field.onChange}
              onBlur={field.onBlur}
              placeholder="Choose the expected delivery date"
              aria-invalid={!!errors.expectedDelivery}
            />
          )}
        />
        <FieldError>{errors.expectedDelivery?.message}</FieldError>
      </Field>

      <Field data-invalid={!!errors.supplierId}>
        <FieldLabel htmlFor={`${idPrefix}-supplier`}>
          <OptionalLabel>Supplier</OptionalLabel>
        </FieldLabel>
        <Controller
          control={control}
          name="supplierId"
          render={({ field }) => (
            <SupplierCombobox
              id={`${idPrefix}-supplier`}
              ref={field.ref}
              name={field.name}
              value={field.value}
              onChange={(option) => field.onChange(option?.value ?? "")}
              onBlur={field.onBlur}
              clearable
              aria-invalid={!!errors.supplierId}
            />
          )}
        />
        <FieldError>{errors.supplierId?.message}</FieldError>
      </Field>

      {mode === "edit" && quotationId && (
        <Field className="sm:col-span-2">
          <FieldLabel>Linked quotation</FieldLabel>
          <p
            className="rounded-xl bg-muted/40 px-3.5 py-2.5 font-mono text-xs text-muted-foreground"
            title={quotationId}
          >
            #{shortReference(quotationId)}
          </p>
          <FieldDescription className="text-xs">
            The quotation link can&apos;t be changed after the order is issued.
          </FieldDescription>
        </Field>
      )}

      {mode === "create" && (
        <>
          <Field data-invalid={!!errors.requestId}>
            <FieldLabel htmlFor={`${idPrefix}-request`}>
              <OptionalLabel>Procurement request</OptionalLabel>
            </FieldLabel>
            <Controller
              control={control}
              name="requestId"
              render={({ field }) => (
                <Combobox
                  id={`${idPrefix}-request`}
                  ref={field.ref}
                  name={field.name}
                  value={field.value}
                  onChange={(option) => {
                    field.onChange(option?.value ?? "")
                    setValue("quotationId", "", { shouldDirty: true })
                    const request = requests.data?.find(
                      (item) => item.id === option?.value
                    )
                    if (request) {
                      fillItemsIfEmpty(request.item, request.qty, request.unit)
                    }
                  }}
                  onBlur={field.onBlur}
                  options={(requests.data ?? []).map((request) => ({
                    value: request.id,
                    label: request.item,
                    description: `#${shortReference(request.id)} · ${request.qty}${
                      request.unit ? ` ${request.unit}` : ""
                    } · ${request.status}`,
                  }))}
                  placeholder={
                    projectId ? "Choose a request" : "Choose a project first"
                  }
                  searchPlaceholder="Search requests by item"
                  emptyMessage={
                    !projectId
                      ? "Choose a project to see its requests."
                      : requests.isPending
                        ? "Loading requests…"
                        : requests.isError
                          ? "Couldn't load this project's requests."
                          : "No requests for this project."
                  }
                  disabled={!projectId}
                  clearable
                  aria-invalid={!!errors.requestId}
                />
              )}
            />
            <FieldDescription className="text-xs">
              Only used to find the request&apos;s quotations.
            </FieldDescription>
            <FieldError>{errors.requestId?.message}</FieldError>
          </Field>

          <Field data-invalid={!!errors.quotationId}>
            <FieldLabel htmlFor={`${idPrefix}-quotation`}>
              <OptionalLabel>Quotation</OptionalLabel>
            </FieldLabel>
            <Controller
              control={control}
              name="quotationId"
              render={({ field }) => (
                <Combobox
                  id={`${idPrefix}-quotation`}
                  ref={field.ref}
                  name={field.name}
                  value={field.value}
                  onChange={(option) => {
                    field.onChange(option?.value ?? "")
                    const quotation = quotations.data?.find(
                      (item) => item.id === option?.value
                    )
                    if (!quotation) return
                    setValue("supplierId", quotation.supplierId ?? "", {
                      shouldDirty: true,
                    })
                    setValue("totalAmount", quotation.amount, {
                      shouldDirty: true,
                    })
                    const request = requests.data?.find(
                      (item) => item.id === quotation.requestId
                    )
                    if (request) {
                      fillItemsIfEmpty(request.item, request.qty, request.unit)
                    }
                  }}
                  onBlur={field.onBlur}
                  options={(quotations.data ?? []).map((quotation) => ({
                    value: quotation.id,
                    label: `${
                      quotation.supplierId
                        ? (supplierNames.get(quotation.supplierId) ??
                          "Supplier")
                        : (quotation.supplierName ?? "No supplier")
                    } · ${formatCurrency(quotation.amount)}`,
                    description: [
                      quotation.leadTimeDays === null
                        ? null
                        : `${quotation.leadTimeDays} days lead`,
                      quotation.selected ? "Selected quote" : null,
                    ]
                      .filter(Boolean)
                      .join(" · "),
                  }))}
                  placeholder={
                    requestId ? "Choose a quotation" : "Choose a request first"
                  }
                  searchPlaceholder="Search quotations by supplier"
                  emptyMessage={
                    !requestId
                      ? "Choose a request to see its quotations."
                      : quotations.isPending
                        ? "Loading quotations…"
                        : quotations.isError
                          ? "Couldn't load this request's quotations."
                          : "No quotations for this request."
                  }
                  disabled={!requestId}
                  clearable
                  aria-invalid={!!errors.quotationId}
                />
              )}
            />
            <FieldDescription className="text-xs">
              Choosing one fills the supplier and total amount.
            </FieldDescription>
            <FieldError>{errors.quotationId?.message}</FieldError>
          </Field>
        </>
      )}

      <OrderItemsFields
        control={control}
        register={register}
        errors={errors}
        idPrefix={idPrefix}
      />

      <Field data-invalid={!!errors.totalAmount}>
        <FieldLabel htmlFor={`${idPrefix}-total`}>
          Total amount (KES)
        </FieldLabel>
        <Input
          id={`${idPrefix}-total`}
          type="number"
          inputMode="decimal"
          min={0}
          step="any"
          placeholder="e.g. 480000"
          aria-invalid={!!errors.totalAmount}
          className={authInputClassName}
          {...register("totalAmount", { valueAsNumber: true })}
        />
        <FieldDescription className="text-xs">
          The full order value, including delivery and taxes if quoted.
        </FieldDescription>
        <FieldError>{errors.totalAmount?.message}</FieldError>
      </Field>

      {mode === "edit" && (
        <Field data-invalid={!!errors.status}>
          <FieldLabel htmlFor={`${idPrefix}-status`}>Status</FieldLabel>
          <Controller
            control={control}
            name="status"
            render={({ field }) => (
              <Select
                name={field.name}
                value={field.value ?? ""}
                onValueChange={field.onChange}
              >
                <SelectTrigger
                  id={`${idPrefix}-status`}
                  ref={field.ref}
                  onBlur={field.onBlur}
                  aria-invalid={!!errors.status}
                  className={selectTriggerClassName}
                >
                  <SelectValue placeholder="Choose the status" />
                </SelectTrigger>
                <SelectContent position="popper">
                  {purchaseOrderStatuses.map((status) => (
                    <SelectItem key={status} value={status}>
                      {status === "PartialDelivery"
                        ? "Partial delivery"
                        : status === "FullyDelivered"
                          ? "Fully delivered"
                          : status}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            )}
          />
          <FieldDescription className="text-xs">
            The API only accepts the next valid status for the order.
          </FieldDescription>
          <FieldError>{errors.status?.message}</FieldError>
        </Field>
      )}
    </div>
  )
}

function OrderItemsFields({
  control,
  register,
  errors,
  idPrefix,
}: {
  control: Control<PurchaseOrderFormValues>
  register: UseFormRegister<PurchaseOrderFormValues>
  errors: FieldErrors<PurchaseOrderFormValues>
  idPrefix: string
}) {
  const { fields, append, remove } = useFieldArray({
    control,
    name: "items",
  })

  return (
    <div className="flex flex-col gap-3 sm:col-span-2">
      <div className="flex items-center justify-between gap-2">
        <FieldLabel>Order items</FieldLabel>
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={() => append({ item: "", qty: 1, unit: "" })}
          className="h-8 rounded-full px-3 text-xs"
        >
          <Plus aria-hidden="true" />
          Add item
        </Button>
      </div>

      {fields.map((field, index) => (
        <div
          key={field.id}
          className="grid grid-cols-1 gap-3 rounded-xl border bg-background/40 p-3 sm:grid-cols-[minmax(0,1fr)_7rem_7rem_auto]"
        >
          <Field data-invalid={!!errors.items?.[index]?.item}>
            <FieldLabel
              htmlFor={`${idPrefix}-item-${index}`}
              className="text-xs"
            >
              Item
            </FieldLabel>
            <Input
              id={`${idPrefix}-item-${index}`}
              autoComplete="off"
              placeholder="e.g. Cement"
              aria-invalid={!!errors.items?.[index]?.item}
              className={authInputClassName}
              {...register(`items.${index}.item`)}
            />
            <FieldError>{errors.items?.[index]?.item?.message}</FieldError>
          </Field>

          <Field data-invalid={!!errors.items?.[index]?.qty}>
            <FieldLabel
              htmlFor={`${idPrefix}-qty-${index}`}
              className="text-xs"
            >
              Quantity
            </FieldLabel>
            <Input
              id={`${idPrefix}-qty-${index}`}
              type="number"
              inputMode="decimal"
              min={0}
              step="any"
              aria-invalid={!!errors.items?.[index]?.qty}
              className={authInputClassName}
              {...register(`items.${index}.qty`, { valueAsNumber: true })}
            />
            <FieldError>{errors.items?.[index]?.qty?.message}</FieldError>
          </Field>

          <Field data-invalid={!!errors.items?.[index]?.unit}>
            <FieldLabel
              htmlFor={`${idPrefix}-unit-${index}`}
              className="text-xs"
            >
              Unit
            </FieldLabel>
            <Input
              id={`${idPrefix}-unit-${index}`}
              autoComplete="off"
              placeholder="e.g. bags"
              aria-invalid={!!errors.items?.[index]?.unit}
              className={authInputClassName}
              {...register(`items.${index}.unit`)}
            />
            <FieldError>{errors.items?.[index]?.unit?.message}</FieldError>
          </Field>

          <div className="flex items-end">
            <Button
              type="button"
              variant="ghost"
              size="icon"
              aria-label={`Remove item ${index + 1}`}
              disabled={fields.length === 1}
              onClick={() => remove(index)}
              className="rounded-full text-muted-foreground"
            >
              <Trash2 aria-hidden="true" />
            </Button>
          </div>
        </div>
      ))}

      {errors.items?.message && (
        <p role="alert" className="text-sm text-destructive">
          {errors.items.message}
        </p>
      )}
      <FieldDescription className="text-xs">
        Each line is stored as an item with its quantity and unit.
      </FieldDescription>
    </div>
  )
}
