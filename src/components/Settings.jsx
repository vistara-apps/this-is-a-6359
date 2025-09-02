import React, { useState } from 'react'
import { 
  User, 
  Store, 
  Bell, 
  CreditCard, 
  Shield, 
  Truck, 
  Zap,
  ExternalLink,
  Check 
} from 'lucide-react'

function Settings() {
  const [activeSection, setActiveSection] = useState('account')

  const sections = [
    { id: 'account', label: 'Account', icon: User },
    { id: 'tiktok', label: 'TikTok Shop', icon: Store },
    { id: 'notifications', label: 'Notifications', icon: Bell },
    { id: 'billing', label: 'Billing', icon: CreditCard },
    { id: 'shipping', label: 'Shipping', icon: Truck },
    { id: 'security', label: 'Security', icon: Shield },
  ]

  const renderSection = () => {
    switch (activeSection) {
      case 'account':
        return <AccountSettings />
      case 'tiktok':
        return <TikTokSettings />
      case 'notifications':
        return <NotificationSettings />
      case 'billing':
        return <BillingSettings />
      case 'shipping':
        return <ShippingSettings />
      case 'security':
        return <SecuritySettings />
      default:
        return <AccountSettings />
    }
  }

  return (
    <div className="space-y-lg animate-fade-in">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-semibold text-textPrimary">Settings</h1>
        <p className="text-textSecondary mt-1">Manage your account and automation preferences</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-lg">
        {/* Sidebar */}
        <div className="card p-lg">
          <nav className="space-y-2">
            {sections.map((section) => {
              const Icon = section.icon
              return (
                <button
                  key={section.id}
                  onClick={() => setActiveSection(section.id)}
                  className={`w-full flex items-center gap-3 px-3 py-2 rounded-lg text-left transition-all ${
                    activeSection === section.id
                      ? 'bg-accent/20 text-accent border border-accent/30'
                      : 'text-textSecondary hover:text-textPrimary hover:bg-surfaceLight'
                  }`}
                >
                  <Icon className="w-5 h-5" />
                  {section.label}
                </button>
              )
            })}
          </nav>
        </div>

        {/* Content */}
        <div className="lg:col-span-3">
          {renderSection()}
        </div>
      </div>
    </div>
  )
}

function AccountSettings() {
  return (
    <div className="card p-lg">
      <h3 className="text-xl font-semibold text-textPrimary mb-lg">Account Settings</h3>
      <div className="space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-textPrimary mb-2">First Name</label>
            <input
              type="text"
              defaultValue="John"
              className="w-full px-3 py-2 bg-surfaceLight border border-border rounded-lg text-textPrimary focus:outline-none focus:ring-2 focus:ring-accent"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-textPrimary mb-2">Last Name</label>
            <input
              type="text"
              defaultValue="Doe"
              className="w-full px-3 py-2 bg-surfaceLight border border-border rounded-lg text-textPrimary focus:outline-none focus:ring-2 focus:ring-accent"
            />
          </div>
        </div>
        <div>
          <label className="block text-sm font-medium text-textPrimary mb-2">Email Address</label>
          <input
            type="email"
            defaultValue="john.doe@example.com"
            className="w-full px-3 py-2 bg-surfaceLight border border-border rounded-lg text-textPrimary focus:outline-none focus:ring-2 focus:ring-accent"
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-textPrimary mb-2">Time Zone</label>
          <select className="w-full px-3 py-2 bg-surfaceLight border border-border rounded-lg text-textPrimary focus:outline-none focus:ring-2 focus:ring-accent">
            <option>UTC-8 (Pacific Time)</option>
            <option>UTC-5 (Eastern Time)</option>
            <option>UTC+0 (Greenwich Mean Time)</option>
          </select>
        </div>
        <button className="btn-primary">Save Changes</button>
      </div>
    </div>
  )
}

