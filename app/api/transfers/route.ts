import { type NextRequest, NextResponse } from "next/server"
import { cookies } from "next/headers"
import { checkRateLimit, validateAmount, sanitizeInput } from "@/utils/security"

// Mock transfer processing
export async function POST(request: NextRequest) {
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

    const clientIP = request.headers.get("x-forwarded-for") || "unknown"
    const rateLimit = checkRateLimit(`transfer:${payload.userId}:${clientIP}`, 3, 60000) // 3 transfers per minute

    if (!rateLimit.allowed) {
      return NextResponse.json(
        {
          error: "Too many transfer requests. Please wait before trying again.",
          retryAfter: Math.ceil((rateLimit.resetTime - Date.now()) / 1000),
        },
        { status: 429 },
      )
    }

    const body = await request.json()
    const { sourceAccountId, beneficiaryAccountNumber, amount, description } = body

    if (!sourceAccountId || !beneficiaryAccountNumber || !amount || !description) {
      return NextResponse.json({ error: "All fields are required" }, { status: 400 })
    }

    const sanitizedDescription = sanitizeInput(description)
    const amountValidation = validateAmount(amount)

    if (!amountValidation.isValid) {
      return NextResponse.json({ error: amountValidation.error }, { status: 400 })
    }

    // Validate beneficiary account number format
    if (!/^\d{16}$/.test(beneficiaryAccountNumber)) {
      return NextResponse.json({ error: "Beneficiary account number must be 16 digits" }, { status: 400 })
    }

    // Check if transferring to same account
    const sourceAccounts = {
      acc_001: "1234567890123456",
      acc_002: "1234567890123457",
      acc_003: "1234567890123458",
      acc_004: "1234567890123459",
    }

    const sourceAccountNumber = sourceAccounts[sourceAccountId as keyof typeof sourceAccounts]
    if (sourceAccountNumber === beneficiaryAccountNumber) {
      return NextResponse.json({ error: "Cannot transfer to the same account" }, { status: 400 })
    }

    // Mock account balance check
    const accountBalances = {
      acc_001: 15420.5,
      acc_002: 45680.75,
      acc_003: -2340.25, // Credit card - negative balance means available credit
      acc_004: 125750.0,
    }

    const sourceBalance = accountBalances[sourceAccountId as keyof typeof accountBalances]
    if (sourceAccountId !== "acc_003" && sourceBalance < amount) {
      return NextResponse.json({ error: "Insufficient funds" }, { status: 400 })
    }

    // Generate transfer ID
    const transferId = `TRF${Date.now()}`

    // Simulate processing delay
    await new Promise((resolve) => setTimeout(resolve, 1000))

    // Mock success/failure (95% success rate for demo)
    const isSuccess = Math.random() > 0.05

    if (!isSuccess) {
      return NextResponse.json(
        {
          error: "Transfer failed due to technical issues. Please try again.",
          transferId,
          status: "failed",
        },
        { status: 500 },
      )
    }

    return NextResponse.json({
      success: true,
      transferId,
      status: "completed",
      message: "Transfer completed successfully",
      details: {
        sourceAccountId,
        beneficiaryAccountNumber,
        amount,
        description: sanitizedDescription,
        processedAt: new Date().toISOString(),
        estimatedArrival: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString(), // 24 hours
      },
    })
  } catch (error) {
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
