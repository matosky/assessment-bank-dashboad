"use client"

import { createContext, useContext, type ReactNode } from "react"
import { useAuth } from "@/hooks/useAuth"
import { useSessionTimeout } from "@/hooks/useSessionTimeout"
import { SessionTimeoutModal } from "./SessionTimeoutModal"

interface AuthContextType {
  user: any
  isLoading: boolean
  isAuthenticated: boolean
  logout: () => void
  checkAuth: () => void
}

const AuthContext = createContext<AuthContextType | undefined>(undefined)

export function AuthProvider({ children }: { children: ReactNode }) {
  const auth = useAuth()
  

  const { isWarningShown, extendSession } = useSessionTimeout({
    timeoutMinutes: 5,
    warningMinutes: 4.5,
    onTimeout: auth.logout,
    onWarning: () => {
      // Warning is handled by the modal
    },
  })

  return (
    <AuthContext.Provider value={auth}>
      {children}
      <SessionTimeoutModal
        isOpen={isWarningShown && auth.isAuthenticated}
        onExtend={extendSession}
        onLogout={auth.logout}
      />
    </AuthContext.Provider>
  )
}

export function useAuthContext() {
  const context = useContext(AuthContext)
  if (context === undefined) {
    throw new Error("useAuthContext must be used within an AuthProvider")
  }
  return context
}
