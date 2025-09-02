import React from 'react'
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, ResponsiveContainer } from 'recharts'

const data = [
  { name: 'Mon', orders: 12 },
  { name: 'Tue', orders: 19 },
  { name: 'Wed', orders: 8 },
  { name: 'Thu', orders: 25 },
  { name: 'Fri', orders: 32 },
  { name: 'Sat', orders: 45 },
  { name: 'Sun', orders: 28 },
]

function OrderChart() {
  return (
    <div className="card p-lg">
      <div className="flex items-center justify-between mb-lg">
        <div>
          <h3 className="text-xl font-semibold text-textPrimary">Order Volume</h3>
          <p className="text-sm text-textSecondary">Last 7 days</p>
        </div>
        <select className="bg-surfaceLight border border-border rounded-md px-3 py-1 text-sm text-textPrimary">
          <option>Last 7 days</option>
          <option>Last 30 days</option>
          <option>Last 90 days</option>
        </select>
      </div>
      
      <div className="h-64">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={data}>
            <CartesianGrid strokeDasharray="3 3" stroke="hsl(240 10% 20%)" />
            <XAxis 
              dataKey="name" 
              stroke="hsl(240 10% 60%)"
              fontSize={12}
            />
            <YAxis 
              stroke="hsl(240 10% 60%)"
              fontSize={12}
            />
            <Bar 
              dataKey="orders" 
              fill="url(#gradient)"
              radius={[4, 4, 0, 0]}
            />
            <defs>
              <linearGradient id="gradient" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="hsl(270 70% 50%)" />
                <stop offset="100%" stopColor="hsl(240 70% 50%)" />
              </linearGradient>
            </defs>
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  )
}

export default OrderChart