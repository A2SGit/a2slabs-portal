"use client"

import * as React from "react"
import { useRouter } from "next/navigation"
import { createClient } from "@/lib/supabase"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { Target, Loader2 } from "lucide-react"
import { toast } from "sonner"
import { Toaster } from "@/components/ui/sonner"

export default function LoginPage() {
  const [username, setUsername] = React.useState("")
  const [password, setPassword] = React.useState("")
  const [loading, setLoading] = React.useState(false)
  const router = useRouter()
  const supabase = createClient()

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)

    try {
      // Query profiles table: match username + password
      const { data, error } = await supabase
        .from("profiles" as any)
        .select("id, username, role")
        .eq("username", username.trim())
        .eq("password", password)
        .single()

      if (error || !data) {
        throw new Error("Invalid username or password.")
      }

      const user = data as any

      // Store session in a cookie (expires in 1 day)
      const session = JSON.stringify({ id: user.id, username: user.username, role: user.role })
      document.cookie = `crm_session=${encodeURIComponent(session)}; path=/; max-age=86400; SameSite=Lax`

      toast.success("Login successful", {
        description: `Welcome back, ${user.username}!`,
      })

      router.push("/dashboard")
    } catch (error: any) {
      toast.error("Authentication failed", {
        description: error.message,
      })
    } finally {
      setLoading(false)
    }
  }

  return (
    <>
      <Toaster position="top-right" richColors />
      <div className="min-h-screen flex items-center justify-center bg-[#FAFAFA] p-4">
        <div className="w-full max-w-md space-y-8">
          <div className="flex flex-col items-center text-center space-y-2">
            <div className="h-12 w-12 rounded-xl bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center text-white shadow-lg shadow-blue-200 mb-2">
              <Target className="h-6 w-6" />
            </div>
            <h1 className="text-2xl font-bold tracking-tight">A2S Labs</h1>
            <p className="text-muted-foreground text-sm uppercase tracking-widest font-medium">Internal CRM Portal</p>
          </div>

          <Card className="border-none shadow-xl shadow-zinc-200/50 bg-white">
            <CardHeader className="space-y-1">
              <CardTitle className="text-xl">Welcome back</CardTitle>
              <CardDescription>
                Sign in with your username and password
              </CardDescription>
            </CardHeader>
            <form onSubmit={handleLogin}>
              <CardContent className="grid gap-4">
                <div className="grid gap-2">
                  <Label htmlFor="username">Username</Label>
                  <Input
                    id="username"
                    type="text"
                    placeholder="e.g. azeem"
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    required
                    autoComplete="username"
                    className="bg-zinc-50/50"
                  />
                </div>
                <div className="grid gap-2">
                  <Label htmlFor="password">Password</Label>
                  <Input
                    id="password"
                    type="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                    autoComplete="current-password"
                    className="bg-zinc-50/50"
                  />
                </div>
              </CardContent>
              <CardFooter className="flex flex-col gap-4">
                <Button
                  type="submit"
                  className="w-full bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white h-11 font-semibold"
                  disabled={loading}
                >
                  {loading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : "Sign In"}
                </Button>
                <p className="text-center text-xs text-muted-foreground px-8">
                  Authorized staff only. Contact your administrator if you need access.
                </p>
              </CardFooter>
            </form>
          </Card>
        </div>
      </div>
    </>
  )
}
