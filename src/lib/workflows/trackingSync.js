import { TikTokShopAPI } from '../api/tiktokShopApi'
import { trackShipment } from '../api/shippingApi'
import { 
  getShipmentById, 
  updateShipmentTrackingInfo, 
  updateShipmentStatus 
} from '../models/shipmentModel'
import { 
  getOrderById, 
  updateOrderStatus 
} from '../models/orderModel'
import { OrderStatus, ShipmentStatus } from '../models/types'

/**
 * Sync tracking information for a shipment
 * @param {string} shipmentId - The shipment ID
 * @returns {Promise<Object>} - The updated shipment
 */
export async function syncTrackingInfo(shipmentId) {
  try {
    // Get the shipment
    const shipment = await getShipmentById(shipmentId)
    
    if (!shipment) {
      throw new Error(`Shipment ${shipmentId} not found`)
    }
    
    // Get the tracking information
    const trackingInfo = await trackShipment(shipment.tracking_number, shipment.carrier)
    
    // Update the shipment tracking information
    const updatedShipment = await updateShipmentTrackingInfo(shipment.id, trackingInfo)
    
    // Update the shipment status based on the tracking information
    let newStatus = shipment.status
    
    if (trackingInfo.status === 'delivered') {
      newStatus = ShipmentStatus.DELIVERED
      
      // Update the order status to delivered
      await updateOrderStatus(shipment.order_id, OrderStatus.DELIVERED)
    } else if (trackingInfo.status === 'in_transit') {
      newStatus = ShipmentStatus.IN_TRANSIT
    } else if (trackingInfo.status === 'exception') {
      newStatus = ShipmentStatus.EXCEPTION
    }
    
    if (newStatus !== shipment.status) {
      await updateShipmentStatus(shipment.id, newStatus)
    }
    
    return updatedShipment
  } catch (error) {
    console.error('Error syncing tracking information:', error)
    throw error
  }
}

/**
 * Sync tracking information to TikTok Shop
 * @param {string} orderId - The order ID
 * @returns {Promise<Object>} - The updated order
 */
export async function syncTrackingToTikTokShop(orderId) {
  try {
    // Get the order
    const order = await getOrderById(orderId)
    
    if (!order) {
      throw new Error(`Order ${orderId} not found`)
    }
    
    // Get the shipments for the order
    const { data: shipments } = await supabase
      .from('shipments')
      .select('*')
      .eq('order_id', order.id)
    
    if (!shipments || shipments.length === 0) {
      throw new Error(`No shipments found for order ${orderId}`)
    }
    
    // Use the first shipment for now (multi-package orders not supported yet)
    const shipment = shipments[0]
    
    // Update the tracking information in TikTok Shop
    if (order.tiktok_order_id) {
      await TikTokShopAPI.shipOrder(
        order.tiktok_order_id,
        shipment.tracking_number,
        shipment.carrier
      )
    }
    
    return order
  } catch (error) {
    console.error('Error syncing tracking to TikTok Shop:', error)
    throw error
  }
}

/**
 * Sync tracking information for all active shipments
 * @param {string} userId - The user ID
 * @returns {Promise<Array>} - The updated shipments
 */
export async function syncAllTrackingInfo(userId) {
  try {
    // Get all active shipments
    const { data: activeShipments } = await supabase
      .from('shipments')
      .select('shipments.id')
      .join('orders', { 'shipments.order_id': 'orders.id' })
      .eq('orders.user_id', userId)
      .in('shipments.status', [ShipmentStatus.LABEL_CREATED, ShipmentStatus.IN_TRANSIT])
    
    if (!activeShipments || activeShipments.length === 0) {
      return []
    }
    
    // Sync tracking information for each shipment
    const updatedShipments = []
    
    for (const shipment of activeShipments) {
      try {
        const updatedShipment = await syncTrackingInfo(shipment.id)
        updatedShipments.push(updatedShipment)
      } catch (error) {
        console.error(`Error syncing tracking for shipment ${shipment.id}:`, error)
      }
    }
    
    return updatedShipments
  } catch (error) {
    console.error('Error syncing all tracking information:', error)
    throw error
  }
}

/**
 * Schedule tracking sync
 * @param {string} userId - The user ID
 * @param {number} intervalMinutes - The sync interval in minutes
 * @returns {Promise<Object>} - The sync schedule
 */
export async function scheduleTrackingSync(userId, intervalMinutes = 60) {
  try {
    // Create or update the sync schedule
    const { data: syncSchedule } = await supabase
      .from('sync_schedules')
      .upsert({
        user_id: userId,
        type: 'tracking',
        direction: 'from',
        interval_minutes: intervalMinutes,
        last_sync: null,
        next_sync: new Date(Date.now() + intervalMinutes * 60 * 1000).toISOString(),
        active: true,
      })
      .select()
      .single()
    
    return syncSchedule
  } catch (error) {
    console.error('Error scheduling tracking sync:', error)
    throw error
  }
}

export default {
  syncTrackingInfo,
  syncTrackingToTikTokShop,
  syncAllTrackingInfo,
  scheduleTrackingSync,
}

