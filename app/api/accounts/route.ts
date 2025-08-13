import { type NextRequest, NextResponse } from "next/server"
import { cookies } from "next/headers"

// Mock accounts data
const MOCK_ACCOUNTS = [
  {
    id: "acc_002",
    accountNumber: "1234567890123457",
    accountType: "Savings",
    balance: 45680.75,
    currency: "USD",
    lastTransactionDate: "2024-01-12T14:22:00Z",
    status: "active",
  },
  {
    id: "acc_003",
    accountNumber: "1234567890123458",
    accountType: "Loan",
    balance: -2340.25,
    currency: "USD",
    lastTransactionDate: "2024-01-16T09:15:00Z",
    status: "active",
  },
  {
    id: "acc_004",
    accountNumber: "1234567890123459",
    accountType: "Current",
    balance: 125750.0,
    currency: "USD",
    lastTransactionDate: "2024-01-10T16:45:00Z",
    status: "active",
  },
]

export async function GET(request: NextRequest) {
  try {
    // Check authentication
    const cookieStore = await cookies()
    const token = cookieStore.get("auth-token")?.value

    if (!token) {
      return NextResponse.json({ error: "Not authenticated" }, { status: 401 })
    }

    // Decode and validate token
    const payload = JSON.parse(Buffer.from(token, "base64").toString())
    if (Date.now() > payload.exp) {
      return NextResponse.json({ error: "Token expired" }, { status: 401 })
    }

    // Get query parameters for filtering and sorting
    const { searchParams } = new URL(request.url)
    const accountType = searchParams.get("accountType")
    const sortBy = searchParams.get("sortBy") || "accountType"
    const sortOrder = searchParams.get("sortOrder") || "asc"

    let filteredAccounts = [...MOCK_ACCOUNTS]

    // Filter by account type
    if (accountType && accountType !== "all") {
      filteredAccounts = filteredAccounts.filter(
        (account) => account.accountType.toLowerCase() === accountType.toLowerCase(),
      )
    }

    // Sort accounts
    filteredAccounts.sort((a, b) => {
      let aValue: any
      let bValue: any

      switch (sortBy) {
        case "balance":
          aValue = a.balance
          bValue = b.balance
          break
        case "lastTransactionDate":
          aValue = new Date(a.lastTransactionDate).getTime()
          bValue = new Date(b.lastTransactionDate).getTime()
          break
        case "accountType":
        default:
          aValue = a.accountType
          bValue = b.accountType
          break
      }

      if (sortOrder === "desc") {
        return aValue < bValue ? 1 : aValue > bValue ? -1 : 0
      } else {
        return aValue > bValue ? 1 : aValue < bValue ? -1 : 0
      }
    })

    return NextResponse.json({
      accounts: filteredAccounts,
      total: filteredAccounts.length,
    })
  } catch (error) {
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
