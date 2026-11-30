"use client"

import { RecordTransactionDialog } from "@/components/financials/record-transaction-dialog"
import { TransactionsTable } from "@/components/financials/transactions-table"
import { BudgetsTab } from "@/components/financials/budgets-tab"
import { InvoicesTab } from "@/components/financials/invoices-tab"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"

export function FinancialsView() {
  return (
    <Tabs defaultValue="transactions" className="gap-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <TabsList>
          <TabsTrigger value="transactions">Transactions</TabsTrigger>
          <TabsTrigger value="budgets">Budgets</TabsTrigger>
          <TabsTrigger value="invoices">Invoices</TabsTrigger>
        </TabsList>
        <RecordTransactionDialog />
      </div>
      <TabsContent value="transactions">
        <TransactionsTable />
      </TabsContent>
      <TabsContent value="budgets">
        <BudgetsTab />
      </TabsContent>
      <TabsContent value="invoices">
        <InvoicesTab />
      </TabsContent>
    </Tabs>
  )
}
