import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Target, CheckCircle2, Clock, IndianRupee, CalendarClock, Phone } from "lucide-react"
import { getDashboardStats } from "@/lib/actions/dashboard"
import { LeadsChart } from "@/components/leads-chart"

export const dynamic = "force-dynamic"

function formatFollowUpDate(dateStr: string): { label: string; variant: "overdue" | "today" | "soon" | "normal" } {
  const today = new Date()
  today.setHours(0, 0, 0, 0)
  const followUp = new Date(dateStr + "T00:00:00")
  const diffDays = Math.round((followUp.getTime() - today.getTime()) / (1000 * 60 * 60 * 24))

  if (diffDays < 0) return { label: `${Math.abs(diffDays)}d overdue`, variant: "overdue" }
  if (diffDays === 0) return { label: "Today", variant: "today" }
  if (diffDays === 1) return { label: "Tomorrow", variant: "soon" }
  if (diffDays <= 3) return { label: `In ${diffDays} days`, variant: "soon" }
  return { label: `In ${diffDays} days`, variant: "normal" }
}

function formatDate(dateStr: string): string {
  const d = new Date(dateStr + "T00:00:00")
  return d.toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" })
}

export default async function DashboardPage() {
  const stats = await getDashboardStats()

  return (
    <div className="flex flex-col gap-4">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-foreground">Dashboard</h1>
        <p className="text-sm text-muted-foreground">Welcome back to your A2S Labs command center.</p>
      </div>

      {/* Stat cards */}
      <div className="grid gap-3 md:grid-cols-2 lg:grid-cols-4">
        <Card className="bg-card">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Leads</CardTitle>
            <Target className="h-4 w-4 text-primary" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.totalLeads}</div>
            <p className="text-xs text-muted-foreground">Active prospects in pipeline</p>
          </CardContent>
        </Card>
        <Card className="bg-card">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Contacted</CardTitle>
            <Clock className="h-4 w-4 text-blue-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.contactedCount}</div>
            <p className="text-xs text-muted-foreground">
              {stats.totalLeads > 0
                ? `${Math.round((stats.contactedCount / stats.totalLeads) * 100)}% outreach rate`
                : "0% outreach rate"}
            </p>
          </CardContent>
        </Card>
        <Card className="bg-card">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Converted</CardTitle>
            <CheckCircle2 className="h-4 w-4 text-green-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.convertedCount}</div>
            <p className="text-xs text-muted-foreground">Successfully closed deals</p>
          </CardContent>
        </Card>
        <Card className="bg-card">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Revenue</CardTitle>
            <IndianRupee className="h-4 w-4 text-indigo-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">₹{stats.totalRevenue.toLocaleString()}</div>
            <p className="text-xs text-muted-foreground">Realized from completed projects</p>
          </CardContent>
        </Card>
      </div>

      {/* Chart + Recent Activity */}
      <div className="grid gap-3 md:grid-cols-2 lg:grid-cols-7">
        <Card className="lg:col-span-4">
          <CardHeader>
            <CardTitle>Conversion Trends</CardTitle>
          </CardHeader>
          <CardContent className="pl-2 pt-4">
            <LeadsChart data={stats.statusDistribution || []} />
          </CardContent>
        </Card>
        <Card className="lg:col-span-3">
          <CardHeader className="py-3">
            <CardTitle className="text-base">Recent Activity</CardTitle>
          </CardHeader>
          <CardContent className="pb-4">
            <div className="space-y-4">
              {stats.recentActivity.map((activity: any) => (
                <div key={activity.id} className="flex items-center gap-4">
                  <div className="h-9 w-9 rounded-full bg-primary/10 flex items-center justify-center shrink-0">
                    <Target className="h-4 w-4 text-primary" />
                  </div>
                  <div className="flex-1 space-y-1 min-w-0">
                    <p className="text-sm font-medium leading-none truncate">
                      New Lead: {activity.name}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      {new Date(activity.time).toLocaleDateString()}
                    </p>
                  </div>
                  <div
                    className={`text-xs font-medium shrink-0 ${
                      activity.status === "New" ? "text-green-500" : "text-muted-foreground"
                    }`}
                  >
                    {activity.status}
                  </div>
                </div>
              ))}
              {stats.recentActivity.length === 0 && (
                <p className="text-sm text-muted-foreground text-center py-10 italic">
                  No recent activity found.
                </p>
              )}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Upcoming Follow-ups widget */}
      <Card>
        <CardHeader className="py-4 flex flex-row items-center justify-between">
          <CardTitle className="text-base flex items-center gap-2">
            <CalendarClock className="h-4 w-4 text-amber-500" />
            Upcoming Follow-ups
          </CardTitle>
          {stats.upcomingFollowUps.length > 0 && (
            <Badge
              variant="secondary"
              className="bg-amber-50 text-amber-700 border-amber-200 text-[10px] font-semibold"
            >
              {stats.upcomingFollowUps.length} scheduled
            </Badge>
          )}
        </CardHeader>
        <CardContent className="pb-4">
          {stats.upcomingFollowUps.length === 0 ? (
            <div className="text-center py-6">
              <CalendarClock className="h-8 w-8 text-muted-foreground/25 mx-auto mb-2" />
              <p className="text-sm text-muted-foreground">No follow-ups scheduled.</p>
              <p className="text-xs text-muted-foreground/60 mt-0.5">
                Mark contacts as Follow Up on the Contacts page.
              </p>
            </div>
          ) : (
            <div className="divide-y divide-border">
              {stats.upcomingFollowUps.map((fu: any) => {
                const { label, variant } = formatFollowUpDate(fu.follow_up_date)
                const labelColor =
                  variant === "overdue"
                    ? "text-red-600 bg-red-50 border-red-200"
                    : variant === "today"
                    ? "text-amber-600 bg-amber-50 border-amber-200"
                    : variant === "soon"
                    ? "text-blue-600 bg-blue-50 border-blue-200"
                    : "text-muted-foreground bg-muted border-border"

                return (
                  <div
                    key={fu.id}
                    className="flex items-center gap-3 py-3 first:pt-0 last:pb-0"
                  >
                    <div className="h-8 w-8 rounded-full bg-amber-50 flex items-center justify-center shrink-0">
                      <CalendarClock className="h-3.5 w-3.5 text-amber-500" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium leading-tight truncate">
                        {fu.business_name || "Unnamed Contact"}
                      </p>
                      <div className="flex items-center gap-2 mt-0.5">
                        {fu.phone_number && (
                          <span className="text-xs text-muted-foreground font-mono flex items-center gap-0.5">
                            <Phone className="h-2.5 w-2.5" />
                            {fu.phone_number}
                          </span>
                        )}
                        {fu.upload_category && (
                          <span className="text-[10px] text-primary/70 font-medium">
                            {fu.upload_category}
                          </span>
                        )}
                      </div>
                    </div>
                    <div className="text-right shrink-0">
                      <Badge
                        variant="outline"
                        className={`text-[10px] font-semibold px-1.5 py-0 ${labelColor}`}
                      >
                        {label}
                      </Badge>
                      <p className="text-[10px] text-muted-foreground mt-0.5">
                        {formatDate(fu.follow_up_date)}
                      </p>
                    </div>
                  </div>
                )
              })}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
