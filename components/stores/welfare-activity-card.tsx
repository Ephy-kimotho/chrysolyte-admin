"use client"

import { WelfareConsumptionSection } from "@/components/stores/welfare-consumption-section"
import { WelfareIssuancesSection } from "@/components/stores/welfare-issuances-section"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"

/** Welfare activity: items issued to staff and what was consumed on site. */
export function WelfareActivityCard() {
  return (
    <Tabs
      defaultValue="issuances"
      className="flex flex-col gap-3 rounded-2xl bg-card p-4 ring-1 ring-foreground/10 sm:p-5"
    >
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-col gap-1">
          <h3 className="font-heading text-xl font-bold text-heading">
            Welfare activity
          </h3>
          <p className="text-sm text-muted-foreground">
            What has been issued to staff and what each site has used.
          </p>
        </div>
        <TabsList className="h-9!">
          <TabsTrigger value="issuances" className="px-3">
            Issuances
          </TabsTrigger>
          <TabsTrigger value="consumption" className="px-3">
            Consumption
          </TabsTrigger>
        </TabsList>
      </div>

      <TabsContent value="issuances">
        <WelfareIssuancesSection />
      </TabsContent>
      <TabsContent value="consumption">
        <WelfareConsumptionSection />
      </TabsContent>
    </Tabs>
  )
}
