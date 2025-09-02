import React, { useState } from 'react'
import { Search, Plus, AlertTriangle, Package, Edit } from 'lucide-react'

const products = [
  {
    id: 'P001',
    name: 'Wireless Earbuds Pro',
    sku: 'WEB-PRO-001',
    stock: 15,
    reserved: 3,
    price: '$89.99',
    status: 'low',
    lastUpdated: '2 hours ago'
  },
  {
    id: 'P002',
    name: 'Smart Watch Series 5',
    sku: 'SW-S5-001',
    stock: 45,
    reserved: 8,
    price: '$299.00',
    status: 'good',
    lastUpdated: '1 hour ago'
  },
  {
    id: 'P003',
    name: 'Phone Case Premium',
    sku: 'PC-PREM-001',
    stock: 3,
    reserved: 1,
    price: '$24.99',
    status: 'critical',
    lastUpdated: '30 min ago'
  },
  {
    id: 'P004',
    name: 'Bluetooth Speaker',
    sku: 'BS-001',
    stock: 28,
    reserved: 5,
    price: '$149.99',
    status: 'good',
    lastUpdated: '3 hours ago'
  },
]

const statusConfig = {
  critical: { color: 'text-error', bg: 'bg-error/20', label: 'Critical' },
  low: { color: 'text-warning', bg: 'bg-warning/20', label: 'Low Stock' },
  good: { color: 'text-success', bg: 'bg-success/20', label: 'In Stock' },
}

function Inventory() {
  const [searchTerm, setSearchTerm] = useState('')

  return (
    <div className="space-y-lg animate-fade-in">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-semibold text-textPrimary">Inventory</h1>
          <p className="text-textSecondary mt-1">Manage your product inventory and stock levels</p>
        </div>
        <button className="btn-primary flex items-center gap-2">
          <Plus className="w-4 h-4" />
          Add Product
        </button>
      </div>

      {/* Search and Alerts */}
      <div className="flex flex-col sm:flex-row gap-4">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-textSecondary" />
          <input
            type="text"
            placeholder="Search products..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-10 pr-4 py-2 bg-surfaceLight border border-border rounded-lg text-textPrimary placeholder-textSecondary focus:outline-none focus:ring-2 focus:ring-accent"
          />
        </div>
        <div className="flex items-center gap-2 px-4 py-2 bg-warning/20 border border-warning/30 rounded-lg">
          <AlertTriangle className="w-4 h-4 text-warning" />
          <span className="text-sm text-warning">2 items low in stock</span>
        </div>
      </div>

      {/* Inventory Table */}
      <div className="card p-lg">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-border">
                <th className="text-left text-sm font-medium text-textSecondary pb-3">Product</th>
                <th className="text-left text-sm font-medium text-textSecondary pb-3">SKU</th>
                <th className="text-left text-sm font-medium text-textSecondary pb-3">Stock</th>
                <th className="text-left text-sm font-medium text-textSecondary pb-3">Reserved</th>
                <th className="text-left text-sm font-medium text-textSecondary pb-3">Price</th>
                <th className="text-left text-sm font-medium text-textSecondary pb-3">Status</th>
                <th className="text-left text-sm font-medium text-textSecondary pb-3">Last Updated</th>
                <th className="text-left text-sm font-medium text-textSecondary pb-3">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {products.map((product) => (
                <tr key={product.id} className="hover:bg-surfaceLight/50">
                  <td className="py-4">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 bg-surfaceLight rounded-lg flex items-center justify-center">
                        <Package className="w-5 h-5 text-textSecondary" />
                      </div>
                      <div>
                        <p className="text-sm font-medium text-textPrimary">{product.name}</p>
                        <p className="text-xs text-textSecondary">ID: {product.id}</p>
                      </div>
                    </div>
                  </td>
                  <td className="py-4 text-sm text-textSecondary">{product.sku}</td>
                  <td className="py-4 text-sm font-medium text-textPrimary">{product.stock}</td>
                  <td className="py-4 text-sm text-textSecondary">{product.reserved}</td>
                  <td className="py-4 text-sm font-medium text-textPrimary">{product.price}</td>
                  <td className="py-4">
                    <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${statusConfig[product.status].bg} ${statusConfig[product.status].color}`}>
                      {statusConfig[product.status].label}
                    </span>
                  </td>
                  <td className="py-4 text-sm text-textSecondary">{product.lastUpdated}</td>
                  <td className="py-4">
                    <button className="text-accent hover:text-accent/80">
                      <Edit className="w-4 h-4" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Sync Settings */}
      <div className="card p-lg">
        <h3 className="text-lg font-semibold text-textPrimary mb-4">Inventory Sync Settings</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="p-4 bg-surfaceLight rounded-lg">
            <div className="flex items-center justify-between mb-2">
              <h4 className="text-sm font-medium text-textPrimary">Auto-sync with TikTok Shop</h4>
              <label className="relative inline-flex items-center cursor-pointer">
                <input type="checkbox" className="sr-only peer" defaultChecked />
                <div className="w-11 h-6 bg-border peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-accent"></div>
              </label>
            </div>
            <p className="text-xs text-textSecondary">Automatically update inventory levels on TikTok Shop when stock changes</p>
          </div>
          <div className="p-4 bg-surfaceLight rounded-lg">
            <div className="flex items-center justify-between mb-2">
              <h4 className="text-sm font-medium text-textPrimary">Low stock alerts</h4>
              <label className="relative inline-flex items-center cursor-pointer">
                <input type="checkbox" className="sr-only peer" defaultChecked />
                <div className="w-11 h-6 bg-border peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-accent"></div>
              </label>
            </div>
            <p className="text-xs text-textSecondary">Get notified when products are running low in stock</p>
          </div>
        </div>
      </div>
    </div>
  )
}

export default Inventory