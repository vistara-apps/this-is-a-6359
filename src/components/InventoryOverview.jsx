import React from 'react'
import { AlertTriangle, TrendingDown, TrendingUp } from 'lucide-react'

const inventory = [
  {
    name: 'Wireless Earbuds Pro',
    stock: 15,
    status: 'low',
    trend: 'down'
  },
  {
    name: 'Smart Watch Series 5',
    stock: 45,
    status: 'good',
    trend: 'up'
  },
  {
    name: 'Phone Case Premium',
    stock: 3,
    status: 'critical',
    trend: 'down'
  },
  {
    name: 'Bluetooth Speaker',
    stock: 28,
    status: 'good',
    trend: 'up'
  },
]

const statusConfig = {
  critical: { color: 'text-error', bg: 'bg-error/20' },
  low: { color: 'text-warning', bg: 'bg-warning/20' },
  good: { color: 'text-success', bg: 'bg-success/20' },
}

function InventoryOverview() {
  return (
    <div className="card p-lg">
      <div className="flex items-center justify-between mb-lg">
        <div>
          <h3 className="text-xl font-semibold text-textPrimary">Inventory</h3>
          <p className="text-sm text-textSecondary">Stock levels</p>
        </div>
        <AlertTriangle className="w-5 h-5 text-warning" />
      </div>

      <div className="space-y-4">
        {inventory.map((item, index) => (
          <div key={index} className="flex items-center justify-between p-3 bg-surfaceLight rounded-lg">
            <div className="flex-1">
              <h4 className="text-sm font-medium text-textPrimary mb-1">{item.name}</h4>
              <div className="flex items-center gap-2">
                <span className={`text-xs px-2 py-1 rounded-full ${statusConfig[item.status].bg} ${statusConfig[item.status].color}`}>
                  {item.stock} in stock
                </span>
                {item.trend === 'up' ? (
                  <TrendingUp className="w-3 h-3 text-success" />
                ) : (
                  <TrendingDown className="w-3 h-3 text-error" />
                )}
              </div>
            </div>
          </div>
        ))}
      </div>

      <button className="w-full mt-4 text-accent hover:text-accent/80 text-sm font-medium py-2">
        Manage Inventory
      </button>
    </div>
  )
}

export default InventoryOverview