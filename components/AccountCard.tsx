"use client"

import { useState } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Eye, EyeOff, CreditCard, Wallet, PiggyBank, TrendingUp } from "lucide-react"
import { formatCurrency, formatDate } from "@/utils/formatCurrency"
import { maskAccountNumber, formatAccountNumber } from "@/utils/maskAccountNumber"
import Link from "next/link"

interface Account {
  id: string
  accountNumber: string
  accountType: string
  balance: number
  currency: string
  lastTransactionDate: string
  status: string
}

interface AccountCardProps {
  account: Account
}

const accountTypeIcons = {
  Checking: Wallet,
  Savings: PiggyBank,
  "Credit Card": CreditCard,
  Investment: TrendingUp,
}

const accountTypeColors = {
  Checking: "bg-blue-500",
  Savings: "bg-green-500",
  "Credit Card": "bg-purple-500",
  Investment: "bg-orange-500",
}

export function AccountCard({ account }: AccountCardProps) {
  const [showFullNumber, setShowFullNumber] = useState(false)

  const Icon = accountTypeIcons[account.accountType as keyof typeof accountTypeIcons] || Wallet
  const colorClass = accountTypeColors[account.accountType as keyof typeof accountTypeColors] || "bg-gray-500"

  const displayNumber = showFullNumber
    ? formatAccountNumber(account.accountNumber)
    : formatAccountNumber(maskAccountNumber(account.accountNumber))

  const isNegativeBalance = account.balance < 0

  return (
    <Card className="hover:shadow-lg transition-shadow">
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className={`p-2 rounded-lg ${colorClass} text-white`}>
              <Icon className="h-5 w-5" />
            </div>
            <div>
              <CardTitle className="text-lg">{account.accountType}</CardTitle>
              <div className="flex items-center gap-2 mt-1">
                <span className="text-sm text-muted-foreground font-mono">{displayNumber}</span>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => setShowFullNumber(!showFullNumber)}
                  className="h-6 w-6 p-0"
                >
                  {showFullNumber ? <EyeOff className="h-3 w-3" /> : <Eye className="h-3 w-3" />}
                </Button>
              </div>
            </div>
          </div>
          <Badge variant={account.status === "active" ? "default" : "secondary"}>{account.status}</Badge>
        </div>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          <div>
            <p className="text-sm text-muted-foreground">Current Balance</p>
            <p className={`text-2xl font-bold ${isNegativeBalance ? "text-red-600" : "text-green-600"}`}>
              {formatCurrency(account.balance, account.currency)}
            </p>
          </div>

          <div>
            <p className="text-sm text-muted-foreground">Last Transaction</p>
            <p className="text-sm font-medium">{formatDate(account.lastTransactionDate)}</p>
          </div>

          <div className="flex gap-2 pt-2">
            <Button asChild size="sm" className="flex-1">
              <Link href={`/accounts/${account.id}/transactions`}>View Transactions</Link>
            </Button>
            <Button asChild variant="outline" size="sm" className="flex-1 bg-transparent">
              <Link href={`/accounts/${account.id}/transfer`}>Transfer Funds</Link>
            </Button>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}
