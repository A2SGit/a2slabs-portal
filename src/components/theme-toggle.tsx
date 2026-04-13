"use client"

import * as React from "react"
import { useTheme } from "next-themes"
import { Sun, Moon } from "lucide-react"

export function ThemeToggle() {
  const { resolvedTheme, setTheme } = useTheme()
  const [mounted, setMounted] = React.useState(false)

  React.useEffect(() => {
    setMounted(true)
  }, [])

  if (!mounted) {
    return (
      <div className="w-9 h-9 rounded-xl border border-border bg-muted animate-pulse" />
    )
  }

  const isDark = resolvedTheme === "dark"

  return (
    <button
      onClick={() => setTheme(isDark ? "light" : "dark")}
      aria-label={isDark ? "Switch to light mode" : "Switch to dark mode"}
      className={[
        "group relative flex h-9 w-9 items-center justify-center rounded-xl",
        "border border-border bg-background",
        "shadow-sm hover:shadow-md",
        "transition-all duration-300 ease-out",
        "hover:border-primary/40 hover:bg-primary/5",
        "active:scale-95",
        "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-1",
      ].join(" ")}
    >
      {/* Glow backdrop on hover */}
      <span
        className={[
          "absolute inset-0 rounded-xl opacity-0 group-hover:opacity-100 transition-opacity duration-300",
          isDark
            ? "bg-gradient-to-br from-amber-400/10 to-orange-400/10"
            : "bg-gradient-to-br from-indigo-400/10 to-violet-400/10",
        ].join(" ")}
      />

      {/* Icon wrapper — rotates on toggle */}
      <span
        className={[
          "relative z-10 flex items-center justify-center",
          "transition-all duration-500 ease-[cubic-bezier(0.34,1.56,0.64,1)]",
          isDark
            ? "rotate-0 text-amber-400"
            : "-rotate-90 text-indigo-500",
        ].join(" ")}
      >
        {isDark ? (
          <Sun className="h-[1.05rem] w-[1.05rem] drop-shadow-[0_0_6px_rgba(251,191,36,0.6)]" strokeWidth={2} />
        ) : (
          <Moon className="h-[1.05rem] w-[1.05rem] drop-shadow-[0_0_6px_rgba(99,102,241,0.5)]" strokeWidth={2} />
        )}
      </span>
    </button>
  )
}
