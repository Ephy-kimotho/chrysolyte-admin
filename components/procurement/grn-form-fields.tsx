"use client"

import { Plus, Trash2 } from "lucide-react"
import {
  Controller,
  useFieldArray,
  useWatch,
  type Control,
  type FieldErrors,
  type UseFormRegister,
  type UseFormSetValue,
} from "react-hook-form"

import { authInputClassName } from "@/components/auth/styles"
import { Combobox } from "@/components/combobox"
import { ProjectCombobox } from "@/components/projects/project-combobox"
import {
  Field,
  FieldContent,
  FieldDescription,
  FieldError,
  FieldLabel,
  FieldTitle,
} from "@/components/ui/field"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Switch } from "@/components/ui/switch"
import { Textarea } from "@/components/ui/textarea"
import { usePurchaseOrders } from "@/hooks/use-procurement"
import { toItemLines } from "@/lib/api/procurement"
import { formatCurrency } from "@/lib/format"
import {
  formatPurchaseOrderStatus,
  shortReference,
  type GrnFormValues,
} from "@/lib/types/procurement"

const textareaClassName =
  "max-h-48 min-h-20 rounded-xl bg-background/60 px-3.5 py-2.5"

function OptionalLabel({ children }: { children: React.ReactNode }) {
  return (
    <>
      {children}{" "}
      <span className="font-normal text-muted-foreground">(optional)</span>
    </>
  )
}

type GrnFormFieldsProps = {
  control: Control<GrnFormValues>
  register: UseFormRegister<GrnFormValues>
  errors: FieldErrors<GrnFormValues>
  setValue: UseFormSetValue<GrnFormValues>
  /** Keeps field ids unique between forms. */
  idPrefix: string
}

/** The fields of the create goods received note form. */
export function GrnFormFields({
  control,
  register,
  errors,
  setValue,
  idPrefix,
}: GrnFormFieldsProps) {
  const projectId = useWatch({ control, name: "projectId" })
  const purchaseOrders = usePurchaseOrders(
    { projectId: projectId || undefined },
    { enabled: Boolean(projectId) }
  )

  return (
    <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
      <Field
        data-invalid={!!errors.projectId}
        className="sm:col-span-2"
      >
        <FieldLabel htmlFor={`${idPrefix}-project`}>Project</FieldLabel>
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
                setValue("purchaseOrderId", "", { shouldDirty: true })
              }}
              onBlur={field.onBlur}
              aria-invalid={!!errors.projectId}
            />
          )}
        />
        <FieldError>{errors.projectId?.message}</FieldError>
      </Field>

      <Field data-invalid={!!errors.purchaseOrderId} className="sm:col-span-2">
        <FieldLabel htmlFor={`${idPrefix}-purchase-order`}>
          <OptionalLabel>Purchase order</OptionalLabel>
        </FieldLabel>
        <Controller
          control={control}
          name="purchaseOrderId"
          render={({ field }) => (
            <Combobox
              id={`${idPrefix}-purchase-order`}
              ref={field.ref}
              name={field.name}
              value={field.value}
              onChange={(option) => {
                field.onChange(option?.value ?? "")
                const purchaseOrder = purchaseOrders.data?.find(
                  (order) => order.id === option?.value
                )
                if (purchaseOrder) {
                  setValue("items", toItemLines(purchaseOrder.items), {
                    shouldDirty: true,
                  })
                }
              }}
              onBlur={field.onBlur}
              options={(purchaseOrders.data ?? []).map((purchaseOrder) => ({
                value: purchaseOrder.id,
                label: purchaseOrder.number,
                description: `${formatPurchaseOrderStatus(
                  purchaseOrder.status
                )} · ${formatCurrency(purchaseOrder.totalAmount)}`,
              }))}
              placeholder={
                projectId ? "Choose a purchase order" : "Choose a project first"
              }
              searchPlaceholder="Search purchase orders"
              emptyMessage={
                !projectId
                  ? "Choose a project to see its purchase orders."
                  : purchaseOrders.isPending
                    ? "Loading purchase orders…"
                    : purchaseOrders.isError
                      ? "Couldn't load this project's purchase orders."
                      : "No purchase orders for this project."
              }
              disabled={!projectId}
              clearable
              aria-invalid={!!errors.purchaseOrderId}
            />
          )}
        />
        <FieldDescription className="text-xs">
          Linking an order fills the items from it. A GRN against an Issued
          order moves the order to Partial delivery.
        </FieldDescription>
        <FieldError>{errors.purchaseOrderId?.message}</FieldError>
      </Field>

      <GrnItemsFields
        control={control}
        register={register}
        errors={errors}
        idPrefix={idPrefix}
      />

      <Field data-invalid={!!errors.photoUrls} className="sm:col-span-2">
        <FieldLabel htmlFor={`${idPrefix}-photo-urls`}>
          <OptionalLabel>Photo URLs</OptionalLabel>
        </FieldLabel>
        <Textarea
          id={`${idPrefix}-photo-urls`}
          placeholder={"https://…\nhttps://…"}
          aria-invalid={!!errors.photoUrls}
          className={textareaClassName}
          {...register("photoUrls")}
        />
        <FieldDescription className="text-xs">
          One photo URL per line. Delivery photos help resolve quantity
          disputes.
        </FieldDescription>
        <FieldError>{errors.photoUrls?.message}</FieldError>
      </Field>

      <Controller
        control={control}
        name="updateStore"
        render={({ field }) => (
          <Field
            orientation="horizontal"
            data-invalid={!!errors.updateStore}
            className="rounded-xl border bg-background/40 p-3.5 sm:col-span-2"
          >
            <FieldContent>
              <FieldTitle>Add the quantities to project stock</FieldTitle>
              <FieldDescription className="text-xs">
                When on, each item is added to the project&apos;s site store in
                the same transaction as the GRN.
              </FieldDescription>
            </FieldContent>
            <Switch
              name={field.name}
              ref={field.ref}
              checked={field.value}
              onCheckedChange={field.onChange}
              aria-invalid={!!errors.updateStore}
            />
          </Field>
        )}
      />

      <p className="text-xs text-muted-foreground sm:col-span-2">
        The GRN number is generated by the API, e.g. GRN-
        {projectId ? shortReference(projectId) : "PROJECT"}-001.
      </p>
    </div>
  )
}

function GrnItemsFields({
  control,
  register,
  errors,
  idPrefix,
}: {
  control: Control<GrnFormValues>
  register: UseFormRegister<GrnFormValues>
  errors: FieldErrors<GrnFormValues>
  idPrefix: string
}) {
  const { fields, append, remove } = useFieldArray({
    control,
    name: "items",
  })

  return (
    <div className="flex flex-col gap-3 sm:col-span-2">
      <div className="flex items-center justify-between gap-2">
        <FieldLabel>Received items</FieldLabel>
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
        Record exactly what arrived, not what was ordered.
      </FieldDescription>
    </div>
  )
}
