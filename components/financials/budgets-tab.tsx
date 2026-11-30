"use client"

import { useEffect, useState } from "react"
import { Loader2Icon, PencilIcon, PlusIcon, Trash2Icon } from "lucide-react"

import { LoadError } from "@/components/load-error"
import { ProjectCombobox } from "@/components/projects/project-combobox"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Field, FieldError, FieldLabel } from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { Skeleton } from "@/components/ui/skeleton"
import { Textarea } from "@/components/ui/textarea"
import {
  useBudget,
  useDeleteBudget,
  useSaveBudget,
} from "@/hooks/use-finance"
import { useProjects } from "@/hooks/use-projects"
import { formatCurrency, formatDate } from "@/lib/format"
import type { Budget } from "@/lib/types/finance"

export function BudgetsTab() {
  const [projectId, setProjectId] = useState("")
  const projects = useProjects()
  const budget = useBudget(projectId || undefined)
  const [dialog, setDialog] = useState(false)

  const selectedProject = projects.data?.find((p) => p.id === projectId)
  const missing =
    budget.isError &&
    typeof budget.error === "object" &&
    budget.error !== null &&
    "response" in budget.error &&
    (budget.error as { response?: { status?: number } }).response?.status === 404

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="w-full sm:w-72">
          <label htmlFor="budget-project" className="sr-only">
            Project
          </label>
          <ProjectCombobox
            id="budget-project"
            value={projectId}
            onChange={(option) => setProjectId(option?.value ?? "")}
            placeholder="Choose a project"
          />
        </div>
        {projectId && !missing ? (
          <Button
            className="h-10 rounded-xl px-4"
            onClick={() => setDialog(true)}
          >
            <PencilIcon />
            {budget.data ? "Edit budget" : "Set budget"}
          </Button>
        ) : null}
      </div>

      {!projectId ? (
        <p className="rounded-2xl border border-dashed px-5 py-10 text-center text-sm text-muted-foreground">
          Choose a project to see or set its budget.
        </p>
      ) : budget.isPending ? (
        <Skeleton className="h-44 rounded-2xl" />
      ) : budget.isError && !missing ? (
        <LoadError
          error={budget.error}
          fallback="We couldn't load the budget."
          onRetry={() => budget.refetch()}
          isRetrying={budget.isFetching}
        />
      ) : missing || !budget.data ? (
        <Card className="items-start gap-4 rounded-2xl p-6">
          <h3 className="font-heading text-lg font-semibold">No budget yet</h3>
          <p className="text-sm text-muted-foreground">
            Set a total budget and contingency for{" "}
            {selectedProject?.name ?? "this project"}.
          </p>
          <Button
            className="h-10 rounded-xl px-4"
            onClick={() => setDialog(true)}
          >
            <PlusIcon />
            Set budget
          </Button>
        </Card>
      ) : (
        <BudgetCard
          budget={budget.data}
          onEdit={() => setDialog(true)}
        />
      )}

      {projectId ? (
        <BudgetDialog
          open={dialog}
          onOpenChange={setDialog}
          projectId={projectId}
          projectName={selectedProject?.name}
          budget={budget.data}
        />
      ) : null}
    </div>
  )
}

