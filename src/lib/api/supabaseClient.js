import { createClient } from '@supabase/supabase-js'

// Initialize the Supabase client
const supabaseUrl = import.meta.env.VITE_SUPABASE_URL
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY

if (!supabaseUrl || !supabaseAnonKey) {
  console.error('Missing Supabase environment variables. Please check your .env file.')
}

export const supabase = createClient(
  supabaseUrl || '',
  supabaseAnonKey || ''
)

// Helper functions for common Supabase operations

/**
 * Fetch data from a Supabase table with optional filters
 * @param {string} table - The table name
 * @param {Object} options - Query options
 * @param {Object} options.filters - Filter conditions
 * @param {Array} options.columns - Columns to select
 * @param {string} options.orderBy - Column to order by
 * @param {boolean} options.ascending - Order direction
 * @param {number} options.limit - Maximum number of rows
 * @param {number} options.offset - Offset for pagination
 * @returns {Promise<Array>} - The fetched data
 */
export async function fetchData(table, options = {}) {
  const {
    filters = {},
    columns = '*',
    orderBy = 'created_at',
    ascending = false,
    limit = 100,
    offset = 0,
  } = options

  let query = supabase
    .from(table)
    .select(columns)
    .order(orderBy, { ascending })
    .limit(limit)
    .range(offset, offset + limit - 1)

  // Apply filters
  Object.entries(filters).forEach(([key, value]) => {
    if (value !== undefined && value !== null) {
      if (typeof value === 'object' && value.operator) {
        // Handle custom operators like 'gt', 'lt', 'gte', 'lte', 'in', etc.
        query = query[value.operator](key, value.value)
      } else {
        // Default to equality
        query = query.eq(key, value)
      }
    }
  })

  const { data, error } = await query

  if (error) {
    console.error('Error fetching data from Supabase:', error)
    throw error
  }

  return data
}

/**
 * Insert data into a Supabase table
 * @param {string} table - The table name
 * @param {Object|Array} data - The data to insert
 * @param {Object} options - Insert options
 * @returns {Promise<Object>} - The inserted data
 */
export async function insertData(table, data, options = {}) {
  const { upsert = false, returning = 'minimal' } = options

  const { data: result, error } = await supabase
    .from(table)
    .insert(data)
    .upsert(upsert)
    .select(returning === 'minimal' ? 'id' : '*')

  if (error) {
    console.error('Error inserting data into Supabase:', error)
    throw error
  }

  return result
}

/**
 * Update data in a Supabase table
 * @param {string} table - The table name
 * @param {Object} data - The data to update
 * @param {Object} match - The match criteria
 * @returns {Promise<Object>} - The updated data
 */
export async function updateData(table, data, match) {
  const { data: result, error } = await supabase
    .from(table)
    .update(data)
    .match(match)
    .select()

  if (error) {
    console.error('Error updating data in Supabase:', error)
    throw error
  }

  return result
}

/**
 * Delete data from a Supabase table
 * @param {string} table - The table name
 * @param {Object} match - The match criteria
 * @returns {Promise<Object>} - The deleted data
 */
export async function deleteData(table, match) {
  const { data: result, error } = await supabase
    .from(table)
    .delete()
    .match(match)
    .select()

  if (error) {
    console.error('Error deleting data from Supabase:', error)
    throw error
  }

  return result
}

/**
 * Subscribe to real-time changes on a table
 * @param {string} table - The table name
 * @param {Function} callback - The callback function
 * @param {Object} options - Subscription options
 * @returns {Object} - The subscription object
 */
export function subscribeToChanges(table, callback, options = {}) {
  const { event = '*', filter = {} } = options

  return supabase
    .channel(`${table}-changes`)
    .on(
      'postgres_changes',
      {
        event,
        schema: 'public',
        table,
        ...filter,
      },
      (payload) => callback(payload)
    )
    .subscribe()
}

export default supabase

