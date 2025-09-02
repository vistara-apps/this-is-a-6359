import React from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { 
  LayoutDashboard, 
  ShoppingCart, 
  Package, 
  BarChart3, 
  Settings,
  Store,
  Zap,
  LogOut
} from 'lucide-react'
import { useAuth } from '../lib/auth/useAuth'

const navItems = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard, path: '/' },
  { id: 'orders', label: 'Orders', icon: ShoppingCart, path: '/orders' },
  { id: 'inventory', label: 'Inventory', icon: Package, path: '/inventory' },
  { id: 'analytics', label: 'Analytics', icon: BarChart3, path: '/analytics' },
  { id: 'settings', label: 'Settings', icon: Settings, path: '/settings' },
]

function Sidebar({ activeTab }) {
  const { user, signOut } = useAuth()
  const navigate = useNavigate()
  
  const handleUpgradeClick = () => {
    navigate('/settings/billing')
  }
  
  return (
    <div className="w-64 bg-surface border-r border-border p-lg flex flex-col h-screen sticky top-0">
      {/* Logo */}
      <div className="flex items-center gap-3 mb-xl">
        <Link to="/" className="flex items-center gap-3">
          <div className="w-10 h-10 bg-gradient-to-br from-accent to-primary rounded-lg flex items-center justify-center">
            <Store className="w-6 h-6 text-white" />
          </div>
          <div>
            <h1 className="text-lg font-semibold text-textPrimary">TikTok Shop</h1>
            <p className="text-sm text-textSecondary">Autopilot</p>
          </div>
        </Link>
      </div>

      {/* Navigation */}
      <nav className="flex-1">
        <ul className="space-y-2">
          {navItems.map((item) => {
            const Icon = item.icon
            return (
              <li key={item.id}>
                <Link
                  to={item.path}
                  className={`w-full flex items-center gap-3 px-3 py-2 rounded-md text-left transition-all duration-200 ${
                    activeTab === item.id
                      ? 'bg-accent/20 text-accent border border-accent/30'
                      : 'text-textSecondary hover:text-textPrimary hover:bg-surfaceLight'
                  }`}
                >
                  <Icon className="w-5 h-5" />
                  {item.label}
                </Link>
              </li>
            )
          })}
        </ul>
      </nav>
      
      {/* User Profile */}
      {user && (
        <div className="border-t border-border pt-3 mb-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-full bg-accent/20 flex items-center justify-center">
                {user.email && (
                  <span className="text-sm font-medium text-accent">
                    {user.email.charAt(0).toUpperCase()}
                  </span>
                )}
              </div>
              <div className="overflow-hidden">
                <p className="text-sm font-medium text-textPrimary truncate max-w-[120px]">
                  {user.email}
                </p>
                <p className="text-xs text-textSecondary">
                  {user.subscription_tier || 'Free Plan'}
                </p>
              </div>
            </div>
            <button 
              onClick={signOut}
              className="text-textSecondary hover:text-error p-1 rounded-md hover:bg-error/10 transition-colors"
              aria-label="Sign out"
            >
              <LogOut size={16} />
            </button>
          </div>
        </div>
      )}

      {/* Upgrade Banner */}
      <div className="gradient-bg p-4 rounded-lg border border-accent/30">
        <div className="flex items-center gap-2 mb-2">
          <Zap className="w-5 h-5 text-accent" />
          <span className="text-sm font-medium text-textPrimary">Upgrade Plan</span>
        </div>
        <p className="text-xs text-textSecondary mb-3">
          Process unlimited orders with our Pro plan
        </p>
        <button 
          className="btn-primary w-full text-sm"
          onClick={handleUpgradeClick}
        >
          Upgrade Now
        </button>
      </div>
    </div>
  )
}

export default Sidebar
