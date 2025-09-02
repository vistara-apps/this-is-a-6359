import { toast } from 'sonner'

/**
 * Error types
 * @readonly
 * @enum {string}
 */
export const ErrorType = {
  AUTHENTICATION: 'authentication',
  AUTHORIZATION: 'authorization',
  VALIDATION: 'validation',
  NOT_FOUND: 'not_found',
  CONFLICT: 'conflict',
  RATE_LIMIT: 'rate_limit',
  SERVER: 'server',
  NETWORK: 'network',
  UNKNOWN: 'unknown',
}

/**
 * Custom error class
 */
export class AppError extends Error {
  /**
   * Create a new AppError
   * @param {string} message - The error message
   * @param {string} type - The error type
   * @param {Object} details - Additional error details
   */
  constructor(message, type = ErrorType.UNKNOWN, details = {}) {
    super(message)
    this.name = 'AppError'
    this.type = type
    this.details = details
  }
}

/**
 * Handle an error
 * @param {Error} error - The error to handle
 * @param {boolean} showToast - Whether to show a toast notification
 * @returns {Object} - The error details
 */
export function handleError(error, showToast = true) {
  console.error('Error:', error)
  
  let errorType = ErrorType.UNKNOWN
  let errorMessage = 'An unexpected error occurred'
  let errorDetails = {}
  
  // Handle AppError
  if (error instanceof AppError) {
    errorType = error.type
    errorMessage = error.message
    errorDetails = error.details
  }
  // Handle Supabase errors
  else if (error.code && error.message) {
    // Authentication errors
    if (error.code.startsWith('auth/')) {
      errorType = ErrorType.AUTHENTICATION
      errorMessage = error.message
    }
    // Database errors
    else if (error.code.startsWith('PGRST')) {
      errorType = ErrorType.SERVER
      errorMessage = 'Database error'
    }
    // Other Supabase errors
    else {
      errorType = ErrorType.SERVER
      errorMessage = error.message
    }
  }
  // Handle Axios errors
  else if (error.response) {
    const status = error.response.status
    
    if (status === 401) {
      errorType = ErrorType.AUTHENTICATION
      errorMessage = 'Authentication failed'
    } else if (status === 403) {
      errorType = ErrorType.AUTHORIZATION
      errorMessage = 'You do not have permission to perform this action'
    } else if (status === 404) {
      errorType = ErrorType.NOT_FOUND
      errorMessage = 'Resource not found'
    } else if (status === 409) {
      errorType = ErrorType.CONFLICT
      errorMessage = 'Conflict with existing resource'
    } else if (status === 429) {
      errorType = ErrorType.RATE_LIMIT
      errorMessage = 'Rate limit exceeded'
    } else if (status >= 500) {
      errorType = ErrorType.SERVER
      errorMessage = 'Server error'
    }
    
    // Use the error message from the response if available
    if (error.response.data && error.response.data.message) {
      errorMessage = error.response.data.message
    }
    
    errorDetails = {
      status,
      data: error.response.data,
    }
  }
  // Handle network errors
  else if (error.request) {
    errorType = ErrorType.NETWORK
    errorMessage = 'Network error'
    errorDetails = {
      request: error.request,
    }
  }
  // Handle other errors
  else {
    errorMessage = error.message || errorMessage
  }
  
  // Show toast notification
  if (showToast) {
    toast.error(errorMessage)
  }
  
  return {
    type: errorType,
    message: errorMessage,
    details: errorDetails,
  }
}

/**
 * Create a validation error
 * @param {string} message - The error message
 * @param {Object} details - Additional error details
 * @returns {AppError} - The validation error
 */
export function createValidationError(message, details = {}) {
  return new AppError(message, ErrorType.VALIDATION, details)
}

/**
 * Create a not found error
 * @param {string} message - The error message
 * @param {Object} details - Additional error details
 * @returns {AppError} - The not found error
 */
export function createNotFoundError(message, details = {}) {
  return new AppError(message, ErrorType.NOT_FOUND, details)
}

/**
 * Create an authentication error
 * @param {string} message - The error message
 * @param {Object} details - Additional error details
 * @returns {AppError} - The authentication error
 */
export function createAuthenticationError(message, details = {}) {
  return new AppError(message, ErrorType.AUTHENTICATION, details)
}

/**
 * Create an authorization error
 * @param {string} message - The error message
 * @param {Object} details - Additional error details
 * @returns {AppError} - The authorization error
 */
export function createAuthorizationError(message, details = {}) {
  return new AppError(message, ErrorType.AUTHORIZATION, details)
}

export default {
  ErrorType,
  AppError,
  handleError,
  createValidationError,
  createNotFoundError,
  createAuthenticationError,
  createAuthorizationError,
}

