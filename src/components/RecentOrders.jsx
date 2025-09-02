import React from 'react'
import { Eye, Truck, Package } from 'lucide-react'

const orders = [
  {
    id: 'TT-001',
    customer: 'Sarah Johnson',
    product: 'Wireless Earbuds Pro',
    amount: '$89.99',
    status: 'shipped',
    date: '2 hours ago'
  },
  {
    id: 'TT-002',
    customer: 'Mike Chen',
    product: 'Smart Watch Series 5',
    amount: '$299.00',
    status: 'processing',
    date: '4 hours ago'
  },
  {
    id: 'TT-003',
    customer: 'Emma Wilson',
    product: 'Phone Case Premium',
    amount: '$24.99',
    status: 'pending',
    date: '6 hours ago'
  },
  {
    id: 'TT-004',
    customer: 'David Kim',
    product: 'Bluetooth Speaker',
    amount: '$149.99',
    status: 'shipped',
    date: '8 hours ago'
  },
]

const statusConfig = {
  shipped: { color: 'text-success', bg: 'bg-success/20', icon: Truck },
  processing: { color: 'text-warning', bg: 'bg-warning/20', icon: Package },
  pending: { color: 'text-textSecondary', bg: 'bg-textSecondary/20', icon: Package },
}

function RecentOrders() {
  return (
    <div className="card p-lg">
      <div className="flex items-center justify-between mb-lg">
        <div>
          <h3 className="text-xl font-semibold text-textPrimary">Recent Orders</h3>
          <p className="text-sm text-textSecondary">Latest TikTok Shop orders</p>
        </div>
        <button className="text-accent hover:text-accent/80 text-sm font-medium">
          View All
        </button>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full">
          <thead>
            <tr className="border-b border-border">
              <th className="text-left text-sm font-medium text-textSecondary pb-3">Order ID</th>
              <th className="text-left text-sm font-medium text-textSecondary pb-3">Customer</th>
              <th className="text-left text-sm font-medium text-textSecondary pb-3">Product</th>
              <th className="text-left text-sm font-medium text-textSecondary pb-3">Amount</th>
              <th className="text-left text-sm font-medium text-textSecondary pb-3">Status</th>
              <th className="text-left text-sm font-medium text-textSecondary pb-3">Date</th>
              <th className="text-left text-sm font-medium text-textSecondary pb-3">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {orders.map((order) => {
              const StatusIcon = statusConfig[order.status].icon
              return (
                <tr key={order.id} className="hover:bg-surfaceLight/50">
                  <td className="py-4 text-sm font-medium text-textPrimary">{order.id}</td>
                  <td className="py-4 text-sm text-textPrimary">{order.customer}</td>
                  <td className="py-4 text-sm text-textSecondary">{order.product}</td>
                  <td className="py-4 text-sm font-medium text-textPrimary">{order.amount}</td>
                  <td className="py-4">
                    <div className={`inline-flex items-center gap-2 px-2 py-1 rounded-full text-xs font-medium ${statusConfig[order.status].bg} ${statusConfig[order.status].color}`}>
                      <StatusIcon className="w-3 h-3" />
                      {order.status}
                    </div>
                  </td>
                  <td className="py-4 text-sm text-textSecondary">{order.date}</td>
                  <td className="py-4">
                    <button className="text-accent hover:text-accent/80">
                      <Eye className="w-4 h-4" />
                    </button>
                  </td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>
    </div>
  )
}

export default RecentOrders