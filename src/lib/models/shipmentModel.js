import { supabase } from '../api/supabaseClient'
import { fetchData, updateData, insertData } from '../api/supabaseClient'
import { ShipmentStatus } from './types'

/**
 * Get shipments for a user
 * @param {string} userId - The user ID
 * @param {Object} options - Query options
 * @returns {Promise<Array>} - The shipments
 */
export async function getUserShipments(userId, options = {}) {
  try {
    const {
      status,
      startDate,
      endDate,
      page = 1,
      limit = 20,
      sortBy = 'shipped_at',
      sortDirection = 'desc',
    } = options
    
    let query = supabase
      .from('shipments')
      .select('*, orders!inner(*)')
      .eq('orders.user_id', userId)
      .order(sortBy, { ascending: sortDirection === 'asc' })
      .range((page - 1) * limit, page * limit - 1)
    
    // Apply filters
    if (status) {
      query = query.eq('status', status)
    }
    
    if (startDate) {
      query = query.gte('shipped_at', startDate)
    }
    
    if (endDate) {
      query = query.lte('shipped_at', endDate)
    }
    
    const { data: shipments, error } = await query
    
    if (error) {
      throw error
    }
    
    return shipments
  } catch (error) {
    console.error('Error getting user shipments:', error)
    throw error
  }
}

/**
 * Get a shipment by ID
 * @param {string} shipmentId - The shipment ID
 * @returns {Promise<Object>} - The shipment
 */
export async function getShipmentById(shipmentId) {
  try {
    const { data: shipment, error } = await supabase
      .from('shipments')
      .select('*, orders(*)')
      .eq('id', shipmentId)
      .single()
    
    if (error) {
      throw error
    }
    
    return shipment
  } catch (error) {
    console.error('Error getting shipment by ID:', error)
    throw error
  }
}

/**
 * Get shipments for an order
 * @param {string} orderId - The order ID
 * @returns {Promise<Array>} - The shipments
 */
export async function getShipmentsByOrderId(orderId) {
  try {
    const { data: shipments, error } = await supabase
      .from('shipments')
      .select('*')
      .eq('order_id', orderId)
    
    if (error) {
      throw error
    }
    
    return shipments
  } catch (error) {
    console.error('Error getting shipments by order ID:', error)
    throw error
  }
}

/**
 * Create a shipment
 * @param {Object} shipmentData - The shipment data
 * @returns {Promise<Object>} - The created shipment
 */
export async function createShipment(shipmentData) {
  try {
    const { data: shipment, error } = await supabase
      .from('shipments')
      .insert({
        ...shipmentData,
        status: shipmentData.status || ShipmentStatus.LABEL_CREATED,
        shipped_at: shipmentData.shipped_at || new Date().toISOString(),
      })
      .select()
      .single()
    
    if (error) {
      throw error
    }
    
    return shipment
  } catch (error) {
    console.error('Error creating shipment:', error)
    throw error
  }
}

/**
 * Update a shipment
 * @param {string} shipmentId - The shipment ID
 * @param {Object} updates - The updates to apply
 * @returns {Promise<Object>} - The updated shipment
 */
export async function updateShipment(shipmentId, updates) {
  try {
    const { data: updatedShipment, error } = await supabase
      .from('shipments')
      .update({
        ...updates,
        updated_at: new Date().toISOString(),
      })
      .eq('id', shipmentId)
      .select()
      .single()
    
    if (error) {
      throw error
    }
    
    return updatedShipment
  } catch (error) {
    console.error('Error updating shipment:', error)
    throw error
  }
}

/**
 * Update a shipment's status
 * @param {string} shipmentId - The shipment ID
 * @param {string} status - The new status
 * @returns {Promise<Object>} - The updated shipment
 */
export async function updateShipmentStatus(shipmentId, status) {
  return updateShipment(shipmentId, { status })
}

/**
 * Update a shipment's tracking information
 * @param {string} shipmentId - The shipment ID
 * @param {Object} trackingInfo - The tracking information
 * @returns {Promise<Object>} - The updated shipment
 */
export async function updateShipmentTrackingInfo(shipmentId, trackingInfo) {
  return updateShipment(shipmentId, { tracking_info: trackingInfo })
}

/**
 * Get shipment statistics for a user
 * @param {string} userId - The user ID
 * @returns {Promise<Object>} - The shipment statistics
 */
export async function getShipmentStatistics(userId) {
  try {
    // Get total shipments
    const { data: totalShipments, error: totalShipmentsError } = await supabase
      .from('shipments')
      .select('shipments.id')
      .join('orders', { 'shipments.order_id': 'orders.id' })
      .eq('orders.user_id', userId)
    
    if (totalShipmentsError) {
      throw totalShipmentsError
    }
    
    // Get shipments by status
    const { data: shipmentsByStatus, error: shipmentsByStatusError } = await supabase
      .from('shipments')
      .select('shipments.status')
      .join('orders', { 'shipments.order_id': 'orders.id' })
      .eq('orders.user_id', userId)
    
    if (shipmentsByStatusError) {
      throw shipmentsByStatusError
    }
    
    // Count shipments by status
    const statusCounts = shipmentsByStatus.reduce((acc, shipment) => {
      acc[shipment.status] = (acc[shipment.status] || 0) + 1
      return acc
    }, {})
    
    // Get recent shipments
    const { data: recentShipments, error: recentShipmentsError } = await supabase
      .from('shipments')
      .select('shipments.*, orders(*)')
      .join('orders', { 'shipments.order_id': 'orders.id' })
      .eq('orders.user_id', userId)
      .order('shipped_at', { ascending: false })
      .limit(5)
    
    if (recentShipmentsError) {
      throw recentShipmentsError
    }
    
    return {
      totalShipments: totalShipments.length,
      statusCounts,
      recentShipments,
    }
  } catch (error) {
    console.error('Error getting shipment statistics:', error)
    throw error
  }
}

export default {
  getUserShipments,
  getShipmentById,
  getShipmentsByOrderId,
  createShipment,
  updateShipment,
  updateShipmentStatus,
  updateShipmentTrackingInfo,
  getShipmentStatistics,
}