function BudgetCard({ budget, onEdit }: { budget: Budget; onEdit: () => void }) {
  const remove = useDeleteBudget()
  const total = budget.totalBudget + budget.contingency

  return (
    <Card className="gap-5 rounded-2xl p-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h3 className="font-heading text-lg font-semibold">Project budget</h3>
          <p className="text-xs text-muted-foreground">
            Updated {formatDate(budget.updatedAt)}
          </p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" className="h-9 rounded-full px-4" onClick={onEdit}>
            <PencilIcon />
            Edit
          </Button>
          <Button
            variant="ghost"
            className="h-9 rounded-full px-4 text-destructive"
            disabled={remove.isPending}
            onClick={() => {
              if (window.confirm("Remove this project's budget?")) {
                remove.mutate(budget.projectId)
              }
            }}
          >
            {remove.isPending ? (
              <Loader2Icon className="animate-spin" />
            ) : (
              <Trash2Icon />
            )}
            Remove
          </Button>
        </div>
      </div>
      <dl className="grid gap-4 sm:grid-cols-3">
        <div>
          <dt className="text-xs font-semibold tracking-wide text-muted-foreground uppercase">
            Total budget
          </dt>
          <dd className="mt-1 font-heading text-2xl font-bold tabular-nums">
            {formatCurrency(budget.totalBudget)}
          </dd>
        </div>
        <div>
          <dt className="text-xs font-semibold tracking-wide text-muted-foreground uppercase">
            Contingency
          </dt>
          <dd className="mt-1 font-heading text-2xl font-bold tabular-nums">
            {formatCurrency(budget.contingency)}
          </dd>
        </div>
        <div>
          <dt className="text-xs font-semibold tracking-wide text-muted-foreground uppercase">
            Total available
          </dt>
          <dd className="mt-1 font-heading text-2xl font-bold tabular-nums">
            {formatCurrency(total)}
          </dd>
        </div>
      </dl>
      {budget.notes ? (
        <p className="border-t pt-4 text-sm text-muted-foreground">
          {budget.notes}
        </p>
      ) : null}
    </Card>
  )
}

function BudgetDialog({
  open,
  onOpenChange,
  projectId,
  projectName,
  budget,
}: {
  open: boolean
  onOpenChange: (open: boolean) => void
  projectId: string
  projectName?: string
  budget?: Budget
}) {
  const save = useSaveBudget()
  const [total, setTotal] = useState("")
  const [contingency, setContingency] = useState("")
  const [notes, setNotes] = useState("")

  useEffect(() => {
    if (!open) return
    setTotal(budget ? String(budget.totalBudget) : "")
    setContingency(budget ? String(budget.contingency) : "0")
    setNotes(budget?.notes ?? "")
  }, [open, budget])

  function submit(event: React.FormEvent) {
    event.preventDefault()
    const totalBudget = Number(total)
    const contingencyValue = Number(contingency || 0)
    if (!Number.isFinite(totalBudget) || totalBudget <= 0) return
    save.mutate(
      {
        project_id: projectId,
        total_budget: totalBudget,
        contingency: contingencyValue,
        notes: notes.trim() || undefined,
      },
      { onSuccess: () => onOpenChange(false) }
    )
  }

  const invalid = !total || Number(total) <= 0

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="gap-0 overflow-x-hidden p-0">
        <DialogHeader className="gap-1 border-b px-6 py-5">
          <DialogTitle>{budget ? "Edit budget" : "Set budget"}</DialogTitle>
          <DialogDescription>
            {projectName ?? "Project"} · total budget, contingency and notes.
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={submit} noValidate>
          <div className="grid gap-4 px-6 py-5">
            <div className="grid gap-4 sm:grid-cols-2">
              <Field>
                <FieldLabel htmlFor="budget-total">Total budget (KES)</FieldLabel>
                <Input
                  id="budget-total"
                  type="number"
                  min="0"
                  step="0.01"
                  value={total}
                  onChange={(e) => setTotal(e.target.value)}
                />
                <FieldError>{invalid ? "Enter a positive budget." : null}</FieldError>
              </Field>
              <Field>
                <FieldLabel htmlFor="budget-contingency">
                  Contingency (KES)
                </FieldLabel>
                <Input
                  id="budget-contingency"
                  type="number"
                  min="0"
                  step="0.01"
                  value={contingency}
                  onChange={(e) => setContingency(e.target.value)}
                />
              </Field>
            </div>
            <Field>
              <FieldLabel htmlFor="budget-notes">Notes</FieldLabel>
              <Textarea
                id="budget-notes"
                rows={3}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="What the budget covers, assumptions or exclusions."
              />
            </Field>
          </div>
          <DialogFooter className="border-t px-6 py-4">
            <Button
              type="button"
              variant="outline"
              className="h-10 rounded-xl px-5"
              onClick={() => onOpenChange(false)}
              disabled={save.isPending}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              className="h-10 rounded-xl px-5"
              disabled={save.isPending || invalid}
            >
              {save.isPending && <Loader2Icon className="animate-spin" />}
              Save budget
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