function TikTokSettings() {
  return (
    <div className="space-y-lg">
      <div className="card p-lg">
        <h3 className="text-xl font-semibold text-textPrimary mb-lg">TikTok Shop Connection</h3>
        <div className="flex items-center justify-between p-4 bg-success/10 border border-success/20 rounded-lg mb-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-success/20 rounded-lg flex items-center justify-center">
              <Check className="w-6 h-6 text-success" />
            </div>
            <div>
              <h4 className="text-sm font-medium text-textPrimary">Connected to TikTok Shop</h4>
              <p className="text-xs text-textSecondary">Last synced: 2 minutes ago</p>
            </div>
          </div>
          <button className="text-sm text-accent hover:text-accent/80">Disconnect</button>
        </div>
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h4 className="text-sm font-medium text-textPrimary">Auto-sync orders</h4>
              <p className="text-xs text-textSecondary">Automatically import new orders every 5 minutes</p>
            </div>
            <label className="relative inline-flex items-center cursor-pointer">
              <input type="checkbox" className="sr-only peer" defaultChecked />
              <div className="w-11 h-6 bg-border peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-accent"></div>
            </label>
          </div>
          <div className="flex items-center justify-between">
            <div>
              <h4 className="text-sm font-medium text-textPrimary">Auto-update tracking</h4>
              <p className="text-xs text-textSecondary">Sync shipping tracking back to TikTok Shop</p>
            </div>
            <label className="relative inline-flex items-center cursor-pointer">
              <input type="checkbox" className="sr-only peer" defaultChecked />
              <div className="w-11 h-6 bg-border peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-accent"></div>
            </label>
          </div>
        </div>
      </div>
    </div>
  )
}

