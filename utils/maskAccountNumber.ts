export function maskAccountNumber(accountNumber?: string, showLast = 4): string {
  if (!accountNumber) return "" // or return a placeholder like "****"

  if (accountNumber.length <= showLast) {
    return accountNumber
  }

  const masked = "*".repeat(accountNumber.length - showLast)
  const visible = accountNumber.slice(-showLast)

  return `${masked}${visible}`
}


export function formatAccountNumber(accountNumber?: string): string {
  if (!accountNumber) return ""
  return accountNumber.replace(/(.{4})/g, "$1-").slice(0, -1)
}
