"use client"

import { useState } from "react"
import { ChevronsUpDown } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Checkbox } from "@/components/ui/checkbox"
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "@/components/ui/command"
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover"
import { useStaff } from "@/hooks/use-staff"
import { cn } from "@/lib/utils"

type StaffMultiSelectProps = {
  id?: string
  name?: string
  /** Chosen staff IDs. */
  value: string[]
  onChange: (value: string[]) => void
  onBlur?: () => void
  disabled?: boolean
  "aria-invalid"?: boolean
  className?: string
  ref?: React.Ref<HTMLButtonElement>
}

/** Picks several active staff members, e.g. a toolbox talk's attendees. */
export function StaffMultiSelect({
  id,
  name,
  value,
  onChange,
  onBlur,
  disabled,
  "aria-invalid": ariaInvalid,
  className,
  ref,
}: StaffMultiSelectProps) {
  const [open, setOpen] = useState(false)
  const staff = useStaff({ activeOnly: true })
  const members = staff.data ?? []
  const selected = new Set(value)

  const chosenNames = members
    .filter((member) => selected.has(member.id))
    .map((member) => member.fullName)

  let label = "Choose attendees"
  if (chosenNames.length === 1) label = chosenNames[0]
  else if (chosenNames.length > 1) label = `${chosenNames.length} attendees chosen`

  function handleOpenChange(nextOpen: boolean) {
    setOpen(nextOpen)
    // Mark the field touched when the list closes, like a native blur.
    if (!nextOpen) onBlur?.()
  }

  function toggle(staffId: string) {
    if (selected.has(staffId)) {
      onChange(value.filter((id) => id !== staffId))
    } else {
      onChange([...value, staffId])
    }
  }

  let emptyMessage = "No staff match that name."
  if (staff.isPending) emptyMessage = "Loading staff…"
  else if (staff.isError) emptyMessage = "Couldn't load staff. Try again."
  else if (members.length === 0) emptyMessage = "No active staff yet."

  return (
    <Popover open={open} onOpenChange={handleOpenChange} modal>
      <PopoverTrigger asChild>
        <Button
          ref={ref}
          id={id}
          name={name}
          type="button"
          variant="outline"
          role="combobox"
          aria-expanded={open}
          disabled={disabled}
          aria-invalid={ariaInvalid}
          className={cn(
            "h-11 w-full justify-between rounded-xl bg-background/60 px-3.5 font-normal hover:bg-background/60 aria-expanded:bg-background/60",
            chosenNames.length === 0 && "text-muted-foreground",
            className
          )}
        >
          <span className="truncate">{label}</span>
          <ChevronsUpDown
            aria-hidden="true"
            className="text-muted-foreground"
          />
        </Button>
      </PopoverTrigger>
      <PopoverContent
        align="start"
        className="w-(--radix-popover-trigger-width) min-w-64 rounded-xl p-0"
      >
        <Command>
          <CommandInput placeholder="Search staff by name" />
          <CommandList>
            <CommandEmpty className="px-3 py-6 text-muted-foreground">
              {emptyMessage}
            </CommandEmpty>
            <CommandGroup>
              {members.map((member) => (
                <CommandItem
                  key={member.id}
                  value={member.id}
                  keywords={[member.fullName, member.role]}
                  onSelect={() => toggle(member.id)}
                  className="gap-2.5"
                >
                  <Checkbox
                    checked={selected.has(member.id)}
                    tabIndex={-1}
                    aria-hidden="true"
                    className="pointer-events-none"
                  />
                  <span className="truncate">{member.fullName}</span>
                  <span className="ml-auto truncate text-xs text-muted-foreground">
                    {member.role}
                  </span>
                </CommandItem>
              ))}
            </CommandGroup>
          </CommandList>
        </Command>
      </PopoverContent>
    </Popover>
  )
}
