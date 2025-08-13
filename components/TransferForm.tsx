"use client"

import type React from "react"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Loader2, DollarSign, User, FileText } from "lucide-react"
import { formatCurrency } from "@/utils/formatCurrency"
import { maskAccountNumber } from "@/utils/maskAccountNumber"

interface Account {
  id: string
  accountNumber: string
  accountType: string
  balance: number
  currency: string
}

interface TransferFormProps {
  accounts: Account[]
  sourceAccountId: string
  onSubmit: (data: TransferFormData) => void
  isLoading: boolean
  error: string | null
}

export interface TransferFormData {
  sourceAccountId: string
  beneficiaryAccountNumber: string
  amount: number
  description: string
}

export function TransferForm({ accounts, sourceAccountId, onSubmit, isLoading, error }: TransferFormProps) {
  const [formData, setFormData] = useState<TransferFormData>({
    sourceAccountId,
    beneficiaryAccountNumber: "",
    amount: 0,
    description: "",
  })

  const [validationErrors, setValidationErrors] = useState<Record<string, string>>({})

  const selectedAccount = accounts.find((acc) => acc.id === formData.sourceAccountId)

  const validateForm = (): boolean => {
    const errors: Record<string, string> = {}

    if (!formData.sourceAccountId) {
      errors.sourceAccountId = "Please select a source account"
    }

    if (!formData.beneficiaryAccountNumber) {
      errors.beneficiaryAccountNumber = "Beneficiary account number is required"
    } else if (!/^\d{16}$/.test(formData.beneficiaryAccountNumber)) {
      errors.beneficiaryAccountNumber = "Account number must be exactly 16 digits"
    }

    if (!formData.amount || formData.amount <= 0) {
      errors.amount = "Amount must be greater than 0"
    } else if (formData.amount > 50000) {
      errors.amount = "Amount exceeds daily limit of $50,000"
    } else if (selectedAccount && selectedAccount.id !== "acc_003" && formData.amount > selectedAccount.balance) {
      errors.amount = "Amount exceeds available balance"
    }

    if (!formData.description.trim()) {
      errors.description = "Description is required"
    } else if (formData.description.length > 100) {
      errors.description = "Description must be 100 characters or less"
    }

    setValidationErrors(errors)
    return Object.keys(errors).length === 0
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (validateForm()) {
      onSubmit(formData)
    }
  }

  const handleInputChange = (field: keyof TransferFormData, value: string | number) => {
    setFormData((prev) => ({ ...prev, [field]: value }))
    // Clear validation error when user starts typing
    if (validationErrors[field]) {
      setValidationErrors((prev) => ({ ...prev, [field]: "" }))
    }
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <DollarSign className="h-5 w-5" />
          Transfer Funds
        </CardTitle>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Source Account */}
          <div className="space-y-2">
            <Label htmlFor="sourceAccount">From Account</Label>
            <Select
              value={formData.sourceAccountId}
              onValueChange={(value) => handleInputChange("sourceAccountId", value)}
            >
              <SelectTrigger>
                <SelectValue placeholder="Select source account" />
              </SelectTrigger>
              <SelectContent>
                {accounts.map((account) => (
                  <SelectItem key={account.id} value={account.id}>
                    <div className="flex items-center justify-between w-full">
                      <span>
                        {account.accountType} - {maskAccountNumber(account.accountNumber)}
                      </span>
                      <span className="ml-4 font-medium">{formatCurrency(account.balance)}</span>
                    </div>
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            {validationErrors.sourceAccountId && (
              <p className="text-sm text-red-600">{validationErrors.sourceAccountId}</p>
            )}
          </div>

          {/* Available Balance Display */}
          {selectedAccount && (
            <Alert>
              <AlertDescription>
                Available Balance: <strong>{formatCurrency(selectedAccount.balance)}</strong>
                {selectedAccount.id === "acc_003" && (
                  <span className="text-sm text-gray-600 ml-2">(Credit Card - Available Credit)</span>
                )}
              </AlertDescription>
            </Alert>
          )}

          {/* Beneficiary Account */}
          <div className="space-y-2">
            <Label htmlFor="beneficiaryAccount">To Account Number</Label>
            <div className="relative">
              <User className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
              <Input
                id="beneficiaryAccount"
                type="text"
                placeholder="Enter 16-digit account number"
                value={formData.beneficiaryAccountNumber}
                onChange={(e) => {
                  // Only allow digits and limit to 16 characters
                  const value = e.target.value.replace(/\D/g, "").slice(0, 16)
                  handleInputChange("beneficiaryAccountNumber", value)
                }}
                className="pl-10"
                maxLength={16}
              />
            </div>
            {validationErrors.beneficiaryAccountNumber && (
              <p className="text-sm text-red-600">{validationErrors.beneficiaryAccountNumber}</p>
            )}
          </div>

          {/* Amount */}
          <div className="space-y-2">
            <Label htmlFor="amount">Amount</Label>
            <div className="relative">
              <DollarSign className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
              <Input
                id="amount"
                type="number"
                placeholder="0.00"
                value={formData.amount || ""}
                onChange={(e) => handleInputChange("amount", Number.parseFloat(e.target.value) || 0)}
                className="pl-10"
                min="0"
                step="0.01"
                max="50000"
              />
            </div>
            {validationErrors.amount && <p className="text-sm text-red-600">{validationErrors.amount}</p>}
            <p className="text-sm text-gray-500">Daily transfer limit: $50,000</p>
          </div>

          {/* Description */}
          <div className="space-y-2">
            <Label htmlFor="description">Description</Label>
            <div className="relative">
              <FileText className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
              <Textarea
                id="description"
                placeholder="Enter transfer description"
                value={formData.description}
                onChange={(e) => handleInputChange("description", e.target.value)}
                className="pl-10 min-h-[80px]"
                maxLength={100}
              />
            </div>
            <div className="flex justify-between text-sm text-gray-500">
              {validationErrors.description && <span className="text-red-600">{validationErrors.description}</span>}
              <span className="ml-auto">{formData.description.length}/100</span>
            </div>
          </div>

          {/* Error Display */}
          {error && (
            <Alert variant="destructive">
              <AlertDescription>{error}</AlertDescription>
            </Alert>
          )}

          {/* Submit Button */}
          <Button type="submit" className="w-full" disabled={isLoading}>
            {isLoading ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Processing Transfer...
              </>
            ) : (
              "Review Transfer"
            )}
          </Button>
        </form>
      </CardContent>
    </Card>
  )
}
