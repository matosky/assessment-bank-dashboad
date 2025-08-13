"use client"

import { useState, useEffect, useCallback, useRef } from "react"

interface SessionTimeoutOptions {
  timeoutMinutes?: number
  warningMinutes?: number
  onTimeout: () => void
  onWarning?: () => void
}

export function useSessionTimeout({
  timeoutMinutes = 5,
  warningMinutes = 4.5,
  onTimeout,
  onWarning,
}: SessionTimeoutOptions) {
  const [isWarningShown, setIsWarningShown] = useState(false)
  const timeoutRef = useRef<NodeJS.Timeout>()
  const warningRef = useRef<NodeJS.Timeout>()

  const resetTimer = useCallback(() => {
    // Clear existing timers
    if (timeoutRef.current) clearTimeout(timeoutRef.current)
    if (warningRef.current) clearTimeout(warningRef.current)

    setIsWarningShown(false)

    // Set warning timer
    warningRef.current = setTimeout(
      () => {
        setIsWarningShown(true)
        onWarning?.()
      },
      warningMinutes * 60 * 1000,
    )

    // Set timeout timer
    timeoutRef.current = setTimeout(
      () => {
        onTimeout()
      },
      timeoutMinutes * 60 * 1000,
    )
  }, [timeoutMinutes, warningMinutes, onTimeout, onWarning])

  const extendSession = useCallback(() => {
    resetTimer()
  }, [resetTimer])

  useEffect(() => {
    const events = ["mousedown", "mousemove", "keypress", "scroll", "touchstart"]

    const resetOnActivity = () => {
      if (!isWarningShown) {
        resetTimer()
      }
    }

    // Start the timer
    resetTimer()

    // Add event listeners
    events.forEach((event) => {
      document.addEventListener(event, resetOnActivity, true)
    })

    return () => {
      // Cleanup
      if (timeoutRef.current) clearTimeout(timeoutRef.current)
      if (warningRef.current) clearTimeout(warningRef.current)

      events.forEach((event) => {
        document.removeEventListener(event, resetOnActivity, true)
      })
    }
  }, [resetTimer, isWarningShown])

  return {
    isWarningShown,
    extendSession,
  }
}
