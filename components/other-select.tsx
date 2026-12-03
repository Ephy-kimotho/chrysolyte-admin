"use client"

import { useState } from "react"

import { Input } from "@/components/ui/input"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { cn } from "@/lib/utils"

/** Radix select values can't be empty, so “Other” gets its own sentinel. */
const OTHER_VALUE = "__other__"

type OtherSelectProps = {
  id?: string
  name?: string
  /** A predefined option, a custom value, or "" when nothing is chosen. */
  value: string
  onChange: (value: string) => void
  onBlur?: () => void
  options: readonly string[]
  placeholder?: string
  /** Placeholder for the free-text input shown after choosing “Other”. */
  customPlaceholder?: string
  disabled?: boolean
  "aria-invalid"?: boolean
  className?: string
  ref?: React.Ref<HTMLButtonElement>
}

/**
 * A select with an “Other…” item. Choosing it reveals a text input so a value
 * outside the predefined list can be typed. A value that isn't in `options`
 * opens in that input, so editing a saved custom value works the same way.
 */
export function OtherSelect({
  id,
  name,
  value,
  onChange,
  onBlur,
  options,
  placeholder = "Choose an option",
  customPlaceholder = "Type a value",
  disabled,
  "aria-invalid": ariaInvalid,
  className,
  ref,
}: OtherSelectProps) {
  // React Hook Form leaves an untouched field undefined, so normalise it.
  const currentValue = value ?? ""
  const isPredefined = options.includes(currentValue)
  const [otherChosen, setOtherChosen] = useState(false)
  const showCustom = isPredefined
    ? false
    : otherChosen || currentValue !== ""

  function handleValueChange(nextValue: string) {
    if (nextValue === OTHER_VALUE) {
      setOtherChosen(true)
      // Start from a blank input when switching away from a listed option.
      if (isPredefined || !currentValue) onChange("")
      return
    }

    setOtherChosen(false)
    onChange(nextValue)
  }

  return (
    <div className="flex flex-col gap-2">
      <Select
        name={name}
        value={showCustom ? OTHER_VALUE : currentValue}
        onValueChange={handleValueChange}
        disabled={disabled}
      >
        <SelectTrigger
          id={id}
          ref={ref}
          onBlur={onBlur}
          aria-invalid={ariaInvalid}
          className={cn(
            "h-11! w-full rounded-xl bg-background/60 px-3.5",
            className
          )}
        >
          <SelectValue placeholder={placeholder} />
        </SelectTrigger>
        <SelectContent position="popper">
          {options.map((option) => (
            <SelectItem key={option} value={option}>
              {option}
            </SelectItem>
          ))}
          <SelectItem value={OTHER_VALUE}>Other…</SelectItem>
        </SelectContent>
      </Select>

      {showCustom && (
        <Input
          id={id ? `${id}-other` : undefined}
          value={currentValue}
          onChange={(event) => onChange(event.target.value)}
          onBlur={onBlur}
          placeholder={customPlaceholder}
          aria-invalid={ariaInvalid}
          autoFocus={otherChosen}
          className="h-11 rounded-xl bg-background/60 px-3.5"
        />
      )}
    </div>
  )
}
