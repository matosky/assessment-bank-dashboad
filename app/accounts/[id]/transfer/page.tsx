"use client"

import { useState, useEffect } from "react"
import { useParams, useRouter } from "next/navigation"
import { useAccounts } from "@/hooks/useAccounts"
import { useTransfer } from "@/hooks/useTransfer"
import { TransferForm, type TransferFormData } from "@/components/TransferForm"
import { TransferConfirmationModal } from "@/components/TransferConfirmationModal"
import { TransferSuccessModal } from "@/components/TransferSuccessModal"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { ArrowLeft, Loader2 } from "lucide-react"

export default function TransferPage() {
  const params = useParams()
  const router = useRouter()
  const accountId = params.id as string

  const { accounts, isLoading: accountsLoading } = useAccounts()
  const { executeTransfer, isLoading: transferLoading, error, result, reset } = useTransfer()

  const [showConfirmation, setShowConfirmation] = useState(false)
  const [showSuccess, setShowSuccess] = useState(false)
  const [pendingTransfer, setPendingTransfer] = useState<TransferFormData | null>(null)

  const sourceAccount = accounts.find((acc) => acc.id === accountId)

  useEffect(() => {
    if (result) {
      setShowConfirmation(false)
      setShowSuccess(true)
    }
  }, [result])

  const handleFormSubmit = (transferData: TransferFormData) => {
    setPendingTransfer(transferData)
    setShowConfirmation(true)
  }

  const handleConfirmTransfer = async () => {
    if (pendingTransfer) {
      await executeTransfer(pendingTransfer)
    }
  }

  const handleNewTransfer = () => {
    setShowSuccess(false)
    setPendingTransfer(null)
    reset()
  }

  const handleViewTransactions = () => {
    router.push(`/accounts/${accountId}/transactions`)
  }

  if (accountsLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin" />
      </div>
    )
  }

  if (!sourceAccount) {
    return (
      <div className="min-h-screen bg-gray-50">
        <header className="bg-white shadow-sm border-b">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex items-center h-16">
              <Button variant="ghost" size="sm" onClick={() => router.back()}>
                <ArrowLeft className="h-4 w-4 mr-2" />
                Back
              </Button>
            </div>
          </div>
        </header>
        <main className="max-w-2xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <Card>
            <CardContent className="p-6 text-center">
              <p className="text-red-600">Account not found</p>
            </CardContent>
          </Card>
        </main>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center gap-4">
              <Button variant="ghost" size="sm" onClick={() => router.back()}>
                <ArrowLeft className="h-4 w-4 mr-2" />
                Back
              </Button>
              <div>
                <h1 className="text-xl font-semibold">Transfer Funds</h1>
                <p className="text-sm text-gray-500">
                  From: {sourceAccount?.accountType} - {sourceAccount?.accountNumber.slice(-4)}
                </p>
              </div>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-2xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <TransferForm
          accounts={accounts}
          sourceAccountId={accountId}
          onSubmit={handleFormSubmit}
          isLoading={transferLoading}
          error={error}
        />
      </main>

      {/* Confirmation Modal */}
      <TransferConfirmationModal
        isOpen={showConfirmation}
        onClose={() => setShowConfirmation(false)}
        onConfirm={handleConfirmTransfer}
        transferData={pendingTransfer!}
        sourceAccount={sourceAccount}
        isProcessing={transferLoading}
      />

      {/* Success Modal */}
      <TransferSuccessModal
        isOpen={showSuccess}
        onClose={() => setShowSuccess(false)}
        transferResult={result}
        onNewTransfer={handleNewTransfer}
        onViewTransactions={handleViewTransactions}
      />
    </div>
  )
}
