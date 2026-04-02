"use client"

import * as React from "react"
import { useRouter } from "next/navigation"
import { createClient } from "@/lib/supabase"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { Target, Loader2, Eye, EyeOff } from "lucide-react"
import { toast } from "sonner"
import { Toaster } from "@/components/ui/sonner"

export default function LoginPage() {
  const [username, setUsername] = React.useState("")
  const [password, setPassword] = React.useState("")
  const [showPassword, setShowPassword] = React.useState(false)
  const [loading, setLoading] = React.useState(false)
  const router = useRouter()
  const supabase = createClient()

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)

    try {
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
      <div className="min-h-screen flex items-center justify-center p-4 relative overflow-hidden bg-zinc-950">
        {/* Animated Background Elements */}
        <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-blue-600/20 rounded-full blur-[120px] animate-pulse" />
        <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-indigo-600/20 rounded-full blur-[120px] animate-pulse" style={{ animationDelay: '1s' }} />
        
        <div className="w-full max-w-[400px] z-10">
          <div className="flex flex-col items-center text-center space-y-2 mb-8">
            <div className="h-14 w-14 rounded-2xl bg-white/10 backdrop-blur-xl border border-white/20 flex items-center justify-center text-white shadow-2xl mb-4">
              <Target className="h-7 w-7 text-blue-400" />
            </div>
            <h1 className="text-3xl font-bold tracking-tight text-white px-2">A2S Labs Portal</h1>
            <p className="text-zinc-400 text-xs uppercase tracking-[0.3em] font-semibold">Intelligence & Growth</p>
          </div>

          <Card className="border-white/10 shadow-2xl bg-black/40 backdrop-blur-2xl text-white overflow-hidden relative">
            <div className="absolute inset-0 bg-gradient-to-br from-white/5 to-transparent pointer-events-none" />
            <CardHeader className="space-y-1 pb-4">
              <CardTitle className="text-xl font-bold">Sign In</CardTitle>
              <CardDescription className="text-zinc-400">
                Enter your credentials to access the internal CRM
              </CardDescription>
            </CardHeader>
            <form onSubmit={handleLogin}>
              <CardContent className="grid gap-5">
                <div className="grid gap-2">
                  <Label htmlFor="username" className="text-zinc-300 text-xs font-medium uppercase tracking-wider">Username</Label>
                  <Input
                    id="username"
                    type="text"
                    placeholder="Username"
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    required
                    autoComplete="username"
                    className="bg-white/5 border-white/10 focus:border-blue-500/50 focus:ring-blue-500/20 h-11 text-sm placeholder:text-zinc-600"
                  />
                </div>
                <div className="grid gap-2">
                  <Label htmlFor="password" className="text-zinc-300 text-xs font-medium uppercase tracking-wider">Password</Label>
                  <div className="relative">
                    <Input
                      id="password"
                      type={showPassword ? "text" : "password"}
                      placeholder="••••••••"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      required
                      autoComplete="current-password"
                      className="bg-white/5 border-white/10 focus:border-blue-500/50 focus:ring-blue-500/20 h-11 text-sm pr-10 placeholder:text-zinc-600"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-zinc-500 hover:text-zinc-300 transition-colors"
                    >
                      {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                    </button>
                  </div>
                </div>
              </CardContent>
              <CardFooter className="flex flex-col gap-4 mt-2">
                <Button
                  type="submit"
                  className="w-full bg-blue-600 hover:bg-blue-500 text-white h-11 font-bold shadow-lg shadow-blue-900/20 transition-all active:scale-[0.98]"
                  disabled={loading}
                >
                  {loading ? (
                    <div className="flex items-center gap-2">
                      <Loader2 className="h-4 w-4 animate-spin" />
                      <span>Authenticating...</span>
                    </div>
                  ) : "Access Portal"}
                </Button>
                <div className="pt-2">
                  <p className="text-center text-[10px] text-zinc-500 uppercase tracking-widest leading-relaxed">
                    A2S Labs Proprietary System<br/>Strictly Authorized Access Only
                  </p>
                </div>
              </CardFooter>
            </form>
          </Card>
        </div>
      </div>
    </>
  )
}
