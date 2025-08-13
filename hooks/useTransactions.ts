"use client"

import { useState, useEffect } from "react"

interface Transaction {
  id: string
  date: string
  description: string
  type: "credit" | "debit"
  amount: number
  balanceAfter: number
  category: string
  reference: string
}

interface Pagination {
  page: number
  limit: number
  total: number
  totalPages: number
  hasNext: boolean
  hasPrev: boolean
}

interface UseTransactionsOptions {
  accountId: string
  page?: number
  limit?: number
  type?: string
  category?: string
  startDate?: string
  endDate?: string
  search?: string
}

export function useTransactions(options: UseTransactionsOptions) {
  const [transactions, setTransactions] = useState<Transaction[]>([])
  const [pagination, setPagination] = useState<Pagination | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const fetchTransactions = async () => {
    try {
      setIsLoading(true)
      setError(null)

      const params = new URLSearchParams()
      if (options.page) params.append("page", options.page.toString())
      if (options.limit) params.append("limit", options.limit.toString())
      if (options.type && options.type !== "all") params.append("type", options.type)
      if (options.category && options.category !== "all") params.append("category", options.category)
      if (options.startDate) params.append("startDate", options.startDate)
      if (options.endDate) params.append("endDate", options.endDate)
      if (options.search) params.append("search", options.search)

      const response = await fetch(`/api/accounts/${options.accountId}/transactions?${params.toString()}`)

      if (!response.ok) {
        throw new Error("Failed to fetch transactions")
      }

      const data = await response.json()
      setTransactions(data.transactions)
      setPagination(data.pagination)
    } catch (err) {
      setError(err instanceof Error ? err.message : "An error occurred")
    } finally {
      setIsLoading(false)
    }
  }

  useEffect(() => {
    fetchTransactions()
  }, [
    options.accountId,
    options.page,
    options.limit,
    options.type,
    options.category,
    options.startDate,
    options.endDate,
    options.search,
  ])

  return {
    transactions,
    pagination,
    isLoading,
    error,
    refetch: fetchTransactions,
  }
}
