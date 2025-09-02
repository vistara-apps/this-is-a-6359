import { supabase } from '../api/supabaseClient'
import { fetchData, updateData, insertData } from '../api/supabaseClient'
import { OrderStatus } from './types'
import { incrementUserUsageCount } from './userModel'

/**
 * Get orders for a user
 * @param {string} userId - The user ID
 * @param {Object} options - Query options
 * @returns {Promise<Array>} - The orders
 */
export async function getUserOrders(userId, options = {}) {
  try {
    const {
      status,
      startDate,
      endDate,
      page = 1,
      limit = 20,
      sortBy = 'created_at',
      sortDirection = 'desc',
    } = options
    
    let query = supabase
      .from('orders')
      .select('*, shipments(*)')
      .eq('user_id', userId)
      .order(sortBy, { ascending: sortDirection === 'asc' })
      .range((page - 1) * limit, page * limit - 1)
    
    // Apply filters
    if (status) {
      query = query.eq('status', status)
    }
    
    if (startDate) {
      query = query.gte('created_at', startDate)
    }
    
    if (endDate) {
      query = query.lte('created_at', endDate)
    }
    
    const { data: orders, error } = await query
    
    if (error) {
      throw error
    }
    
    return orders
  } catch (error) {
    console.error('Error getting user orders:', error)
    throw error
  }
}

/**
 * Get an order by ID
 * @param {string} orderId - The order ID
 * @returns {Promise<Object>} - The order
 */
export async function getOrderById(orderId) {
  try {
    const { data: order, error } = await supabase
      .from('orders')
      .select('*, shipments(*)')
      .eq('id', orderId)
      .single()
    
    if (error) {
      throw error
    }
    
    return order
  } catch (error) {
    console.error('Error getting order by ID:', error)
    throw error
  }
}

/**
 * Get an order by TikTok Shop order ID
 * @param {string} tiktokOrderId - The TikTok Shop order ID
 * @returns {Promise<Object>} - The order
 */
export async function getOrderByTikTokOrderId(tiktokOrderId) {
  try {
    const { data: order, error } = await supabase
      .from('orders')
      .select('*, shipments(*)')
      .eq('tiktok_order_id', tiktokOrderId)
      .single()
    
    if (error) {
      throw error
    }
    
    return order
  } catch (error) {
    console.error('Error getting order by TikTok Shop order ID:', error)
    throw error
  }
}

/**
 * Create an order
 * @param {Object} orderData - The order data
 * @returns {Promise<Object>} - The created order
 */
export async function createOrder(orderData) {
  try {
    const { data: order, error } = await supabase
      .from('orders')
      .insert(orderData)
      .select()
      .single()
    
    if (error) {
      throw error
    }
    
    // Increment the user's order count
    await incrementUserUsageCount(orderData.user_id, 'orders')
    
    return order
  } catch (error) {
    console.error('Error creating order:', error)
    throw error
  }
}

/**
 * Update an order
 * @param {string} orderId - The order ID
 * @param {Object} updates - The updates to apply
 * @returns {Promise<Object>} - The updated order
 */
export async function updateOrder(orderId, updates) {
  try {
    const { data: updatedOrder, error } = await supabase
      .from('orders')
      .update({
        ...updates,
        updated_at: new Date().toISOString(),
      })
      .eq('id', orderId)
      .select()
      .single()
    
    if (error) {
      throw error
    }
    
    return updatedOrder
  } catch (error) {
    console.error('Error updating order:', error)
    throw error
  }
}

/**
 * Update an order's status
 * @param {string} orderId - The order ID
 * @param {string} status - The new status
 * @returns {Promise<Object>} - The updated order
 */
export async function updateOrderStatus(orderId, status) {
  return updateOrder(orderId, { status })
}

/**
 * Create a shipment for an order
 * @param {Object} shipmentData - The shipment data
 * @returns {Promise<Object>} - The created shipment
 */
export async function createShipment(shipmentData) {
  try {
    const { data: shipment, error } = await supabase
      .from('shipments')
      .insert(shipmentData)
      .select()
      .single()
    
    if (error) {
      throw error
    }
    
    // Update the order status to shipped
    await updateOrderStatus(shipmentData.order_id, OrderStatus.SHIPPED)
    
    return shipment
  } catch (error) {
    console.error('Error creating shipment:', error)
    throw error
  }
}

/**
 * Get order statistics for a user
 * @param {string} userId - The user ID
 * @returns {Promise<Object>} - The order statistics
 */
export async function getOrderStatistics(userId) {
  try {
    // Get total orders
    const { data: totalOrders, error: totalOrdersError } = await supabase
      .from('orders')
      .select('id', { count: 'exact' })
      .eq('user_id', userId)
    
    if (totalOrdersError) {
      throw totalOrdersError
    }
    
    // Get orders by status
    const { data: ordersByStatus, error: ordersByStatusError } = await supabase
      .from('orders')
      .select('status')
      .eq('user_id', userId)
    
    if (ordersByStatusError) {
      throw ordersByStatusError
    }
    
    // Count orders by status
    const statusCounts = ordersByStatus.reduce((acc, order) => {
      acc[order.status] = (acc[order.status] || 0) + 1
      return acc
    }, {})
    
    // Get recent orders
    const { data: recentOrders, error: recentOrdersError } = await supabase
      .from('orders')
      .select('*')
      .eq('user_id', userId)
      .order('created_at', { ascending: false })
      .limit(5)
    
    if (recentOrdersError) {
      throw recentOrdersError
    }
    
    // Get total revenue
    const { data: orders, error: ordersError } = await supabase
      .from('orders')
      .select('total_amount')
      .eq('user_id', userId)
    
    if (ordersError) {
      throw ordersError
    }
    
    const totalRevenue = orders.reduce((acc, order) => acc + (order.total_amount || 0), 0)
    
    return {
      totalOrders: totalOrders.length,
      statusCounts,
      recentOrders,
      totalRevenue,
    }
  } catch (error) {
    console.error('Error getting order statistics:', error)
    throw error
  }
}

/**
 * Get order counts by date for a user
 * @param {string} userId - The user ID
 * @param {string} startDate - The start date (YYYY-MM-DD)
 * @param {string} endDate - The end date (YYYY-MM-DD)
 * @returns {Promise<Array>} - The order counts by date
 */
export async function getOrderCountsByDate(userId, startDate, endDate) {
  try {
    const { data: orders, error } = await supabase
      .from('orders')
      .select('created_at')
      .eq('user_id', userId)
      .gte('created_at', startDate)
      .lte('created_at', endDate)
    
    if (error) {
      throw error
    }
    
    // Group orders by date
    const ordersByDate = orders.reduce((acc, order) => {
      const date = order.created_at.substring(0, 10) // YYYY-MM-DD
      acc[date] = (acc[date] || 0) + 1
      return acc
    }, {})
    
    // Convert to array of objects
    const result = Object.entries(ordersByDate).map(([date, count]) => ({
      date,
      count,
    }))
    
    // Sort by date
    result.sort((a, b) => a.date.localeCompare(b.date))
    
    return result
  } catch (error) {
    console.error('Error getting order counts by date:', error)
    throw error
  }
}

export default {
  getUserOrders,
  getOrderById,
  getOrderByTikTokOrderId,
  createOrder,
  updateOrder,
  updateOrderStatus,
  createShipment,
  getOrderStatistics,
  getOrderCountsByDate,
}

