"use client"

import { useState } from "react"
import { useAuthContext } from "@/components/AuthProvider"
import { useAccounts } from "@/hooks/useAccounts"
import { AccountCard } from "@/components/AccountCard"
import { FilterBar } from "@/components/FilterBar"
import { AccountCardSkeleton } from "@/components/LoadingSkeleton"
import { ErrorBoundary } from "@/components/ErrorBoundary"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Loader2, LogOut, User, RefreshCw, Shield } from "lucide-react"
import { formatCurrency } from "@/utils/formatCurrency"

export default function AccountsPage() {
  const { user, logout, isLoading: authLoading } = useAuthContext()
  const [accountType, setAccountType] = useState("all")
  const [sortBy, setSortBy] = useState("accountType")
  const [sortOrder, setSortOrder] = useState("asc")

  const { accounts, isLoading, error, refetch } = useAccounts({
    accountType,
    sortBy,
    sortOrder,
  })

  if (authLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin" />
      </div>
    )
  }

  if (!user) {
    return null // Will redirect via middleware
  }

  const totalBalance = accounts.reduce((sum, account) => sum + account.balance, 0)

  return (
    <ErrorBoundary>
      <div className="min-h-screen bg-gray-50">
        {/* Header */}
        <header className="bg-white shadow-sm border-b">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex justify-between items-center h-16">
              <div className="flex items-center gap-3">
                <div className="flex items-center gap-2">
                  <Shield className="h-6 w-6 text-blue-600" />
                  <h1 className="text-2xl font-bold text-blue-900">SecureBank</h1>
                </div>
                <span className="text-sm text-gray-500 hidden sm:inline">Dashboard</span>
              </div>
              <div className="flex items-center gap-4">
                <div className="flex items-center gap-2 text-sm">
                  <User className="h-4 w-4" />
                  <span className="hidden sm:inline">{user.name}</span>
                </div>
                <Button variant="outline" size="sm" onClick={logout}>
                  <LogOut className="h-4 w-4 sm:mr-2" />
                  <span className="hidden sm:inline">Logout</span>
                </Button>
              </div>
            </div>
          </div>
        </header>

        {/* Main Content */}
        <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="space-y-6">
            {/* Welcome Section */}
            <div>
              <h2 className="text-2xl sm:text-3xl font-bold text-gray-900">Welcome back, {user.name}</h2>
              <p className="text-gray-600 mt-1">Here's an overview of your accounts</p>
            </div>

            {/* Total Balance Card */}
            <Card className="bg-gradient-to-r from-blue-600 to-blue-700 text-white">
              <CardContent className="p-6">
                <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                  <div>
                    <p className="text-blue-100 text-sm">Total Balance</p>
                    <p className="text-2xl sm:text-3xl font-bold">{formatCurrency(totalBalance)}</p>
                  </div>
                  <Button variant="secondary" size="sm" onClick={refetch} disabled={isLoading}>
                    <RefreshCw className={`h-4 w-4 mr-2 ${isLoading ? "animate-spin" : ""}`} />
                    Refresh
                  </Button>
                </div>
              </CardContent>
            </Card>

            {/* Filter Bar */}
            <FilterBar
              accountType={accountType}
              sortBy={sortBy}
              sortOrder={sortOrder}
              onAccountTypeChange={setAccountType}
              onSortByChange={setSortBy}
              onSortOrderChange={setSortOrder}
            />

            {/* Accounts Grid */}
            {isLoading ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {Array.from({ length: 4 }).map((_, i) => (
                  <AccountCardSkeleton key={i} />
                ))}
              </div>
            ) : error ? (
              <Card className="p-6 text-center">
                <p className="text-red-600 mb-4">{error}</p>
                <Button onClick={refetch}>Try Again</Button>
              </Card>
            ) : accounts.length === 0 ? (
              <Card className="p-6 text-center">
                <p className="text-gray-500">No accounts found matching your criteria.</p>
              </Card>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {accounts.map((account) => (
                  <AccountCard key={account.id} account={account} />
                ))}
              </div>
            )}
          </div>
        </main>
      </div>
    </ErrorBoundary>
  )
}
