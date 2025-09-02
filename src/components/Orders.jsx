import React, { useState } from 'react'
import { Search, Filter, Download, Plus } from 'lucide-react'
import RecentOrders from './RecentOrders'

function Orders() {
  const [searchTerm, setSearchTerm] = useState('')
  const [filterStatus, setFilterStatus] = useState('all')

  return (
    <div className="space-y-lg animate-fade-in">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-semibold text-textPrimary">Orders</h1>
          <p className="text-textSecondary mt-1">Manage all your TikTok Shop orders</p>
        </div>
        <div className="flex gap-3">
          <button className="flex items-center gap-2 px-4 py-2 bg-surfaceLight border border-border rounded-lg text-textPrimary hover:bg-surface">
            <Download className="w-4 h-4" />
            Export
          </button>
          <button className="btn-primary flex items-center gap-2">
            <Plus className="w-4 h-4" />
            Manual Order
          </button>
        </div>
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-4">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-textSecondary" />
          <input
            type="text"
            placeholder="Search orders..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-10 pr-4 py-2 bg-surfaceLight border border-border rounded-lg text-textPrimary placeholder-textSecondary focus:outline-none focus:ring-2 focus:ring-accent"
          />
        </div>
        <div className="flex gap-3">
          <select
            value={filterStatus}
            onChange={(e) => setFilterStatus(e.target.value)}
            className="px-4 py-2 bg-surfaceLight border border-border rounded-lg text-textPrimary focus:outline-none focus:ring-2 focus:ring-accent"
          >
            <option value="all">All Status</option>
            <option value="pending">Pending</option>
            <option value="processing">Processing</option>
            <option value="shipped">Shipped</option>
            <option value="delivered">Delivered</option>
          </select>
          <button className="flex items-center gap-2 px-4 py-2 bg-surfaceLight border border-border rounded-lg text-textPrimary hover:bg-surface">
            <Filter className="w-4 h-4" />
            Filter
          </button>
        </div>
      </div>

      {/* Orders Table */}
      <RecentOrders />

      {/* Automation Status */}
      <div className="card p-lg">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-semibold text-textPrimary">Automation Status</h3>
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 bg-success rounded-full"></div>
            <span className="text-sm text-success">Active</span>
          </div>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="p-4 bg-surfaceLight rounded-lg">
            <h4 className="text-sm font-medium text-textPrimary mb-2">Order Capture</h4>
            <p className="text-xs text-textSecondary">Automatically importing new orders every 5 minutes</p>
          </div>
          <div className="p-4 bg-surfaceLight rounded-lg">
            <h4 className="text-sm font-medium text-textPrimary mb-2">Shipping Labels</h4>
            <p className="text-xs text-textSecondary">Auto-generating labels for confirmed orders</p>
          </div>
          <div className="p-4 bg-surfaceLight rounded-lg">
            <h4 className="text-sm font-medium text-textPrimary mb-2">Tracking Sync</h4>
            <p className="text-xs text-textSecondary">Syncing tracking info back to TikTok Shop</p>
          </div>
        </div>
      </div>
    </div>
  )
}

export default Orders