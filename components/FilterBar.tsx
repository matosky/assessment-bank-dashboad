"use client"

import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Button } from "@/components/ui/button"
import { ArrowUpDown, ArrowUp, ArrowDown } from "lucide-react"

interface FilterBarProps {
  accountType: string
  sortBy: string
  sortOrder: string
  onAccountTypeChange: (value: string) => void
  onSortByChange: (value: string) => void
  onSortOrderChange: (value: string) => void
}

export function FilterBar({
  accountType,
  sortBy,
  sortOrder,
  onAccountTypeChange,
  onSortByChange,
  onSortOrderChange,
}: FilterBarProps) {
  const getSortIcon = () => {
    if (sortOrder === "asc") return <ArrowUp className="h-4 w-4" />
    if (sortOrder === "desc") return <ArrowDown className="h-4 w-4" />
    return <ArrowUpDown className="h-4 w-4" />
  }

  return (
    <div className="flex flex-col sm:flex-row gap-4 items-start sm:items-center justify-between">
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="flex items-center gap-2">
          <span className="text-sm font-medium">Filter:</span>
          <Select value={accountType} onValueChange={onAccountTypeChange}>
            <SelectTrigger className="w-[180px]">
              <SelectValue placeholder="Account Type" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Accounts</SelectItem>
              <SelectItem value="savings">Savings</SelectItem>
              <SelectItem value="credit card">Loan</SelectItem>
              <SelectItem value="investment">Current</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <div className="flex items-center gap-2">
          <span className="text-sm font-medium">Sort by:</span>
          <Select value={sortBy} onValueChange={onSortByChange}>
            <SelectTrigger className="w-[160px]">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="accountType">Account Type</SelectItem>
              <SelectItem value="balance">Balance</SelectItem>
              <SelectItem value="lastTransactionDate">Last Transaction</SelectItem>
            </SelectContent>
          </Select>

          <Button variant="outline" size="sm" onClick={() => onSortOrderChange(sortOrder === "asc" ? "desc" : "asc")}>
            {getSortIcon()}
          </Button>
        </div>
      </div>
    </div>
  )
}
