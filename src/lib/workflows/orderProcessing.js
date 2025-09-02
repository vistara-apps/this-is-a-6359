import { TikTokShopAPI } from '../api/tiktokShopApi'
import { createShippingLabel } from '../api/shippingApi'
import { 
  createOrder, 
  updateOrderStatus, 
  getOrderByTikTokOrderId 
} from '../models/orderModel'
import { 
  createShipment, 
  updateShipmentStatus 
} from '../models/shipmentModel'
import { 
  updateProductInventory, 
  getProductByTikTokProductId 
} from '../models/productModel'
import { OrderStatus, ShipmentStatus } from '../models/types'
import { incrementUserUsageCount } from '../models/userModel'

/**
 * Process a new order from TikTok Shop
 * @param {string} userId - The user ID
 * @param {Object} tiktokOrder - The TikTok Shop order
 * @returns {Promise<Object>} - The processed order
 */
export async function processNewOrder(userId, tiktokOrder) {
  try {
    // Check if the order already exists
    const existingOrder = await getOrderByTikTokOrderId(tiktokOrder.order_id)
    
    if (existingOrder) {
      console.log(`Order ${tiktokOrder.order_id} already exists, skipping...`)
      return existingOrder
    }
    
    // Format the order data
    const orderData = {
      user_id: userId,
      tiktok_order_id: tiktokOrder.order_id,
      customer_info: {
        name: tiktokOrder.recipient.name,
        email: tiktokOrder.recipient.email,
        phone: tiktokOrder.recipient.phone,
      },
      items: tiktokOrder.items.map(item => ({
        tiktok_product_id: item.product_id,
        sku: item.sku,
        name: item.product_name,
        quantity: item.quantity,
        price: item.price,
        currency: tiktokOrder.currency,
        attributes: item.attributes,
      })),
      shipping_address: {
        name: tiktokOrder.recipient.name,
        address1: tiktokOrder.recipient.address.address1,
        address2: tiktokOrder.recipient.address.address2,
        city: tiktokOrder.recipient.address.city,
        state: tiktokOrder.recipient.address.state,
        postal_code: tiktokOrder.recipient.address.postal_code,
        country: tiktokOrder.recipient.address.country,
        phone: tiktokOrder.recipient.phone,
      },
      status: OrderStatus.PENDING,
      total_amount: tiktokOrder.total_amount,
      currency: tiktokOrder.currency,
    }
    
    // Create the order
    const order = await createOrder(orderData)
    
    // Increment the user's order count
    await incrementUserUsageCount(userId, 'orders')
    
    // Update inventory for each product
    for (const item of tiktokOrder.items) {
      const product = await getProductByTikTokProductId(item.product_id)
      
      if (product) {
        const newInventoryCount = Math.max(0, product.inventory_count - item.quantity)
        await updateProductInventory(product.id, newInventoryCount)
      }
    }
    
    return order
  } catch (error) {
    console.error('Error processing new order:', error)
    throw error
  }
}

/**
 * Generate a shipping label for an order
 * @param {string} orderId - The order ID
 * @returns {Promise<Object>} - The shipment
 */
export async function generateShippingLabel(orderId) {
  try {
    // Get the order
    const order = await getOrderById(orderId)
    
    if (!order) {
      throw new Error(`Order ${orderId} not found`)
    }
    
    // Get the user's shipping settings
    const { data: shippingSettings } = await supabase
      .from('shipping_settings')
      .select('default_from')
      .eq('user_id', order.user_id)
      .single()
    
    if (!shippingSettings?.default_from) {
      throw new Error('No default from address found in shipping settings')
    }
    
    // Create the shipping label
    const labelData = await createShippingLabel({
      from: shippingSettings.default_from,
      to: order.shipping_address,
      parcel: {
        length: 12,
        width: 8,
        height: 2,
        weight: 16,
        distance_unit: 'in',
        mass_unit: 'oz',
      },
    })
    
    // Create the shipment
    const shipment = await createShipment({
      order_id: order.id,
      carrier: labelData.carrier,
      tracking_number: labelData.trackingNumber,
      label_url: labelData.labelUrl,
      status: ShipmentStatus.LABEL_CREATED,
      shipped_at: new Date().toISOString(),
    })
    
    // Update the order status
    await updateOrderStatus(order.id, OrderStatus.PROCESSING)
    
    return shipment
  } catch (error) {
    console.error('Error generating shipping label:', error)
    throw error
  }
}

/**
 * Mark an order as shipped
 * @param {string} orderId - The order ID
 * @param {string} shipmentId - The shipment ID
 * @returns {Promise<Object>} - The updated order
 */
export async function markOrderAsShipped(orderId, shipmentId) {
  try {
    // Get the order and shipment
    const order = await getOrderById(orderId)
    const shipment = await getShipmentById(shipmentId)
    
    if (!order) {
      throw new Error(`Order ${orderId} not found`)
    }
    
    if (!shipment) {
      throw new Error(`Shipment ${shipmentId} not found`)
    }
    
    // Update the order status
    const updatedOrder = await updateOrderStatus(order.id, OrderStatus.SHIPPED)
    
    // Update the shipment status
    await updateShipmentStatus(shipment.id, ShipmentStatus.IN_TRANSIT)
    
    // Update the tracking number in TikTok Shop
    if (order.tiktok_order_id) {
      await TikTokShopAPI.shipOrder(
        order.tiktok_order_id,
        shipment.tracking_number,
        shipment.carrier
      )
    }
    
    return updatedOrder
  } catch (error) {
    console.error('Error marking order as shipped:', error)
    throw error
  }
}

/**
 * Process a webhook event from TikTok Shop
 * @param {Object} event - The webhook event
 * @returns {Promise<Object>} - The processed event
 */
export async function processTikTokShopWebhook(event) {
  try {
    // Get the user ID from the shop ID
    const { data: userProfile } = await supabase
      .from('user_profiles')
      .select('user_id')
      .eq('tiktok_shop_id', event.shop_id)
      .single()
    
    if (!userProfile) {
      throw new Error(`No user found for TikTok Shop ID ${event.shop_id}`)
    }
    
    const userId = userProfile.user_id
    
    // Process the event based on the type
    switch (event.type) {
      case 'order.created':
        // Get the order details from TikTok Shop
        const orderDetails = await TikTokShopAPI.getOrderDetails(event.data.order_id)
        
        // Process the new order
        return await processNewOrder(userId, orderDetails)
      
      case 'order.updated':
        // Handle order updates
        // ...
        break
      
      case 'order.cancelled':
        // Handle order cancellations
        // ...
        break
      
      case 'product.updated':
        // Handle product updates
        // ...
        break
      
      default:
        console.log(`Unhandled webhook event type: ${event.type}`)
        break
    }
    
    return event
  } catch (error) {
    console.error('Error processing TikTok Shop webhook:', error)
    throw error
  }
}

export default {
  processNewOrder,
  generateShippingLabel,
  markOrderAsShipped,
  processTikTokShopWebhook,
}

