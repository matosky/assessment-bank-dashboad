"use client"

import { useState } from "react"
import type { TransferFormData } from "@/components/TransferForm"

interface TransferResult {
  transferId: string
  status: string
  message: string
  details: {
    sourceAccountId: string
    beneficiaryAccountNumber: string
    amount: number
    description: string
    processedAt: string
    estimatedArrival: string
  }
}

export function useTransfer() {
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [result, setResult] = useState<TransferResult | null>(null)

  const executeTransfer = async (transferData: TransferFormData): Promise<TransferResult | null> => {
    try {
      setIsLoading(true)
      setError(null)

      const response = await fetch("/api/transfers", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(transferData),
      })

      const data = await response.json()

      if (response.ok) {
        setResult(data)
        return data
      } else {
        setError(data.error || "Transfer failed")
        return null
      }
    } catch (err) {
      setError("Network error. Please try again.")
      return null
    } finally {
      setIsLoading(false)
    }
  }

  const reset = () => {
    setError(null)
    setResult(null)
    setIsLoading(false)
  }

  return {
    executeTransfer,
    isLoading,
    error,
    result,
    reset,
  }
}
