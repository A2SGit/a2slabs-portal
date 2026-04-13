"use client"

import * as React from "react"
import { useRouter } from "next/navigation"
import { createClient } from "@/lib/supabase"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { Target, Loader2, Eye, EyeOff, Lock, User, Globe, LayoutGrid } from "lucide-react"
import { toast } from "sonner"
import { ThemeToggle } from "@/components/theme-toggle"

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
    <div className="min-h-screen relative flex flex-col md:grid md:grid-cols-2 bg-background overflow-hidden selection:bg-primary/30">
      {/* Aurora Background (Shared) */}
      <div className="absolute inset-0 z-0 overflow-hidden pointer-events-none">
        <div className="mesh-blob bg-primary -top-20 -left-20 w-[600px] h-[600px] blur-[140px]" />
        <div className="mesh-blob bg-accent -bottom-40 -right-20 w-[500px] h-[500px] blur-[160px] opacity-10" />
        <div 
          className="absolute inset-0 opacity-[0.03] pointer-events-none mix-blend-overlay" 
          style={{ backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 200 200' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noiseFilter'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.65' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23noiseFilter)'/%3E%3C/svg%3E")` }} 
        />
      </div>

      {/* Theme Toggle */}
      <div className="absolute top-6 right-6 z-50">
        <ThemeToggle />
      </div>

      {/* Left Pane: Branding (Desktop Only) */}
      <div className="hidden md:flex relative z-10 flex-col items-center justify-center p-12 overflow-hidden border-r border-border/10">
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] bg-primary/5 rounded-full blur-[200px]" />
        
        <div className="relative space-y-8 max-w-md animate-in fade-in slide-in-from-left-8 duration-1000">
          <div className="flex items-center gap-4">
            <div className="flex h-14 w-14 items-center justify-center rounded-[22px] bg-primary text-primary-foreground shadow-2xl shadow-primary/20 ring-1 ring-white/20">
              <Target className="h-8 w-8" />
            </div>
            <div>
              <h2 className="text-sm font-black uppercase tracking-[0.4em] text-primary">Intelligence</h2>
              <div className="h-px w-12 bg-primary/30 mt-1" />
            </div>
          </div>
          
          <div className="space-y-4">
            <h1 className="text-7xl font-black tracking-tight leading-[0.9]">
              A2S<br />LABS
            </h1>
            <p className="text-lg text-muted-foreground font-medium leading-relaxed max-w-xs">
              Next-generation CRM for high-performance enterprise teams.
            </p>
          </div>

          <div className="flex items-center gap-6 pt-4">
            <div className="flex flex-col">
              <span className="text-2xl font-bold">12k+</span>
              <span className="text-[10px] font-black uppercase tracking-widest text-muted-foreground opacity-60">Leads Managed</span>
            </div>
            <div className="h-8 w-px bg-border/20" />
            <div className="flex flex-col">
              <span className="text-2xl font-bold">99.9%</span>
              <span className="text-[10px] font-black uppercase tracking-widest text-muted-foreground opacity-60">Uptime Reliability</span>
            </div>
          </div>
        </div>
      </div>

      {/* Right Pane: Login Form */}
      <div className="relative z-10 flex flex-col items-center justify-center p-4 md:p-12 lg:p-24 overflow-y-auto min-h-screen">
        {/* Mobile Header */}
        <div className="md:hidden flex flex-col items-center mb-12 animate-in fade-in slide-in-from-top-4 duration-700">
          <div className="h-16 w-16 rounded-2xl bg-primary flex items-center justify-center text-primary-foreground shadow-2xl shadow-primary/20 mb-4">
            <Target className="h-8 w-8" />
          </div>
          <h1 className="text-3xl font-black tracking-tight uppercase">A2S Labs</h1>
          <p className="text-muted-foreground text-[10px] font-black tracking-[0.4em] uppercase opacity-70">Intelligence CRM</p>
        </div>

        <div className="w-full max-w-[440px] animate-in fade-in slide-in-from-bottom-8 duration-1000 delay-150">
          <Card className="glass-card bg-card/40 border-border/50 shadow-3xl rounded-[32px] overflow-hidden">
            <CardHeader className="space-y-2 pb-8 pt-10 text-center border-b border-border/10 bg-muted/5">
              <CardTitle className="text-3xl font-bold tracking-tight">Welcome Back</CardTitle>
              <CardDescription className="text-muted-foreground text-sm font-medium">
                Enter your credentials to access your secure portal
              </CardDescription>
            </CardHeader>
            <form onSubmit={handleLogin}>
              <CardContent className="grid gap-6 px-8 pt-10 pb-10">
                <div className="grid gap-2.5">
                  <Label className="text-[11px] font-black uppercase tracking-[0.2em] text-muted-foreground ml-1.5 opacity-80">Username</Label>
                  <div className="relative group/field">
                    <User className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground group-focus-within/field:text-primary transition-colors" />
                    <Input
                      id="username"
                      type="text"
                      placeholder="Your registered username"
                      value={username}
                      onChange={(e) => setUsername(e.target.value)}
                      required
                      autoComplete="username"
                      className="bg-muted/40 border-border/60 focus:bg-background focus:border-primary focus:ring-4 focus:ring-primary/10 h-13 pl-12 text-base transition-all rounded-2xl placeholder:opacity-40"
                    />
                  </div>
                </div>
                
                <div className="grid gap-2.5">
                  <Label className="text-[11px] font-black uppercase tracking-[0.2em] text-muted-foreground ml-1.5 opacity-80">Password</Label>
                  <div className="relative group/field">
                    <Lock className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground group-focus-within/field:text-primary transition-colors" />
                    <Input
                      id="password"
                      type={showPassword ? "text" : "password"}
                      placeholder="••••••••"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      required
                      autoComplete="current-password"
                      className="bg-muted/40 border-border/60 focus:bg-background focus:border-primary focus:ring-4 focus:ring-primary/10 h-13 pl-12 pr-12 text-base transition-all rounded-2xl placeholder:opacity-40"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-4 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground p-1.5 rounded-xl hover:bg-muted/50 transition-all opacity-60 hover:opacity-100"
                    >
                      {showPassword ? <EyeOff className="h-4.5 w-4.5" /> : <Eye className="h-4.5 w-4.5" />}
                    </button>
                  </div>
                </div>
                
                <div className="pt-2">
                  <Button
                    type="submit"
                    className="w-full relative overflow-hidden bg-primary hover:bg-primary/90 text-primary-foreground h-13 text-base font-bold shadow-2xl shadow-primary/30 transition-all rounded-2xl hover:scale-[1.01] active:scale-[0.99] group/btn"
                    disabled={loading}
                  >
                    <span className="absolute inset-0 bg-gradient-to-r from-transparent via-white/10 to-transparent -translate-x-[100%] group-hover/btn:animate-shimmer duration-1000" />
                    {loading ? (
                      <div className="flex items-center gap-2.5">
                        <Loader2 className="h-5 w-5 animate-spin" />
                        <span>Authorizing...</span>
                      </div>
                    ) : "Sign in to Dashboard"}
                  </Button>
                </div>
              </CardContent>

              <CardFooter className="flex flex-col gap-8 px-8 pb-10 pt-6 border-t border-border/10 bg-muted/5">
                <div className="flex items-center justify-center gap-4 w-full">
                  <div className="h-px flex-1 bg-border/40" />
                  <span className="text-[9px] text-muted-foreground font-black uppercase tracking-[0.3em] opacity-40">Enterprise SS0</span>
                  <div className="h-px flex-1 bg-border/40" />
                </div>
                
                <div className="grid grid-cols-2 gap-4 w-full">
                  <Button variant="outline" className="h-12 rounded-xl bg-background/40 border-border/50 hover:bg-background">
                    <Globe className="h-4 w-4 mr-2" />
                    Google
                  </Button>
                  <Button variant="outline" className="h-12 rounded-xl bg-background/40 border-border/50 hover:bg-background">
                    <LayoutGrid className="h-4 w-4 mr-2" />
                    Azure
                  </Button>
                </div>
                
                <p className="text-center text-[10px] font-bold uppercase tracking-[0.2em] text-muted-foreground opacity-50">
                  SECURE ACCESS &copy; {new Date().getFullYear()} A2S LABS
                </p>
              </CardFooter>
            </form>
          </Card>
        </div>
      </div>
    </div>
  )
}
