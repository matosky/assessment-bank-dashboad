"use client"

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { CheckCircle, Copy, Download } from "lucide-react"
import { formatCurrency, formatDate } from "@/utils/formatCurrency"
import { useState } from "react"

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

interface TransferSuccessModalProps {
  isOpen: boolean
  onClose: () => void
  transferResult: TransferResult | null
  onNewTransfer: () => void
  onViewTransactions: () => void
}

export function TransferSuccessModal({
  isOpen,
  onClose,
  transferResult,
  onNewTransfer,
  onViewTransactions,
}: TransferSuccessModalProps) {
  const [copied, setCopied] = useState(false)

  if (!transferResult) return null

  const handleCopyTransferId = async () => {
    try {
      await navigator.clipboard.writeText(transferResult.transferId)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    } catch (error) {
      console.error("Failed to copy:", error)
    }
  }

  const handleDownloadReceipt = () => {
    const receiptData = `
TRANSFER RECEIPT
================

Transfer ID: ${transferResult.transferId}
Status: ${transferResult.status}
Amount: ${formatCurrency(transferResult.details.amount)}
Description: ${transferResult.details.description}
Processed: ${formatDate(transferResult.details.processedAt)}
Estimated Arrival: ${formatDate(transferResult.details.estimatedArrival)}

Thank you for using SecureBank!
    `.trim()

    const blob = new Blob([receiptData], { type: "text/plain" })
    const url = URL.createObjectURL(blob)
    const link = document.createElement("a")
    link.href = url
    link.download = `transfer_receipt_${transferResult.transferId}.txt`
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
    URL.revokeObjectURL(url)
  }

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 text-green-600">
            <CheckCircle className="h-5 w-5" />
            Transfer Successful
          </DialogTitle>
          <DialogDescription>{transferResult.message}</DialogDescription>
        </DialogHeader>

        <Card>
          <CardContent className="p-4 space-y-4">
            <div className="text-center">
              <div className="text-2xl font-bold text-green-600">{formatCurrency(transferResult.details.amount)}</div>
              <p className="text-sm text-gray-600">has been transferred successfully</p>
            </div>

            <div className="space-y-3">
              <div className="flex justify-between items-center">
                <span className="text-sm text-gray-600">Transfer ID:</span>
                <div className="flex items-center gap-2">
                  <span className="font-mono text-sm">{transferResult.transferId}</span>
                  <Button variant="ghost" size="sm" onClick={handleCopyTransferId} className="h-6 w-6 p-0">
                    <Copy className="h-3 w-3" />
                  </Button>
                </div>
              </div>

              <div className="flex justify-between">
                <span className="text-sm text-gray-600">Status:</span>
                <span className="font-medium text-green-600 capitalize">{transferResult.status}</span>
              </div>

              <div className="flex justify-between">
                <span className="text-sm text-gray-600">Processed:</span>
                <span className="text-sm">{formatDate(transferResult.details.processedAt)}</span>
              </div>

              <div className="flex justify-between">
                <span className="text-sm text-gray-600">Estimated Arrival:</span>
                <span className="text-sm">{formatDate(transferResult.details.estimatedArrival)}</span>
              </div>
            </div>

            {copied && <p className="text-sm text-green-600 text-center">Transfer ID copied to clipboard!</p>}
          </CardContent>
        </Card>

        <DialogFooter className="flex flex-col gap-2">
          <div className="flex gap-2 w-full">
            <Button variant="outline" onClick={handleDownloadReceipt} className="flex-1 bg-transparent">
              <Download className="h-4 w-4 mr-2" />
              Receipt
            </Button>
            <Button variant="outline" onClick={onViewTransactions} className="flex-1 bg-transparent">
              View Transactions
            </Button>
          </div>
          <Button onClick={onNewTransfer} className="w-full">
            Make Another Transfer
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
