import React from 'react'
import { 
  LayoutDashboard, 
  ShoppingCart, 
  Package, 
  BarChart3, 
  Settings,
  Store,
  Zap
} from 'lucide-react'

const navItems = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { id: 'orders', label: 'Orders', icon: ShoppingCart },
  { id: 'inventory', label: 'Inventory', icon: Package },
  { id: 'analytics', label: 'Analytics', icon: BarChart3 },
  { id: 'settings', label: 'Settings', icon: Settings },
]

function Sidebar({ activeTab, setActiveTab }) {
  return (
    <div className="w-64 bg-surface border-r border-border p-lg flex flex-col">
      {/* Logo */}
      <div className="flex items-center gap-3 mb-xl">
        <div className="w-10 h-10 bg-gradient-to-br from-accent to-primary rounded-lg flex items-center justify-center">
          <Store className="w-6 h-6 text-white" />
        </div>
        <div>
          <h1 className="text-lg font-semibold text-textPrimary">TikTok Shop</h1>
          <p className="text-sm text-textSecondary">Autopilot</p>
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex-1">
        <ul className="space-y-2">
          {navItems.map((item) => {
            const Icon = item.icon
            return (
              <li key={item.id}>
                <button
                  onClick={() => setActiveTab(item.id)}
                  className={`w-full flex items-center gap-3 px-3 py-2 rounded-md text-left transition-all duration-200 ${
                    activeTab === item.id
                      ? 'bg-accent/20 text-accent border border-accent/30'
                      : 'text-textSecondary hover:text-textPrimary hover:bg-surfaceLight'
                  }`}
                >
                  <Icon className="w-5 h-5" />
                  {item.label}
                </button>
              </li>
            )
          })}
        </ul>
      </nav>

      {/* Upgrade Banner */}
      <div className="gradient-bg p-4 rounded-lg border border-accent/30">
        <div className="flex items-center gap-2 mb-2">
          <Zap className="w-5 h-5 text-accent" />
          <span className="text-sm font-medium text-textPrimary">Upgrade Plan</span>
        </div>
        <p className="text-xs text-textSecondary mb-3">
          Process unlimited orders with our Pro plan
        </p>
        <button className="btn-primary w-full text-sm">
          Upgrade Now
        </button>
      </div>
    </div>
  )
}

export default Sidebar