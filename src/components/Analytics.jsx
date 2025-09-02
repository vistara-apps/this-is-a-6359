import React from 'react'
import { BarChart, Bar, LineChart, Line, XAxis, YAxis, CartesianGrid, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts'

const revenueData = [
  { month: 'Jan', revenue: 3200 },
  { month: 'Feb', revenue: 4100 },
  { month: 'Mar', revenue: 3800 },
  { month: 'Apr', revenue: 4500 },
  { month: 'May', revenue: 5200 },
  { month: 'Jun', revenue: 4800 },
]

const productData = [
  { name: 'Wireless Earbuds', value: 35, color: 'hsl(270 70% 50%)' },
  { name: 'Smart Watch', value: 28, color: 'hsl(240 70% 50%)' },
  { name: 'Phone Cases', value: 22, color: 'hsl(210 70% 50%)' },
  { name: 'Speakers', value: 15, color: 'hsl(180 70% 50%)' },
]

function Analytics() {
  return (
    <div className="space-y-lg animate-fade-in">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-semibold text-textPrimary">Analytics</h1>
          <p className="text-textSecondary mt-1">Detailed insights into your TikTok Shop performance</p>
        </div>
        <select className="bg-surfaceLight border border-border rounded-lg px-4 py-2 text-textPrimary">
          <option>Last 6 months</option>
          <option>Last 3 months</option>
          <option>Last month</option>
        </select>
      </div>

      {/* Revenue Chart */}
      <div className="card p-lg">
        <div className="mb-lg">
          <h3 className="text-xl font-semibold text-textPrimary mb-2">Revenue Trends</h3>
          <p className="text-sm text-textSecondary">Monthly revenue over time</p>
        </div>
        <div className="h-80">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={revenueData}>
              <CartesianGrid strokeDasharray="3 3" stroke="hsl(240 10% 20%)" />
              <XAxis 
                dataKey="month" 
                stroke="hsl(240 10% 60%)"
                fontSize={12}
              />
              <YAxis 
                stroke="hsl(240 10% 60%)"
                fontSize={12}
              />
              <Line 
                type="monotone" 
                dataKey="revenue" 
                stroke="hsl(270 70% 50%)"
                strokeWidth={3}
                dot={{ fill: 'hsl(270 70% 50%)', strokeWidth: 2, r: 6 }}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Analytics Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-lg">
        {/* Top Products */}
        <div className="card p-lg">
          <div className="mb-lg">
            <h3 className="text-xl font-semibold text-textPrimary mb-2">Top Products</h3>
            <p className="text-sm text-textSecondary">Sales distribution by product</p>
          </div>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={productData}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={100}
                  dataKey="value"
                >
                  {productData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
              </PieChart>
            </ResponsiveContainer>
          </div>
          <div className="grid grid-cols-2 gap-4 mt-4">
            {productData.map((item, index) => (
              <div key={index} className="flex items-center gap-3">
                <div 
                  className="w-3 h-3 rounded-full"
                  style={{ backgroundColor: item.color }}
                ></div>
                <div>
                  <p className="text-sm font-medium text-textPrimary">{item.name}</p>
                  <p className="text-xs text-textSecondary">{item.value}%</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Performance Metrics */}
        <div className="card p-lg">
          <div className="mb-lg">
            <h3 className="text-xl font-semibold text-textPrimary mb-2">Performance Metrics</h3>
            <p className="text-sm text-textSecondary">Key performance indicators</p>
          </div>
          <div className="space-y-6">
            <div>
              <div className="flex justify-between items-center mb-2">
                <span className="text-sm font-medium text-textPrimary">Order Fulfillment Rate</span>
                <span className="text-sm font-semibold text-success">98.5%</span>
              </div>
              <div className="w-full bg-border rounded-full h-2">
                <div className="bg-success h-2 rounded-full" style={{ width: '98.5%' }}></div>
              </div>
            </div>
            <div>
              <div className="flex justify-between items-center mb-2">
                <span className="text-sm font-medium text-textPrimary">Average Processing Time</span>
                <span className="text-sm font-semibold text-textPrimary">2.3 hours</span>
              </div>
              <div className="w-full bg-border rounded-full h-2">
                <div className="bg-accent h-2 rounded-full" style={{ width: '76%' }}></div>
              </div>
            </div>
            <div>
              <div className="flex justify-between items-center mb-2">
                <span className="text-sm font-medium text-textPrimary">Customer Satisfaction</span>
                <span className="text-sm font-semibold text-success">4.8/5</span>
              </div>
              <div className="w-full bg-border rounded-full h-2">
                <div className="bg-success h-2 rounded-full" style={{ width: '96%' }}></div>
              </div>
            </div>
            <div>
              <div className="flex justify-between items-center mb-2">
                <span className="text-sm font-medium text-textPrimary">Automation Efficiency</span>
                <span className="text-sm font-semibold text-accent">94.2%</span>
              </div>
              <div className="w-full bg-border rounded-full h-2">
                <div className="bg-accent h-2 rounded-full" style={{ width: '94.2%' }}></div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Insights */}
      <div className="card p-lg">
        <h3 className="text-xl font-semibold text-textPrimary mb-4">AI Insights</h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="p-4 bg-success/10 border border-success/20 rounded-lg">
            <h4 className="text-sm font-medium text-success mb-2">Opportunity</h4>
            <p className="text-sm text-textPrimary">Wireless Earbuds are trending up 23% this week. Consider increasing inventory.</p>
          </div>
          <div className="p-4 bg-warning/10 border border-warning/20 rounded-lg">
            <h4 className="text-sm font-medium text-warning mb-2">Alert</h4>
            <p className="text-sm text-textPrimary">Phone Case inventory is critically low. Restock recommended within 2 days.</p>
          </div>
          <div className="p-4 bg-accent/10 border border-accent/20 rounded-lg">
            <h4 className="text-sm font-medium text-accent mb-2">Insight</h4>
            <p className="text-sm text-textPrimary">Your automation saved an estimated 15 hours this week compared to manual processing.</p>
          </div>
        </div>
      </div>
    </div>
  )
}

export default Analytics