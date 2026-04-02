"use client"

import * as React from "react"
import { useRouter } from "next/navigation"
import { UserRole } from "@/types/database"

interface SessionUser {
  id: string
  username: string
  role: UserRole
}

interface AuthContextType {
  user: SessionUser | null
  loading: boolean
  role: UserRole
  signOut: () => void
}

const AuthContext = React.createContext<AuthContextType | undefined>(undefined)

function getSessionFromCookie(): SessionUser | null {
  if (typeof document === "undefined") return null
  const match = document.cookie.match(/crm_session=([^;]+)/)
  if (!match) return null
  try {
    return JSON.parse(decodeURIComponent(match[1])) as SessionUser
  } catch {
    return null
  }
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = React.useState<SessionUser | null>(null)
  const [loading, setLoading] = React.useState(true)
  const router = useRouter()

  React.useEffect(() => {
    const session = getSessionFromCookie()
    setUser(session)
    setLoading(false)
  }, [])

  const signOut = () => {
    // Clear the session cookie
    document.cookie = "crm_session=; path=/; max-age=0"
    setUser(null)
    router.push("/login")
  }

  const role: UserRole = user?.role ?? "Sales"

  return (
    <AuthContext.Provider value={{ user, loading, role, signOut }}>
      {children}
    </AuthContext.Provider>
  )
}

export const useAuth = () => {
  const context = React.useContext(AuthContext)
  if (context === undefined) {
    throw new Error("useAuth must be used within an AuthProvider")
  }
  return context
}
