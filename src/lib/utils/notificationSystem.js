import { toast } from 'sonner'
import { supabase } from '../api/supabaseClient'

/**
 * Notification types
 * @readonly
 * @enum {string}
 */
export const NotificationType = {
  ORDER_CREATED: 'order_created',
  ORDER_SHIPPED: 'order_shipped',
  ORDER_DELIVERED: 'order_delivered',
  INVENTORY_LOW: 'inventory_low',
  SUBSCRIPTION_UPDATED: 'subscription_updated',
  SYSTEM: 'system',
}

/**
 * Notification priorities
 * @readonly
 * @enum {string}
 */
export const NotificationPriority = {
  LOW: 'low',
  MEDIUM: 'medium',
  HIGH: 'high',
}

/**
 * Create a notification
 * @param {string} userId - The user ID
 * @param {string} type - The notification type
 * @param {string} message - The notification message
 * @param {string} priority - The notification priority
 * @param {Object} data - Additional notification data
 * @returns {Promise<Object>} - The created notification
 */
export async function createNotification(
  userId,
  type,
  message,
  priority = NotificationPriority.MEDIUM,
  data = {}
) {
  try {
    const { data: notification, error } = await supabase
      .from('notifications')
      .insert({
        user_id: userId,
        type,
        message,
        priority,
        data,
        read: false,
      })
      .select()
      .single()
    
    if (error) {
      throw error
    }
    
    return notification
  } catch (error) {
    console.error('Error creating notification:', error)
    throw error
  }
}

/**
 * Get notifications for a user
 * @param {string} userId - The user ID
 * @param {Object} options - Query options
 * @returns {Promise<Array>} - The notifications
 */
export async function getUserNotifications(userId, options = {}) {
  try {
    const {
      read,
      type,
      priority,
      page = 1,
      limit = 20,
    } = options
    
    let query = supabase
      .from('notifications')
      .select('*')
      .eq('user_id', userId)
      .order('created_at', { ascending: false })
      .range((page - 1) * limit, page * limit - 1)
    
    // Apply filters
    if (read !== undefined) {
      query = query.eq('read', read)
    }
    
    if (type) {
      query = query.eq('type', type)
    }
    
    if (priority) {
      query = query.eq('priority', priority)
    }
    
    const { data: notifications, error } = await query
    
    if (error) {
      throw error
    }
    
    return notifications
  } catch (error) {
    console.error('Error getting user notifications:', error)
    throw error
  }
}

/**
 * Mark a notification as read
 * @param {string} notificationId - The notification ID
 * @returns {Promise<Object>} - The updated notification
 */
export async function markNotificationAsRead(notificationId) {
  try {
    const { data: updatedNotification, error } = await supabase
      .from('notifications')
      .update({
        read: true,
        read_at: new Date().toISOString(),
      })
      .eq('id', notificationId)
      .select()
      .single()
    
    if (error) {
      throw error
    }
    
    return updatedNotification
  } catch (error) {
    console.error('Error marking notification as read:', error)
    throw error
  }
}

/**
 * Mark all notifications as read for a user
 * @param {string} userId - The user ID
 * @returns {Promise<Array>} - The updated notifications
 */
export async function markAllNotificationsAsRead(userId) {
  try {
    const { data: updatedNotifications, error } = await supabase
      .from('notifications')
      .update({
        read: true,
        read_at: new Date().toISOString(),
      })
      .eq('user_id', userId)
      .eq('read', false)
      .select()
    
    if (error) {
      throw error
    }
    
    return updatedNotifications
  } catch (error) {
    console.error('Error marking all notifications as read:', error)
    throw error
  }
}

/**
 * Delete a notification
 * @param {string} notificationId - The notification ID
 * @returns {Promise<Object>} - The deleted notification
 */
export async function deleteNotification(notificationId) {
  try {
    const { data: deletedNotification, error } = await supabase
      .from('notifications')
      .delete()
      .eq('id', notificationId)
      .select()
      .single()
    
    if (error) {
      throw error
    }
    
    return deletedNotification
  } catch (error) {
    console.error('Error deleting notification:', error)
    throw error
  }
}

/**
 * Show a toast notification
 * @param {string} message - The notification message
 * @param {string} type - The notification type
 * @param {Object} options - Toast options
 */
export function showToast(message, type = 'default', options = {}) {
  switch (type) {
    case 'success':
      toast.success(message, options)
      break
    case 'error':
      toast.error(message, options)
      break
    case 'warning':
      toast.warning(message, options)
      break
    case 'info':
      toast.info(message, options)
      break
    default:
      toast(message, options)
      break
  }
}

/**
 * Subscribe to real-time notifications
 * @param {string} userId - The user ID
 * @param {Function} callback - The callback function
 * @returns {Object} - The subscription object
 */
export function subscribeToNotifications(userId, callback) {
  return supabase
    .channel(`notifications:${userId}`)
    .on(
      'postgres_changes',
      {
        event: 'INSERT',
        schema: 'public',
        table: 'notifications',
        filter: `user_id=eq.${userId}`,
      },
      (payload) => callback(payload.new)
    )
    .subscribe()
}

export default {
  NotificationType,
  NotificationPriority,
  createNotification,
  getUserNotifications,
  markNotificationAsRead,
  markAllNotificationsAsRead,
  deleteNotification,
  showToast,
  subscribeToNotifications,
}

