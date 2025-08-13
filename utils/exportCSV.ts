interface Transaction {
  id: string
  date: string
  description: string
  type: "credit" | "debit"
  amount: number
  balanceAfter: number
  category: string
  reference: string
}

export function exportTransactionsToCSV(transactions: Transaction[], accountId: string) {
  const headers = ["Date", "Description", "Category", "Type", "Amount", "Balance After", "Reference"]

  const csvContent = [
    headers.join(","),
    ...transactions.map((transaction) =>
      [
        new Date(transaction.date).toLocaleDateString(),
        `"${transaction.description}"`,
        transaction.category,
        transaction.type,
        transaction.amount.toFixed(2),
        transaction.balanceAfter.toFixed(2),
        transaction.reference,
      ].join(","),
    ),
  ].join("\n")

  const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" })
  const link = document.createElement("a")

  if (link.download !== undefined) {
    const url = URL.createObjectURL(blob)
    link.setAttribute("href", url)
    link.setAttribute("download", `transactions_${accountId}_${new Date().toISOString().split("T")[0]}.csv`)
    link.style.visibility = "hidden"
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
  }
}