function NotificationSettings() {
  return (
    <div className="card p-lg">
      <h3 className="text-xl font-semibold text-textPrimary mb-lg">Notification Preferences</h3>
      <div className="space-y-6">
        <div>
          <h4 className="text-sm font-semibold text-textPrimary mb-4">Email Notifications</h4>
          <div className="space-y-3">
            {[
              { label: 'New orders', desc: 'Get notified when new orders are received' },
              { label: 'Low inventory', desc: 'Alert when products are running low' },
              { label: 'Automation failures', desc: 'Notify when automation processes fail' },
              { label: 'Weekly reports', desc: 'Receive weekly performance summaries' },
            ].map((item, index) => (
              <div key={index} className="flex items-center justify-between">
                <div>
                  <h5 className="text-sm font-medium text-textPrimary">{item.label}</h5>
                  <p className="text-xs text-textSecondary">{item.desc}</p>
                </div>
                <label className="relative inline-flex items-center cursor-pointer">
                  <input type="checkbox" className="sr-only peer" defaultChecked />
                  <div className="w-11 h-6 bg-border peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-accent"></div>
                </label>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}

function BillingSettings() {
  return (
    <div className="space-y-lg">
      <div className="card p-lg">
        <h3 className="text-xl font-semibold text-textPrimary mb-lg">Current Plan</h3>
        <div className="p-4 gradient-bg border border-accent/30 rounded-lg mb-4">
          <div className="flex items-center justify-between mb-3">
            <div>
              <h4 className="text-lg font-semibold text-textPrimary">Pro Plan</h4>
              <p className="text-sm text-textSecondary">Up to 500 orders per month</p>
            </div>
            <div className="text-right">
              <p className="text-2xl font-bold text-textPrimary">$99</p>
              <p className="text-sm text-textSecondary">/month</p>
            </div>
          </div>
          <div className="flex items-center gap-2 text-sm">
            <Zap className="w-4 h-4 text-accent" />
            <span className="text-textSecondary">142 orders processed this month</span>
          </div>
        </div>
        <div className="flex gap-3">
          <button className="btn-primary">Upgrade Plan</button>
          <button className="px-4 py-2 bg-surfaceLight border border-border rounded-lg text-textPrimary hover:bg-surface">
            Change Plan
          </button>
        </div>
      </div>

      <div className="card p-lg">
        <h3 className="text-xl font-semibold text-textPrimary mb-lg">Payment Method</h3>
        <div className="p-4 bg-surfaceLight rounded-lg mb-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-8 bg-gradient-to-r from-blue-500 to-blue-600 rounded flex items-center justify-center">
                <span className="text-white text-xs font-bold">VISA</span>
              </div>
              <div>
                <p className="text-sm font-medium text-textPrimary">•••• •••• •••• 4242</p>
                <p className="text-xs text-textSecondary">Expires 12/26</p>
              </div>
            </div>
            <button className="text-accent hover:text-accent/80 text-sm">Edit</button>
          </div>
        </div>
        <button className="text-accent hover:text-accent/80 text-sm flex items-center gap-2">
          <ExternalLink className="w-4 h-4" />
          Add Payment Method
        </button>
      </div>
    </div>
  )
}

function ShippingSettings() {
  return (
    <div className="card p-lg">
      <h3 className="text-xl font-semibold text-textPrimary mb-lg">Shipping Integration</h3>
      <div className="space-y-6">
        <div>
          <label className="block text-sm font-medium text-textPrimary mb-2">Default Shipping Provider</label>
          <select className="w-full px-3 py-2 bg-surfaceLight border border-border rounded-lg text-textPrimary focus:outline-none focus:ring-2 focus:ring-accent">
            <option>Shippo</option>
            <option>EasyPost</option>
            <option>Pirate Ship</option>
            <option>Direct USPS</option>
          </select>
        </div>
        <div>
          <label className="block text-sm font-medium text-textPrimary mb-2">Default Service Level</label>
          <select className="w-full px-3 py-2 bg-surfaceLight border border-border rounded-lg text-textPrimary focus:outline-none focus:ring-2 focus:ring-accent">
            <option>USPS Ground Advantage</option>
            <option>USPS Priority Mail</option>
            <option>UPS Ground</option>
            <option>FedEx Ground</option>
          </select>
        </div>
        <div>
          <h4 className="text-sm font-semibold text-textPrimary mb-4">Automation Settings</h4>
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <div>
                <h5 className="text-sm font-medium text-textPrimary">Auto-generate labels</h5>
                <p className="text-xs text-textSecondary">Automatically create shipping labels for new orders</p>
              </div>
              <label className="relative inline-flex items-center cursor-pointer">
                <input type="checkbox" className="sr-only peer" defaultChecked />
                <div className="w-11 h-6 bg-border peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-accent"></div>
              </label>
            </div>
          </div>
        </div>
        <button className="btn-primary">Save Settings</button>
      </div>
    </div>
  )
}

function SecuritySettings() {
  return (
    <div className="card p-lg">
      <h3 className="text-xl font-semibold text-textPrimary mb-lg">Security & Privacy</h3>
      <div className="space-y-6">
        <div>
          <h4 className="text-sm font-semibold text-textPrimary mb-4">Password</h4>
          <button className="px-4 py-2 bg-surfaceLight border border-border rounded-lg text-textPrimary hover:bg-surface">
            Change Password
          </button>
        </div>
        <div>
          <h4 className="text-sm font-semibold text-textPrimary mb-4">Two-Factor Authentication</h4>
          <div className="flex items-center justify-between p-4 bg-surfaceLight rounded-lg">
            <div>
              <p className="text-sm font-medium text-textPrimary">Enable 2FA</p>
              <p className="text-xs text-textSecondary">Add an extra layer of security to your account</p>
            </div>
            <button className="btn-primary">Enable</button>
          </div>
        </div>
        <div>
          <h4 className="text-sm font-semibold text-textPrimary mb-4">API Access</h4>
          <div className="p-4 bg-surfaceLight rounded-lg">
            <div className="flex items-center justify-between mb-3">
              <p className="text-sm font-medium text-textPrimary">API Key</p>
              <button className="text-accent hover:text-accent/80 text-sm">Regenerate</button>
            </div>
            <code className="text-xs text-textSecondary bg-surface px-2 py-1 rounded">
              tsa_sk_1234567890abcdef...
            </code>
          </div>
        </div>
      </div>
    </div>
  )
}

export default Settings