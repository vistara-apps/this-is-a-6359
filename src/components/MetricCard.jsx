import React from 'react'

function MetricCard({ title, value, change, trend, icon: Icon }) {
  const isPositive = trend === 'up'
  
  return (
    <div className="card p-lg animate-slide-up">
      <div className="flex items-center justify-between mb-3">
        <div className="p-2 bg-accent/20 rounded-lg">
          <Icon className="w-5 h-5 text-accent" />
        </div>
        <span className={`text-sm font-medium ${
          isPositive ? 'text-success' : 'text-error'
        }`}>
          {change}
        </span>
      </div>
      <div>
        <h3 className="text-2xl font-semibold text-textPrimary mb-1">{value}</h3>
        <p className="text-sm text-textSecondary">{title}</p>
      </div>
    </div>
  )
}

export default MetricCard