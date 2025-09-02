import React, { createContext, useState, useEffect } from 'react'
import { supabase } from '../api/supabaseClient'
import { toast } from 'sonner'

// Create the auth context
export const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [userProfile, setUserProfile] = useState(null)
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState(null)

  // Initialize the auth state
  useEffect(() => {
    async function initializeAuth() {
      try {
        setIsLoading(true)
        
        // Get the current session
        const { data: { session } } = await supabase.auth.getSession()
        
        if (session?.user) {
          setUser(session.user)
          
          // Get the user profile
          const { data: profile } = await supabase
            .from('user_profiles')
            .select('*')
            .eq('user_id', session.user.id)
            .single()
          
          setUserProfile(profile || null)
        }
      } catch (err) {
        console.error('Error initializing auth:', err)
        setError(err)
      } finally {
        setIsLoading(false)
      }
    }
    
    initializeAuth()
    
    // Set up auth state change listener
    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      async (event, session) => {
        if (event === 'SIGNED_IN' && session?.user) {
          setUser(session.user)
          
          // Get the user profile
          const { data: profile } = await supabase
            .from('user_profiles')
            .select('*')
            .eq('user_id', session.user.id)
            .single()
          
          setUserProfile(profile || null)
        } else if (event === 'SIGNED_OUT') {
          setUser(null)
          setUserProfile(null)
        }
      }
    )
    
    // Clean up the subscription
    return () => {
      subscription.unsubscribe()
    }
  }, [])

  /**
   * Sign up a new user
   * @param {string} email - The user's email
   * @param {string} password - The user's password
   * @returns {Promise<Object>} - The new user
   */
  const signUp = async (email, password) => {
    try {
      setIsLoading(true)
      
      // Sign up the user
      const { data, error } = await supabase.auth.signUp({
        email,
        password,
      })
      
      if (error) {
        throw error
      }
      
      // Create the user profile
      if (data?.user) {
        await supabase.from('user_profiles').insert({
          user_id: data.user.id,
          email: data.user.email,
          subscription_tier: 'free',
        })
      }
      
      toast.success('Account created successfully! Please check your email to verify your account.')
      
      return data
    } catch (err) {
      console.error('Error signing up:', err)
      setError(err)
      toast.error(err.message || 'Error signing up')
      throw err
    } finally {
      setIsLoading(false)
    }
  }

  /**
   * Sign in a user
   * @param {string} email - The user's email
   * @param {string} password - The user's password
   * @returns {Promise<Object>} - The user
   */
  const signIn = async (email, password) => {
    try {
      setIsLoading(true)
      
      // Sign in the user
      const { data, error } = await supabase.auth.signInWithPassword({
        email,
        password,
      })
      
      if (error) {
        throw error
      }
      
      toast.success('Signed in successfully!')
      
      return data
    } catch (err) {
      console.error('Error signing in:', err)
      setError(err)
      toast.error(err.message || 'Error signing in')
      throw err
    } finally {
      setIsLoading(false)
    }
  }

  /**
   * Sign out the current user
   * @returns {Promise<void>}
   */
  const signOut = async () => {
    try {
      setIsLoading(true)
      
      // Sign out the user
      const { error } = await supabase.auth.signOut()
      
      if (error) {
        throw error
      }
      
      setUser(null)
      setUserProfile(null)
      
      toast.success('Signed out successfully!')
    } catch (err) {
      console.error('Error signing out:', err)
      setError(err)
      toast.error(err.message || 'Error signing out')
    } finally {
      setIsLoading(false)
    }
  }

  /**
   * Reset a user's password
   * @param {string} email - The user's email
   * @returns {Promise<void>}
   */
  const resetPassword = async (email) => {
    try {
      setIsLoading(true)
      
      // Send the password reset email
      const { error } = await supabase.auth.resetPasswordForEmail(email, {
        redirectTo: `${window.location.origin}/reset-password`,
      })
      
      if (error) {
        throw error
      }
      
      toast.success('Password reset email sent! Please check your email.')
    } catch (err) {
      console.error('Error resetting password:', err)
      setError(err)
      toast.error(err.message || 'Error resetting password')
      throw err
    } finally {
      setIsLoading(false)
    }
  }

  /**
   * Update a user's password
   * @param {string} password - The new password
   * @returns {Promise<void>}
   */
  const updatePassword = async (password) => {
    try {
      setIsLoading(true)
      
      // Update the password
      const { error } = await supabase.auth.updateUser({
        password,
      })
      
      if (error) {
        throw error
      }
      
      toast.success('Password updated successfully!')
    } catch (err) {
      console.error('Error updating password:', err)
      setError(err)
      toast.error(err.message || 'Error updating password')
      throw err
    } finally {
      setIsLoading(false)
    }
  }

  /**
   * Connect a TikTok Shop account
   * @param {string} code - The OAuth code
   * @returns {Promise<void>}
   */
  const connectTikTokShop = async (code) => {
    try {
      setIsLoading(true)
      
      if (!user) {
        throw new Error('User not authenticated')
      }
      
      // Exchange the code for an access token
      const response = await fetch('/api/tiktok/connect', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ code }),
      })
      
      if (!response.ok) {
        const error = await response.json()
        throw new Error(error.message || 'Error connecting TikTok Shop')
      }
      
      const data = await response.json()
      
      // Update the user profile
      await supabase.from('user_profiles').update({
        tiktok_shop_id: data.shop_id,
        tiktok_access_token: data.access_token,
        tiktok_refresh_token: data.refresh_token,
        tiktok_token_expires_at: new Date(Date.now() + data.expires_in * 1000).toISOString(),
        tiktok_connected: true,
      }).eq('user_id', user.id)
      
      // Refresh the user profile
      const { data: profile } = await supabase
        .from('user_profiles')
        .select('*')
        .eq('user_id', user.id)
        .single()
      
      setUserProfile(profile || null)
      
      toast.success('TikTok Shop connected successfully!')
    } catch (err) {
      console.error('Error connecting TikTok Shop:', err)
      setError(err)
      toast.error(err.message || 'Error connecting TikTok Shop')
      throw err
    } finally {
      setIsLoading(false)
    }
  }

  /**
   * Check if the user has connected their TikTok Shop account
   * @returns {boolean} - Whether the user has connected their TikTok Shop account
   */
  const hasTikTokShopConnected = () => {
    return !!userProfile?.tiktok_connected
  }

  /**
   * Get the user's subscription tier
   * @returns {string} - The user's subscription tier
   */
  const getSubscriptionTier = () => {
    return userProfile?.subscription_tier || 'free'
  }

  // Create the auth context value
  const value = {
    user,
    userProfile,
    isLoading,
    error,
    signUp,
    signIn,
    signOut,
    resetPassword,
    updatePassword,
    connectTikTokShop,
    hasTikTokShopConnected,
    getSubscriptionTier,
  }

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  )
}

export default AuthProvider

