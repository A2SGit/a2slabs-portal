"use client"

import * as React from "react"
import { useRouter } from "next/navigation"
import { createClient } from "@/lib/supabase"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { Target, Loader2, Eye, EyeOff, Lock, User } from "lucide-react"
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
      <div className="min-h-screen flex items-center justify-center p-4 relative overflow-hidden bg-[#F9FAFB]">
        {/* Soft Modern Background Elements */}
        <div className="absolute top-0 left-0 w-full h-full opacity-10 pointer-events-none">
          <div className="absolute -top-[20%] -left-[10%] w-[70%] h-[70%] bg-blue-400 rounded-full blur-[120px]" />
          <div className="absolute -bottom-[20%] -right-[10%] w-[60%] h-[60%] bg-indigo-300 rounded-full blur-[120px]" />
        </div>
        
        <div className="w-full max-w-[420px] z-10">
          <div className="flex flex-col items-center text-center space-y-3 mb-10">
            <div className="h-16 w-16 rounded-2xl bg-white flex items-center justify-center text-blue-600 shadow-xl shadow-blue-100/50 border border-zinc-100 mb-2">
              <Target className="h-8 w-8" />
            </div>
            <div className="space-y-1">
              <h1 className="text-3xl font-black tracking-tight text-zinc-900">A2S Labs</h1>
              <p className="text-zinc-500 text-sm font-medium tracking-[0.2em] uppercase">Intelligence CRM</p>
            </div>
          </div>

          <Card className="border-none shadow-[0_20px_50px_rgba(0,0,0,0.08)] bg-white/80 backdrop-blur-xl overflow-hidden rounded-3xl">
            <CardHeader className="space-y-1 pb-6 pt-8 text-center">
              <CardTitle className="text-2xl font-bold text-zinc-900">Welcome Back</CardTitle>
              <CardDescription className="text-zinc-500 font-medium">
                Please enter your credentials to sign in
              </CardDescription>
            </CardHeader>
            <form onSubmit={handleLogin}>
              <CardContent className="grid gap-6 px-8">
                <div className="grid gap-2">
                  <div className="relative group">
                    <User className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-zinc-400 group-focus-within:text-blue-500 transition-colors" />
                    <Input
                      id="username"
                      type="text"
                      placeholder="Username"
                      value={username}
                      onChange={(e) => setUsername(e.target.value)}
                      required
                      autoComplete="username"
                      className="bg-zinc-50/50 border-zinc-200 focus:bg-white focus:border-blue-600 focus:ring-4 focus:ring-blue-100 h-13 pl-10 text-base transition-all rounded-xl"
                    />
                  </div>
                </div>
                <div className="grid gap-2">
                  <div className="relative group">
                    <Lock className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-zinc-400 group-focus-within:text-blue-500 transition-colors" />
                    <Input
                      id="password"
                      type={showPassword ? "text" : "password"}
                      placeholder="Password"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      required
                      autoComplete="current-password"
                      className="bg-zinc-50/50 border-zinc-200 focus:bg-white focus:border-blue-600 focus:ring-4 focus:ring-blue-100 h-13 pl-10 pr-10 text-base transition-all rounded-xl"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-zinc-400 hover:text-zinc-600 border-l border-zinc-200 pl-2 transition-colors ml-2"
                    >
                      {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                    </button>
                  </div>
                </div>
              </CardContent>
              <CardFooter className="flex flex-col gap-6 px-8 pb-10 pt-4">
                <Button
                  type="submit"
                  className="w-full bg-gradient-to-r from-blue-600 to-indigo-700 hover:from-blue-700 hover:to-indigo-800 text-white h-13 text-base font-bold shadow-lg shadow-blue-200 transition-all rounded-xl hover:scale-[1.02] active:scale-[0.98]"
                  disabled={loading}
                >
                  {loading ? (
                    <div className="flex items-center gap-2">
                      <Loader2 className="h-5 w-5 animate-spin" />
                      <span>Verifying...</span>
                    </div>
                  ) : "Sign in to Dashboard"}
                </Button>
                <div className="flex items-center justify-center gap-2 text-xs text-zinc-400 font-medium tracking-wide">
                  <div className="h-1 w-1 rounded-full bg-zinc-300" />
                  <span>SECURE ACCESS ONLY</span>
                  <div className="h-1 w-1 rounded-full bg-zinc-300" />
                </div>
              </CardFooter>
            </form>
          </Card>
          
          <p className="text-center mt-8 text-zinc-400 text-[10px] font-bold uppercase tracking-widest">
            &copy; 2026 A2S Labs. All Rights Reserved.
          </p>
        </div>
      </div>
    </>
  )
}
