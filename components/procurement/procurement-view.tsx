"use client"

import { PageBanner } from "@/components/page-banner"
import { GrnsTab } from "@/components/procurement/grns-tab"
import { PurchaseOrdersTab } from "@/components/procurement/purchase-orders-tab"
import { RequestsTab } from "@/components/procurement/requests-tab"
import { SuppliersTab } from "@/components/procurement/suppliers-tab"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"

const sections = [
  { value: "requests", label: "Requests" },
  { value: "suppliers", label: "Suppliers" },
  { value: "purchase-orders", label: "Purchase orders" },
  { value: "grns", label: "GRNs" },
] as const

/** Procurement: requests, suppliers, purchase orders and goods received. */
export function ProcurementView() {
  return (
    <div className="flex flex-col gap-4">
      <PageBanner
        title="Procurement"
        description="Raise requests, collect and compare supplier quotations, issue purchase orders and record the goods that arrive on site."
      />

      <Tabs defaultValue="requests" className="gap-4">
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

        <TabsContent value="requests">
          <RequestsTab />
        </TabsContent>
        <TabsContent value="suppliers">
          <SuppliersTab />
        </TabsContent>
        <TabsContent value="purchase-orders">
          <PurchaseOrdersTab />
        </TabsContent>
        <TabsContent value="grns">
          <GrnsTab />
        </TabsContent>
      </Tabs>
    </div>
  )
}
