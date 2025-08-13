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
import { Separator } from "@/components/ui/separator"
import { AlertTriangle, Loader2 } from "lucide-react"
import { formatCurrency } from "@/utils/formatCurrency"
import { maskAccountNumber, formatAccountNumber } from "@/utils/maskAccountNumber"
import type { TransferFormData } from "./TransferForm"

interface Account {
  id: string
  accountNumber: string
  accountType: string
  balance: number
  currency: string
}

interface TransferConfirmationModalProps {
  isOpen: boolean
  onClose: () => void
  onConfirm: () => void
  transferData: TransferFormData
  sourceAccount: Account | undefined
  isProcessing: boolean
}

export function TransferConfirmationModal({
  isOpen,
  onClose,
  onConfirm,
  transferData,
  sourceAccount,
  isProcessing,
}: TransferConfirmationModalProps) {
  if (!sourceAccount) return null

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <AlertTriangle className="h-5 w-5 text-amber-500" />
            Confirm Transfer
          </DialogTitle>
          <DialogDescription>Please review the transfer details before confirming.</DialogDescription>
        </DialogHeader>

        <Card>
          <CardContent className="p-4 space-y-4">
            <div className="space-y-3">
              <div className="flex justify-between">
                <span className="text-sm text-gray-600">From:</span>
                <div className="text-right">
                  <div className="font-medium">{sourceAccount?.accountType}</div>
                  <div className="text-sm text-gray-500 font-mono">
                    {/* {formatAccountNumber(maskAccountNumber(sourceAccount?.accountNumber))} */}
                    {sourceAccount?.accountNumber
  ? formatAccountNumber(maskAccountNumber(sourceAccount.accountNumber))
  : ""}

                  </div>
                </div>
              </div>

              <div className="flex justify-between">
                <span className="text-sm text-gray-600">To:</span>
                <div className="text-right">
                  <div className="font-medium font-mono">
                    {formatAccountNumber(maskAccountNumber(transferData?.beneficiaryAccountNumber))}
                  </div>
                </div>
              </div>

              <Separator />

              <div className="flex justify-between">
                <span className="text-sm text-gray-600">Amount:</span>
                <span className="font-bold text-lg">{formatCurrency(transferData?.amount)}</span>
              </div>

              <div className="flex justify-between">
                <span className="text-sm text-gray-600">Description:</span>
                <span className="text-right max-w-[200px] break-words">{transferData?.description}</span>
              </div>

              <Separator />

              <div className="flex justify-between">
                <span className="text-sm text-gray-600">Processing Fee:</span>
                <span className="text-green-600 font-medium">FREE</span>
              </div>

              <div className="flex justify-between font-bold">
                <span>Total Amount:</span>
                <span>{formatCurrency(transferData?.amount)}</span>
              </div>
            </div>

            <div className="bg-blue-50 p-3 rounded-lg">
              <p className="text-sm text-blue-800">
                <strong>Note:</strong> This transfer will be processed immediately and cannot be reversed. Please ensure
                all details are correct.
              </p>
            </div>
          </CardContent>
        </Card>

        <DialogFooter className="flex gap-2">
          <Button variant="outline" onClick={onClose} disabled={isProcessing}>
            Cancel
          </Button>
          <Button onClick={onConfirm} disabled={isProcessing}>
            {isProcessing ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Processing...
              </>
            ) : (
              "Confirm Transfer"
            )}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
