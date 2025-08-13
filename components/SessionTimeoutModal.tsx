"use client"

import { useState, useEffect } from "react"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { AlertTriangle } from "lucide-react"

interface SessionTimeoutModalProps {
  isOpen: boolean
  onExtend: () => void
  onLogout: () => void
}

export function SessionTimeoutModal({ isOpen, onExtend, onLogout }: SessionTimeoutModalProps) {
  const [countdown, setCountdown] = useState(30)

  useEffect(() => {
    if (!isOpen) {
      setCountdown(30)
      return
    }

    const timer = setInterval(() => {
      setCountdown((prev) => {
        if (prev <= 1) {
          onLogout()
          return 0
        }
        return prev - 1
      })
    }, 1000)

    return () => clearInterval(timer)
  }, [isOpen, onLogout])

  return (
    <Dialog open={isOpen}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <AlertTriangle className="h-5 w-5 text-amber-500" />
            Session Timeout Warning
          </DialogTitle>
          <DialogDescription>
            Your session will expire in <strong>{countdown} seconds</strong> due to inactivity. Would you like to extend
            your session?
          </DialogDescription>
        </DialogHeader>
        <DialogFooter className="flex gap-2">
          <Button variant="outline" onClick={onLogout}>
            Logout Now
          </Button>
          <Button onClick={onExtend}>Extend Session</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
