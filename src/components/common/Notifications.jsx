import React, { useState, useEffect } from 'react'
import { Bell, X, Check, AlertCircle, Info } from 'lucide-react'
import { useAuth } from '../../lib/auth/useAuth'
import {
  getUserNotifications,
  markNotificationAsRead,
  markAllNotificationsAsRead,
  subscribeToNotifications,
  NotificationType,
} from '../../lib/utils/notificationSystem'

function Notifications() {
  const { user } = useAuth()
  const [notifications, setNotifications] = useState([])
  const [unreadCount, setUnreadCount] = useState(0)
  const [isOpen, setIsOpen] = useState(false)
  const [isLoading, setIsLoading] = useState(false)

  // Fetch notifications
  useEffect(() => {
    if (!user) return

    async function fetchNotifications() {
      setIsLoading(true)
      try {
        const notificationsData = await getUserNotifications(user.id, { limit: 10 })
        setNotifications(notificationsData)
        setUnreadCount(notificationsData.filter((n) => !n.read).length)
      } catch (error) {
        console.error('Error fetching notifications:', error)
      } finally {
        setIsLoading(false)
      }
    }

    fetchNotifications()

    // Subscribe to real-time notifications
    const subscription = subscribeToNotifications(user.id, (newNotification) => {
      setNotifications((prev) => [newNotification, ...prev].slice(0, 10))
      setUnreadCount((prev) => prev + 1)
    })

    return () => {
      subscription.unsubscribe()
    }
  }, [user])

  // Handle marking a notification as read
  const handleMarkAsRead = async (notificationId) => {
    try {
      await markNotificationAsRead(notificationId)
      setNotifications((prev) =>
        prev.map((n) => (n.id === notificationId ? { ...n, read: true } : n))
      )
      setUnreadCount((prev) => Math.max(0, prev - 1))
    } catch (error) {
      console.error('Error marking notification as read:', error)
    }
  }

  // Handle marking all notifications as read
  const handleMarkAllAsRead = async () => {
    try {
      await markAllNotificationsAsRead(user.id)
      setNotifications((prev) => prev.map((n) => ({ ...n, read: true })))
      setUnreadCount(0)
    } catch (error) {
      console.error('Error marking all notifications as read:', error)
    }
  }

  // Get icon for notification type
  const getNotificationIcon = (type) => {
    switch (type) {
      case NotificationType.ORDER_CREATED:
      case NotificationType.ORDER_SHIPPED:
      case NotificationType.ORDER_DELIVERED:
        return <Bell className="w-5 h-5 text-accent" />
      case NotificationType.INVENTORY_LOW:
        return <AlertCircle className="w-5 h-5 text-warning" />
      case NotificationType.SUBSCRIPTION_UPDATED:
        return <Check className="w-5 h-5 text-success" />
      case NotificationType.SYSTEM:
      default:
        return <Info className="w-5 h-5 text-textSecondary" />
    }
  }

  return (
    <div className="relative">
      {/* Notification Bell */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="relative p-2 rounded-md hover:bg-surfaceLight transition-colors"
        aria-label="Notifications"
      >
        <Bell className="w-5 h-5 text-textSecondary" />
        {unreadCount > 0 && (
          <span className="absolute top-1 right-1 w-4 h-4 bg-accent text-white text-xs flex items-center justify-center rounded-full">
            {unreadCount > 9 ? '9+' : unreadCount}
          </span>
        )}
      </button>

      {/* Notifications Dropdown */}
      {isOpen && (
        <div className="absolute right-0 mt-2 w-80 bg-surface border border-border rounded-md shadow-dropdown z-50">
          <div className="flex items-center justify-between p-3 border-b border-border">
            <h3 className="text-sm font-medium text-textPrimary">Notifications</h3>
            <div className="flex items-center gap-2">
              <button
                onClick={handleMarkAllAsRead}
                className="text-xs text-accent hover:text-accent/80"
                disabled={unreadCount === 0}
              >
                Mark all as read
              </button>
              <button
                onClick={() => setIsOpen(false)}
                className="text-textSecondary hover:text-textPrimary"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>

          <div className="max-h-80 overflow-y-auto">
            {isLoading ? (
              <div className="flex items-center justify-center p-4">
                <div className="w-5 h-5 border-2 border-accent border-t-transparent rounded-full animate-spin"></div>
              </div>
            ) : notifications.length === 0 ? (
              <div className="p-4 text-center text-textSecondary text-sm">
                No notifications yet
              </div>
            ) : (
              <ul>
                {notifications.map((notification) => (
                  <li
                    key={notification.id}
                    className={`p-3 border-b border-border hover:bg-surfaceLight transition-colors ${
                      !notification.read ? 'bg-accent/5' : ''
                    }`}
                  >
                    <div className="flex items-start gap-3">
                      <div className="shrink-0 mt-0.5">
                        {getNotificationIcon(notification.type)}
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm text-textPrimary">{notification.message}</p>
                        <p className="text-xs text-textSecondary mt-1">
                          {new Date(notification.created_at).toLocaleString()}
                        </p>
                      </div>
                      {!notification.read && (
                        <button
                          onClick={() => handleMarkAsRead(notification.id)}
                          className="shrink-0 text-textSecondary hover:text-textPrimary"
                          aria-label="Mark as read"
                        >
                          <Check className="w-4 h-4" />
                        </button>
                      )}
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </div>

          <div className="p-2 border-t border-border">
            <button
              onClick={() => {
                // Navigate to all notifications page
                setIsOpen(false)
              }}
              className="w-full text-center text-xs text-accent hover:text-accent/80 p-1"
            >
              View all notifications
            </button>
          </div>
        </div>
      )}
    </div>
  )
}

export default Notifications

