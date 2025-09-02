import React from 'react'
import { Outlet, useLocation } from 'react-router-dom'
import Sidebar from '../Sidebar'

function AppLayout() {
  const location = useLocation()
  
  // Extract the active tab from the current path
  const getActiveTab = () => {
    const path = location.pathname.split('/')[1] || 'dashboard'
    return path
  }
  
  return (
    <div className="min-h-screen bg-bg flex">
      <Sidebar activeTab={getActiveTab()} />
      <main className="flex-1 p-lg overflow-auto">
        <div className="max-w-7xl mx-auto">
          <Outlet />
        </div>
      </main>
    </div>
  )
}

export default AppLayout

