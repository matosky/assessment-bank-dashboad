"use client"

import { useState } from "react"
import { useParams, useRouter } from "next/navigation"
import { useTransactions } from "@/hooks/useTransactions"
import { TransactionTable } from "@/components/TransactionTable"
import { TransactionFilters } from "@/components/TransactionFilters"
import { TableSkeleton } from "@/components/LoadingSkeleton"
import { ErrorBoundary } from "@/components/ErrorBoundary"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { ArrowLeft, Download, Loader2, ChevronLeft, ChevronRight } from "lucide-react"
import { exportTransactionsToCSV } from "@/utils/exportCSV"

export default function TransactionsPage() {
  const params = useParams()
  const router = useRouter()
  const accountId = params.id as string

  const [currentPage, setCurrentPage] = useState(1)
  const [filters, setFilters] = useState({
    type: "all",
    category: "all",
    startDate: "",
    endDate: "",
    search: "",
  })

  const { transactions, pagination, isLoading, error, refetch } = useTransactions({
    accountId,
    page: currentPage,
    limit: 10,
    ...filters,
  })

  const handleFiltersChange = (newFilters: typeof filters) => {
    setFilters(newFilters)
    setCurrentPage(1) // Reset to first page when filters change
  }

  const handleClearFilters = () => {
    setFilters({
      type: "all",
      category: "all",
      startDate: "",
      endDate: "",
      search: "",
    })
    setCurrentPage(1)
  }

  const handleExportCSV = async () => {
    // Fetch all transactions for export (without pagination)
    try {
      const params = new URLSearchParams()
      if (filters.type && filters.type !== "all") params.append("type", filters.type)
      if (filters.category && filters.category !== "all") params.append("category", filters.category)
      if (filters.startDate) params.append("startDate", filters.startDate)
      if (filters.endDate) params.append("endDate", filters.endDate)
      if (filters.search) params.append("search", filters.search)
      params.append("limit", "1000") // Get all transactions

      const response = await fetch(`/api/accounts/${accountId}/transactions?${params.toString()}`)
      const data = await response.json()

      exportTransactionsToCSV(data.transactions, accountId)
    } catch (error) {
      console.error("Export failed:", error)
    }
  }

  return (
    <ErrorBoundary>
      <div className="min-h-screen bg-gray-50">
        {/* Header */}
        <header className="bg-white shadow-sm border-b">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 py-4 sm:py-0 sm:h-16">
              <div className="flex items-center gap-4">
                <Button variant="ghost" size="sm" onClick={() => router.back()}>
                  <ArrowLeft className="h-4 w-4 mr-2" />
                  Back
                </Button>
                <div>
                  <h1 className="text-lg sm:text-xl font-semibold">Transaction History</h1>
                  <p className="text-sm text-gray-500">Account: {accountId}</p>
                </div>
              </div>
              <Button onClick={handleExportCSV} disabled={isLoading || transactions.length === 0} size="sm">
                <Download className="h-4 w-4 mr-2" />
                <span className="hidden sm:inline">Export CSV</span>
                <span className="sm:hidden">Export</span>
              </Button>
            </div>
          </div>
        </header>

        {/* Main Content */}
        <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="space-y-6">
            {/* Filters */}
            <TransactionFilters
              filters={filters}
              onFiltersChange={handleFiltersChange}
              onClearFilters={handleClearFilters}
            />

            {/* Transactions */}
            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <CardTitle>
                    Transactions
                    {pagination && (
                      <span className="text-sm font-normal text-gray-500 ml-2">({pagination.total} total)</span>
                    )}
                  </CardTitle>
                  {isLoading && <Loader2 className="h-5 w-5 animate-spin" />}
                </div>
              </CardHeader>
              <CardContent>
                {error ? (
                  <div className="text-center py-8">
                    <p className="text-red-600 mb-4">{error}</p>
                    <Button onClick={refetch}>Try Again</Button>
                  </div>
                ) : isLoading ? (
                  <TableSkeleton />
                ) : (
                  <>
                    <div className="overflow-x-auto">
                      <TransactionTable transactions={transactions} />
                    </div>

                    {/* Pagination */}
                    {pagination && pagination.totalPages > 1 && (
                      <div className="flex flex-col sm:flex-row items-center justify-between gap-4 mt-6">
                        <div className="text-sm text-gray-500">
                          Showing {(pagination.page - 1) * pagination.limit + 1} to{" "}
                          {Math.min(pagination.page * pagination.limit, pagination.total)} of {pagination.total} results
                        </div>
                        <div className="flex items-center gap-2">
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => setCurrentPage(currentPage - 1)}
                            disabled={!pagination.hasPrev}
                          >
                            <ChevronLeft className="h-4 w-4 mr-2" />
                            Previous
                          </Button>
                          <span className="text-sm px-2">
                            Page {pagination.page} of {pagination.totalPages}
                          </span>
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => setCurrentPage(currentPage + 1)}
                            disabled={!pagination.hasNext}
                          >
                            Next
                            <ChevronRight className="h-4 w-4 ml-2" />
                          </Button>
                        </div>
                      </div>
                    )}
                  </>
                )}
              </CardContent>
            </Card>
          </div>
        </main>
      </div>
    </ErrorBoundary>
  )
}
