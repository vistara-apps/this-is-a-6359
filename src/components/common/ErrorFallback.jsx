import React from 'react'
import { AlertTriangle, RefreshCw } from 'lucide-react'

function ErrorFallback({ error, errorInfo, resetError }) {
  return (
    <div className="min-h-[400px] flex flex-col items-center justify-center p-6 bg-surface border border-error/30 rounded-lg">
      <div className="w-16 h-16 bg-error/10 rounded-full flex items-center justify-center mb-4">
        <AlertTriangle className="w-8 h-8 text-error" />
      </div>
      
      <h2 className="text-xl font-semibold text-textPrimary mb-2">Something went wrong</h2>
      
      <p className="text-textSecondary text-center max-w-md mb-4">
        We encountered an error while rendering this component. Please try refreshing the page or contact support if the problem persists.
      </p>
      
      <div className="bg-surfaceLight border border-border rounded-md p-3 mb-4 w-full max-w-md overflow-auto">
        <p className="text-sm font-mono text-error">{error?.toString()}</p>
        {errorInfo && (
          <details className="mt-2">
            <summary className="text-sm text-textSecondary cursor-pointer">View stack trace</summary>
            <pre className="mt-2 text-xs text-textSecondary overflow-auto p-2 bg-surface rounded border border-border">
              {errorInfo.componentStack}
            </pre>
          </details>
        )}
      </div>
      
      <div className="flex gap-4">
        <button
          onClick={() => window.location.reload()}
          className="flex items-center gap-2 px-4 py-2 bg-surfaceLight border border-border rounded-md text-textPrimary hover:bg-surface transition-colors"
        >
          <RefreshCw className="w-4 h-4" />
          Refresh Page
        </button>
        
        {resetError && (
          <button
            onClick={resetError}
            className="px-4 py-2 bg-accent text-white rounded-md hover:bg-accent/90 transition-colors"
          >
            Try Again
          </button>
        )}
      </div>
    </div>
  )
}

export default ErrorFallback

