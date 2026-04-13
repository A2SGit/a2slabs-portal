"use client"

import * as React from "react"
import { usePathname } from "next/navigation"
import {
  Briefcase,
  LayoutDashboard,
  Target,
  Users,
  Upload,
  UserCircle,
  LogOut,
  ChevronUp,
  BookUser,
} from "lucide-react"

import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarRail,
} from "@/components/ui/sidebar"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { useAuth } from "@/components/auth-provider"

const navItems = [
  {
    title: "Dashboard",
    url: "/dashboard",
    icon: LayoutDashboard,
    roles: ["Admin"],
  },
  {
    title: "Leads",
    url: "/leads",
    icon: Target,
    roles: ["Admin", "Sales"],
  },
  {
    title: "Progress",
    url: "/progress",
    icon: Briefcase,
    roles: ["Admin"],
  },
  {
    title: "Contacts",
    url: "/contacts",
    icon: BookUser,
    roles: ["Admin", "Sales"],
  },
  {
    title: "Upload",
    url: "/upload",
    icon: Upload,
    roles: ["Admin", "Sales"],
  },
  {
    title: "Users",
    url: "/users",
    icon: Users,
    roles: ["Admin"],
  },
]

export function AppSidebar({ ...props }: React.ComponentProps<typeof Sidebar>) {
  const pathname = usePathname()
  const { user, loading, role, signOut } = useAuth()

  // During loading, show a simplified menu or nothing to prevent layout shift
  if (loading) {
    return (
      <Sidebar collapsible="icon" {...props} className="border-r border-border bg-sidebar animate-pulse">
        <SidebarHeader className="p-4" />
        <SidebarContent />
      </Sidebar>
    )
  }

  const filteredNav = navItems.filter(item => {
    if (!item.roles) return false
    return item.roles.includes(role)
  })

  return (
    <Sidebar collapsible="icon" {...props} className="border-r border-border bg-sidebar">
      <SidebarHeader className="p-4 group-data-[collapsible=icon]:p-0 group-data-[collapsible=icon]:min-h-[4rem] group-data-[collapsible=icon]:flex group-data-[collapsible=icon]:items-center group-data-[collapsible=icon]:justify-center transition-all">
        <a href="/dashboard" className="flex flex-row items-center gap-3">
          <div className="flex aspect-square size-8 shrink-0 items-center justify-center rounded-lg bg-primary text-primary-foreground shadow-sm">
            <Target className="size-4" />
          </div>
          <span className="font-bold text-lg text-sidebar-foreground truncate group-data-[collapsible=icon]:hidden">A2S Labs</span>
        </a>
      </SidebarHeader>
      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupLabel className="px-4 text-[10px] font-bold text-muted-foreground uppercase tracking-[0.2em] mb-2 opacity-70">Main Menu</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu className="px-2">
              {filteredNav.map((item) => {
                const isActive = pathname === item.url || pathname.startsWith(`${item.url}/`)
                const Icon = item.icon

                return (
                  <SidebarMenuItem key={item.title}>
                    <SidebarMenuButton
                      asChild
                      isActive={isActive}
                      tooltip={item.title}
                    >
                      <a href={item.url}>
                        <Icon className={isActive ? "text-primary" : "text-muted-foreground"} />
                        <span>{item.title}</span>
                      </a>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                )
              })}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>
      <SidebarFooter className="p-4 border-t border-border bg-zinc-50/50">
        <SidebarMenu>
          <SidebarMenuItem>
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <SidebarMenuButton className="h-12 hover:bg-zinc-100 transition-colors w-full">
                  <div className="flex items-center gap-3 w-full">
                    <div className="h-8 w-8 rounded-full bg-primary/15 flex items-center justify-center text-primary border border-primary/20">
                      <UserCircle className="h-5 w-5" />
                    </div>
                    <div className="flex flex-col gap-0.5 text-left flex-1 overflow-hidden">
                      <span className="text-sm font-medium text-foreground truncate">{user?.username || "User"}</span>
                      <span className="text-[10px] text-primary font-bold uppercase tracking-wider">{role}</span>
                    </div>
                    <ChevronUp className="size-4 text-muted-foreground" />
                  </div>
                </SidebarMenuButton>
              </DropdownMenuTrigger>
              <DropdownMenuContent side="top" align="start" className="w-[200px] mb-2">
                <DropdownMenuLabel className="px-2 py-1.5 text-xs text-muted-foreground font-bold uppercase tracking-wider">Account</DropdownMenuLabel>
                <DropdownMenuItem className="gap-2 cursor-pointer">
                  <UserCircle className="h-4 w-4" />
                  Profile Settings
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem 
                  onClick={() => signOut()}
                  className="gap-2 text-destructive focus:text-destructive cursor-pointer"
                >
                  <LogOut className="h-4 w-4" />
                  Logout
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarFooter>
      <SidebarRail />
    </Sidebar>
  )
}
