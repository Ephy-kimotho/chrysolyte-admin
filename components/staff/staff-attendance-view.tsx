"use client"

import { useState } from "react"
import Link from "next/link"
import { ChevronLeft } from "lucide-react"

import { ProjectCombobox } from "@/components/projects/project-combobox"
import { AttendanceSheet } from "@/components/staff/attendance-sheet"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { useProjects } from "@/hooks/use-projects"

/** Project attendance: choose a project, then record its staff for a day. */
export function StaffAttendanceView() {
  const [projectId, setProjectId] = useState("")
  const { data: projects = [] } = useProjects()
  const project = projects.find((item) => item.id === projectId)

  return (
    <div className="flex flex-col gap-4">
      <Button
        asChild
        variant="ghost"
        className="-ml-2 h-9 w-fit rounded-full px-3 text-muted-foreground"
      >
        <Link href="/staff-kpi">
          <ChevronLeft aria-hidden="true" />
          All staff
        </Link>
      </Button>

      <div className="flex flex-wrap items-end justify-between gap-3">
        <div className="flex flex-col gap-1">
          <h2 className="font-heading text-xl font-bold text-heading">
            Project attendance
          </h2>
          <p className="text-sm text-muted-foreground">
            Record who worked on a project each day. Saving again updates the
            day&apos;s record.
          </p>
        </div>
        <div className="w-full sm:w-80">
          <label htmlFor="attendance-project" className="sr-only">
            Project
          </label>
          <ProjectCombobox
            id="attendance-project"
            value={projectId}
            onChange={(option) => setProjectId(option?.value ?? "")}
            placeholder="Choose a project"
            clearable
          />
        </div>
      </div>

      {projectId ? (
        <AttendanceSheet projectId={projectId} projectName={project?.name} />
      ) : (
        <Card className="rounded-2xl px-5 py-10 text-center text-sm text-muted-foreground">
          Choose a project to see and record its attendance.
        </Card>
      )}
    </div>
  )
}
