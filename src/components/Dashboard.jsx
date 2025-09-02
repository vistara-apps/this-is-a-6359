import React from 'react'
import { TrendingUp, Package, ShoppingCart, DollarSign } from 'lucide-react'
import MetricCard from './MetricCard'
import OrderChart from './OrderChart'
import RecentOrders from './RecentOrders'
import InventoryOverview from './InventoryOverview'

function Dashboard() {
  const metrics = [
    {
      title: 'Total Revenue',
      value: '$4,271.20',
      change: '+12.5%',
      trend: 'up',
      icon: DollarSign
    },
    {
      title: 'Orders Processed',
      value: '142',
      change: '+8.2%',
      trend: 'up',
      icon: ShoppingCart
    },
    {
      title: 'Products in Stock',
      value: '89',
      change: '-2.1%',
      trend: 'down',
      icon: Package
    },
    {
      title: 'Conversion Rate',
      value: '3.2%',
      change: '+0.4%',
      trend: 'up',
      icon: TrendingUp
    }
  ]

  return (
    <div className="space-y-lg animate-fade-in">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-semibold text-textPrimary">Dashboard</h1>
          <p className="text-textSecondary mt-1">Welcome back! Here's what's happening with your TikTok Shop.</p>
        </div>
        <button className="btn-primary">
          Sync Now
        </button>
      </div>

      {/* Metrics Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-lg">
        {metrics.map((metric, index) => (
          <MetricCard key={index} {...metric} />
        ))}
      </div>

      {/* Charts and Tables Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-lg">
        {/* Order Chart */}
        <div className="lg:col-span-2">
          <OrderChart />
        </div>
        
        {/* Inventory Overview */}
        <div>
          <InventoryOverview />
        </div>
      </div>

      {/* Recent Orders */}
      <RecentOrders />
    </div>
  )
}

export default Dashboard