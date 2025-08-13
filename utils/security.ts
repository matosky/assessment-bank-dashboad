export function sanitizeInput(input: string): string {
  return input
    .replace(/[<>]/g, "") // Remove potential XSS characters
    .trim()
    .slice(0, 1000) // Limit length
}

export function validateAccountNumber(accountNumber: string): boolean {
  // Must be exactly 16 digits
  return /^\d{16}$/.test(accountNumber)
}

export function validateAmount(amount: number): { isValid: boolean; error?: string } {
  if (amount <= 0) {
    return { isValid: false, error: "Amount must be greater than 0" }
  }

  if (amount > 50000) {
    return { isValid: false, error: "Amount exceeds daily limit of $50,000" }
  }

  if (!/^\d+(\.\d{1,2})?$/.test(amount.toString())) {
    return { isValid: false, error: "Amount must have at most 2 decimal places" }
  }

  return { isValid: true }
}

export function generateSecureId(prefix: string): string {
  const timestamp = Date.now()
  const random = Math.random().toString(36).substring(2, 15)
  return `${prefix}${timestamp}${random}`
}

// Rate limiting store (in production, use Redis or similar)
const rateLimitStore = new Map<string, { count: number; resetTime: number }>()

export function checkRateLimit(
  identifier: string,
  maxRequests = 5,
  windowMs = 60000,
): { allowed: boolean; remaining: number; resetTime: number } {
  const now = Date.now()
  const key = identifier

  const current = rateLimitStore.get(key)

  if (!current || now > current.resetTime) {
    // New window or expired
    const resetTime = now + windowMs
    rateLimitStore.set(key, { count: 1, resetTime })
    return { allowed: true, remaining: maxRequests - 1, resetTime }
  }

  if (current.count >= maxRequests) {
    return { allowed: false, remaining: 0, resetTime: current.resetTime }
  }

  current.count++
  rateLimitStore.set(key, current)

  return { allowed: true, remaining: maxRequests - current.count, resetTime: current.resetTime }
}
