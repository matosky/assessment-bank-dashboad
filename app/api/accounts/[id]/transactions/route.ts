import { type NextRequest, NextResponse } from "next/server"
import { cookies } from "next/headers"

// Mock transactions data
const MOCK_TRANSACTIONS = {
  acc_001: [
    {
      id: "txn_001",
      date: "2024-01-16T10:30:00Z",
      description: "Direct Deposit - Salary",
      type: "credit",
      amount: 3500.0,
      balanceAfter: 15420.5,
      category: "Income",
      reference: "DD240116001",
    },
    {
      id: "txn_002",
      date: "2024-01-15T14:22:00Z",
      description: "ATM Withdrawal",
      type: "debit",
      amount: 200.0,
      balanceAfter: 11920.5,
      category: "Cash Withdrawal",
      reference: "ATM240115001",
    },
    {
      id: "txn_003",
      date: "2024-01-15T09:15:00Z",
      description: "Online Purchase - Amazon",
      type: "debit",
      amount: 89.99,
      balanceAfter: 12120.5,
      category: "Shopping",
      reference: "ONL240115001",
    },
    {
      id: "txn_004",
      date: "2024-01-14T16:45:00Z",
      description: "Transfer from Savings",
      type: "credit",
      amount: 1000.0,
      balanceAfter: 12210.49,
      category: "Transfer",
      reference: "TRF240114001",
    },
    {
      id: "txn_005",
      date: "2024-01-13T11:30:00Z",
      description: "Grocery Store - Whole Foods",
      type: "debit",
      amount: 156.78,
      balanceAfter: 11210.49,
      category: "Groceries",
      reference: "POS240113001",
    },
  ],
  acc_002: [
    {
      id: "txn_006",
      date: "2024-01-12T14:22:00Z",
      description: "Interest Payment",
      type: "credit",
      amount: 45.75,
      balanceAfter: 45680.75,
      category: "Interest",
      reference: "INT240112001",
    },
    {
      id: "txn_007",
      date: "2024-01-10T10:00:00Z",
      description: "Transfer to Checking",
      type: "debit",
      amount: 1000.0,
      balanceAfter: 45635.0,
      category: "Transfer",
      reference: "TRF240110001",
    },
  ],
  acc_003: [
    {
      id: "txn_008",
      date: "2024-01-16T09:15:00Z",
      description: "Payment Received",
      type: "credit",
      amount: 500.0,
      balanceAfter: -2340.25,
      category: "Payment",
      reference: "PAY240116001",
    },
    {
      id: "txn_009",
      date: "2024-01-15T18:30:00Z",
      description: "Restaurant - Fine Dining",
      type: "debit",
      amount: 125.5,
      balanceAfter: -2840.25,
      category: "Dining",
      reference: "POS240115002",
    },
  ],
  acc_004: [
    {
      id: "txn_010",
      date: "2024-01-10T16:45:00Z",
      description: "Dividend Payment - AAPL",
      type: "credit",
      amount: 250.0,
      balanceAfter: 125750.0,
      category: "Dividend",
      reference: "DIV240110001",
    },
  ],
}

export async function GET(request: NextRequest, { params }: { params: { id: string } }) {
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

    const accountId = params.id
    const { searchParams } = new URL(request.url)

    // Get query parameters
    const page = Number.parseInt(searchParams.get("page") || "1")
    const limit = Number.parseInt(searchParams.get("limit") || "10")
    const transactionType = searchParams.get("type")
    const category = searchParams.get("category")
    const startDate = searchParams.get("startDate")
    const endDate = searchParams.get("endDate")
    const search = searchParams.get("search")

    let transactions = MOCK_TRANSACTIONS[accountId as keyof typeof MOCK_TRANSACTIONS] || []

    // Apply filters
    if (transactionType && transactionType !== "all") {
      transactions = transactions.filter((txn) => txn.type === transactionType)
    }

    if (category && category !== "all") {
      transactions = transactions.filter((txn) => txn.category.toLowerCase() === category.toLowerCase())
    }

    if (startDate) {
      transactions = transactions.filter((txn) => new Date(txn.date) >= new Date(startDate))
    }

    if (endDate) {
      transactions = transactions.filter((txn) => new Date(txn.date) <= new Date(endDate))
    }

    if (search) {
      const searchLower = search.toLowerCase()
      transactions = transactions.filter(
        (txn) =>
          txn.description.toLowerCase().includes(searchLower) ||
          txn.reference.toLowerCase().includes(searchLower) ||
          txn.category.toLowerCase().includes(searchLower),
      )
    }

    // Sort by date (newest first)
    transactions.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())

    // Pagination
    const total = transactions.length
    const totalPages = Math.ceil(total / limit)
    const offset = (page - 1) * limit
    const paginatedTransactions = transactions.slice(offset, offset + limit)

    return NextResponse.json({
      transactions: paginatedTransactions,
      pagination: {
        page,
        limit,
        total,
        totalPages,
        hasNext: page < totalPages,
        hasPrev: page > 1,
      },
    })
  } catch (error) {
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
