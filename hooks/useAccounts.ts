"use client"

import { useState, useEffect } from "react"

interface Account {
  id: string
  accountNumber: string
  accountType: string
  balance: number
  currency: string
  lastTransactionDate: string
  status: string
}

interface UseAccountsOptions {
  accountType?: string
  sortBy?: string
  sortOrder?: string
}

export function useAccounts(options: UseAccountsOptions = {}) {
  const [accounts, setAccounts] = useState<Account[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const fetchAccounts = async () => {
    try {
      setIsLoading(true)
      setError(null)

      const params = new URLSearchParams()
      if (options.accountType && options.accountType !== "all") {
        params.append("accountType", options.accountType)
      }
      if (options.sortBy) {
        params.append("sortBy", options.sortBy)
      }
      if (options.sortOrder) {
        params.append("sortOrder", options.sortOrder)
      }

      const response = await fetch(`/api/accounts?${params.toString()}`)

      if (!response.ok) {
        throw new Error("Failed to fetch accounts")
      }

      const data = await response.json()
      setAccounts(data.accounts)
    } catch (err) {
      setError(err instanceof Error ? err.message : "An error occurred")
    } finally {
      setIsLoading(false)
    }
  }

  useEffect(() => {
    fetchAccounts()
  }, [options.accountType, options.sortBy, options.sortOrder])

  return {
    accounts,
    isLoading,
    error,
    refetch: fetchAccounts,
  }
}
