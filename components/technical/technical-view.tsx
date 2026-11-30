"use client"

import { useState } from "react"

import { LoadError } from "@/components/load-error"
import { PageBanner } from "@/components/page-banner"
import { ProjectCombobox } from "@/components/projects/project-combobox"
import { DrawingsTab } from "@/components/technical/drawings-tab"
import { RfisTab } from "@/components/technical/rfis-tab"
import { VariationsTab } from "@/components/technical/variations-tab"
import { Skeleton } from "@/components/ui/skeleton"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { useProjects } from "@/hooks/use-projects"

const sections = [
  { value: "drawings", label: "Drawings" },
  { value: "rfis", label: "RFIs" },
  { value: "variations", label: "Variations" },
] as const

export function TechnicalView() {
  const projects = useProjects()
  // "" until someone picks a project; the first project shows meanwhile.
  const [chosenProjectId, setChosenProjectId] = useState("")
  const projectId = chosenProjectId || projects.data?.[0]?.id

  return (
    <div className="flex flex-col gap-4">
      <PageBanner
        title="TECHNICAL"
        description="Drawing register and revisions, requests for information, and instructed variations across the portfolio."
      />

      {projects.isPending ? (
        <div
          aria-busy="true"
          className="flex flex-col gap-4 rounded-2xl bg-card p-4 ring-1 ring-foreground/10 sm:p-5"
        >
          <p role="status" className="sr-only">
            Loading projects…
          </p>
          <div className="flex flex-wrap items-center justify-between gap-3">
            <Skeleton className="h-6 w-64" />
            <Skeleton className="h-11 w-64 rounded-xl" />
          </div>
          <Skeleton className="h-40 w-full" />
        </div>
      ) : projects.isError ? (
        <LoadError
          error={projects.error}
          fallback="We couldn't load the projects."
          onRetry={() => projects.refetch()}
          isRetrying={projects.isFetching}
        />
      ) : !projectId ? (
        <p className="rounded-2xl border border-dashed px-5 py-10 text-center text-sm text-muted-foreground">
          No projects yet. Technical records are tracked against a project.
        </p>
      ) : (
        <div className="flex flex-col gap-4">
          <div className="flex flex-wrap items-center gap-2">
            <label
              htmlFor="technical-project"
              className="text-sm font-medium text-muted-foreground"
            >
              Project
            </label>
            <ProjectCombobox
              id="technical-project"
              value={projectId}
              // A project is always shown, so the choice can't be cleared.
              onChange={(option) => option && setChosenProjectId(option.value)}
              className="w-full sm:w-72"
            />
          </div>

          <Tabs defaultValue="drawings" className="gap-4">
            {/* One scrollable row on small screens, so the tabs never wrap. */}
            <TabsList className="h-auto! w-full justify-start gap-2 overflow-x-auto rounded-none bg-transparent p-0">
              {sections.map((section) => (
                <TabsTrigger
                  key={section.value}
                  value={section.value}
                  className="h-10 flex-none rounded-xl border-border bg-card px-3.5 text-sm font-normal text-foreground after:hidden hover:bg-muted data-[state=active]:border-primary data-[state=active]:bg-primary data-[state=active]:font-semibold data-[state=active]:text-primary-foreground data-[state=active]:shadow-none"
                >
                  {section.label}
                </TabsTrigger>
              ))}
            </TabsList>

            <TabsContent value="drawings">
              <DrawingsTab projectId={projectId} />
            </TabsContent>

            <TabsContent value="rfis">
              <RfisTab projectId={projectId} />
            </TabsContent>

            <TabsContent value="variations">
              <VariationsTab projectId={projectId} />
            </TabsContent>
          </Tabs>
        </div>
      )}
    </div>
  )
}
