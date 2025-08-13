"use client"

import { useState, useEffect, useCallback } from "react"
import { useRouter } from "next/navigation"

interface User {
  id: string
  email: string
  name: string
}

interface AuthState {
  user: User | null
  isLoading: boolean
  isAuthenticated: boolean
}

export function useAuth() {
  const [authState, setAuthState] = useState<AuthState>({
    user: null,
    isLoading: true,
    isAuthenticated: false,
  })
  const router = useRouter()

  const checkAuth = useCallback(async () => {
    setAuthState(prev => ({ ...prev, isLoading: true })) // ✅ show loading while checking
    try {
      const response = await fetch("/api/auth/me")

      if (response.ok) {
        const data = await response.json()
        setAuthState({
          user: data.user,
          isLoading: false,
          isAuthenticated: true,
        })
      } else {
        setAuthState({
          user: null,
          isLoading: false,
          isAuthenticated: false,
        })
      }
    } catch (error) {
      setAuthState({
        user: null,
        isLoading: false,
        isAuthenticated: false,
      })
    }
  }, [])

  const logout = useCallback(async () => {
    try {
      await fetch("/api/auth/logout", { method: "POST" })
      setAuthState({
        user: null,
        isLoading: false,
        isAuthenticated: false,
      })
      router.push("/login")
    } catch (error) {
      console.error("Logout error:", error)
    }
  }, [router])

  useEffect(() => {
    checkAuth()
  }, [checkAuth])

  return {
    ...authState,
    logout,
    checkAuth, // ✅ we’ll call this after login
  }
}
