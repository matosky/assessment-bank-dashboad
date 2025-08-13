import { Card, CardContent, CardHeader } from "@/components/ui/card"

export function AccountCardSkeleton() {
  return (
    <Card className="animate-pulse">
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-gray-200 rounded-lg"></div>
            <div>
              <div className="h-5 bg-gray-200 rounded w-24 mb-2"></div>
              <div className="h-4 bg-gray-200 rounded w-32"></div>
            </div>
          </div>
          <div className="h-6 bg-gray-200 rounded w-16"></div>
        </div>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          <div>
            <div className="h-4 bg-gray-200 rounded w-20 mb-2"></div>
            <div className="h-8 bg-gray-200 rounded w-32"></div>
          </div>
          <div>
            <div className="h-4 bg-gray-200 rounded w-24 mb-2"></div>
            <div className="h-4 bg-gray-200 rounded w-28"></div>
          </div>
          <div className="flex gap-2 pt-2">
            <div className="h-8 bg-gray-200 rounded flex-1"></div>
            <div className="h-8 bg-gray-200 rounded flex-1"></div>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}

export function TransactionRowSkeleton() {
  return (
    <tr className="animate-pulse">
      <td className="p-4">
        <div className="h-4 bg-gray-200 rounded w-24"></div>
      </td>
      <td className="p-4">
        <div className="flex items-center gap-2">
          <div className="w-4 h-4 bg-gray-200 rounded"></div>
          <div className="h-4 bg-gray-200 rounded w-32"></div>
        </div>
      </td>
      <td className="p-4">
        <div className="h-6 bg-gray-200 rounded w-16"></div>
      </td>
      <td className="p-4">
        <div className="h-6 bg-gray-200 rounded w-12"></div>
      </td>
      <td className="p-4">
        <div className="h-4 bg-gray-200 rounded w-20 ml-auto"></div>
      </td>
      <td className="p-4">
        <div className="h-4 bg-gray-200 rounded w-24 ml-auto"></div>
      </td>
      <td className="p-4">
        <div className="h-4 bg-gray-200 rounded w-20"></div>
      </td>
    </tr>
  )
}

export function TableSkeleton({ rows = 5 }: { rows?: number }) {
  return (
    <div className="rounded-md border">
      <table className="w-full">
        <thead>
          <tr className="border-b">
            <th className="p-4 text-left">
              <div className="h-4 bg-gray-200 rounded w-16"></div>
            </th>
            <th className="p-4 text-left">
              <div className="h-4 bg-gray-200 rounded w-20"></div>
            </th>
            <th className="p-4 text-left">
              <div className="h-4 bg-gray-200 rounded w-16"></div>
            </th>
            <th className="p-4 text-left">
              <div className="h-4 bg-gray-200 rounded w-12"></div>
            </th>
            <th className="p-4 text-right">
              <div className="h-4 bg-gray-200 rounded w-16 ml-auto"></div>
            </th>
            <th className="p-4 text-right">
              <div className="h-4 bg-gray-200 rounded w-20 ml-auto"></div>
            </th>
            <th className="p-4 text-left">
              <div className="h-4 bg-gray-200 rounded w-16"></div>
            </th>
          </tr>
        </thead>
        <tbody>
          {Array.from({ length: rows }).map((_, i) => (
            <TransactionRowSkeleton key={i} />
          ))}
        </tbody>
      </table>
    </div>
  )
}
