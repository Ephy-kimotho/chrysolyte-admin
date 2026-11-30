"use client"

import {
  type FieldErrors,
  type UseFormRegister,
} from "react-hook-form"

import { authInputClassName } from "@/components/auth/styles"
import {
  Field,
  FieldDescription,
  FieldError,
  FieldLabel,
} from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import type { SupplierFormValues } from "@/lib/types/procurement"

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

type SupplierFormFieldsProps = {
  register: UseFormRegister<SupplierFormValues>
  errors: FieldErrors<SupplierFormValues>
  /** Keeps field ids unique between the add and update forms. */
  idPrefix: string
}

/** The fields shared by the add and update supplier forms. */
export function SupplierFormFields({
  register,
  errors,
  idPrefix,
}: SupplierFormFieldsProps) {
  return (
    <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
      <Field data-invalid={!!errors.name} className="sm:col-span-2">
        <FieldLabel htmlFor={`${idPrefix}-name`}>Supplier name</FieldLabel>
        <Input
          id={`${idPrefix}-name`}
          autoComplete="off"
          placeholder="e.g. Bamburi Cement"
          aria-invalid={!!errors.name}
          className={authInputClassName}
          {...register("name")}
        />
        <FieldError>{errors.name?.message}</FieldError>
      </Field>

      <Field data-invalid={!!errors.contact}>
        <FieldLabel htmlFor={`${idPrefix}-contact`}>
          <OptionalLabel>Contact person</OptionalLabel>
        </FieldLabel>
        <Input
          id={`${idPrefix}-contact`}
          autoComplete="off"
          placeholder="e.g. Jane Wanjiku"
          aria-invalid={!!errors.contact}
          className={authInputClassName}
          {...register("contact")}
        />
        <FieldError>{errors.contact?.message}</FieldError>
      </Field>

      <Field data-invalid={!!errors.phone}>
        <FieldLabel htmlFor={`${idPrefix}-phone`}>
          <OptionalLabel>Phone</OptionalLabel>
        </FieldLabel>
        <Input
          id={`${idPrefix}-phone`}
          type="tel"
          autoComplete="off"
          placeholder="e.g. 0712 000 001"
          aria-invalid={!!errors.phone}
          className={authInputClassName}
          {...register("phone")}
        />
        <FieldError>{errors.phone?.message}</FieldError>
      </Field>

      <Field data-invalid={!!errors.email} className="sm:col-span-2">
        <FieldLabel htmlFor={`${idPrefix}-email`}>
          <OptionalLabel>Email</OptionalLabel>
        </FieldLabel>
        <Input
          id={`${idPrefix}-email`}
          type="email"
          autoComplete="off"
          placeholder="e.g. orders@supplier.co.ke"
          aria-invalid={!!errors.email}
          className={authInputClassName}
          {...register("email")}
        />
        <FieldError>{errors.email?.message}</FieldError>
      </Field>

      <Field data-invalid={!!errors.address} className="sm:col-span-2">
        <FieldLabel htmlFor={`${idPrefix}-address`}>
          <OptionalLabel>Address</OptionalLabel>
        </FieldLabel>
        <Textarea
          id={`${idPrefix}-address`}
          placeholder="e.g. Industrial Area, Nairobi"
          aria-invalid={!!errors.address}
          className={textareaClassName}
          {...register("address")}
        />
        <FieldError>{errors.address?.message}</FieldError>
      </Field>

      <Field data-invalid={!!errors.categories} className="sm:col-span-2">
        <FieldLabel htmlFor={`${idPrefix}-categories`}>
          <OptionalLabel>Categories</OptionalLabel>
        </FieldLabel>
        <Input
          id={`${idPrefix}-categories`}
          autoComplete="off"
          placeholder="e.g. Cement, Steel, Aggregates"
          aria-invalid={!!errors.categories}
          className={authInputClassName}
          {...register("categories")}
        />
        <FieldDescription className="text-xs">
          Separate categories with commas. They help match suppliers to
          requests.
        </FieldDescription>
        <FieldError>{errors.categories?.message}</FieldError>
      </Field>
    </div>
  )
}
