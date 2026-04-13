"use client"

import React, { useState, useEffect, useMemo } from "react"
import { format, parseISO, differenceInCalendarDays } from "date-fns"
import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow,
} from "@/components/ui/table"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Card, CardContent } from "@/components/ui/card"
import { Calendar } from "@/components/ui/calendar"
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter,
} from "@/components/ui/dialog"
import {
  AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent,
  AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle,
} from "@/components/ui/alert-dialog"
import {
  Phone, UserCheck, UserPlus, XCircle, Trash2, Search, Users, ChevronDown,
  MapPin, Globe, ExternalLink, Loader2, UserX, CheckCircle2, CircleDot,
  CalendarClock, CalendarCheck, RotateCcw,
} from "lucide-react"
import { RawUpload, ContactStatus } from "@/types/database"
import {
  updateContactStatus, addContactToLeads, deleteContact,
  setFollowUp, unmarkContactProcessed, removeFollowUp,
} from "@/lib/actions/uploads"
import { toast } from "sonner"

// ─── WhatsApp SVG ──────────────────────────────────────────────────────────────
const WhatsAppIcon = ({ className }: { className?: string }) => (
  <svg viewBox="0 0 24 24" className={className ?? "h-4 w-4"} fill="currentColor">
    <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z" />
  </svg>
)

// ─── Helpers ───────────────────────────────────────────────────────────────────

function cleanPhone(p: string) { return p.replace(/\D/g, "") }

/** Normalise null/undefined from pre-migration rows */
function resolveStatus(s: ContactStatus | null | undefined): ContactStatus {
  return s ?? "not_contacted"
}

function followUpLabel(dateStr: string): { text: string; cls: string } {
  const today = new Date(); today.setHours(0, 0, 0, 0)
  const diff = differenceInCalendarDays(new Date(dateStr + "T00:00:00"), today)
  if (diff < 0) return { text: `${Math.abs(diff)}d overdue`, cls: "text-red-600" }
  if (diff === 0) return { text: "Today", cls: "text-amber-600 font-semibold" }
  if (diff === 1) return { text: "Tomorrow", cls: "text-blue-600" }
  return { text: `In ${diff}d`, cls: "text-muted-foreground" }
}

function StatusBadge({ row }: { row: RawUpload }) {
  const s = resolveStatus(row.contact_status)
  switch (s) {
    case "not_contacted": return (
      <Badge variant="secondary" className="bg-zinc-100 text-zinc-500 border-zinc-200 text-[10px] gap-1 whitespace-nowrap">
        <CircleDot className="h-2.5 w-2.5" /> Not Contacted
      </Badge>
    )
    case "contacted": return (
      <Badge variant="secondary" className="bg-blue-50 text-blue-700 border-blue-200 text-[10px] gap-1 whitespace-nowrap">
        <UserCheck className="h-2.5 w-2.5" /> Contacted
      </Badge>
    )
    case "follow_up": {
      const rel = row.follow_up_date ? followUpLabel(row.follow_up_date) : null
      return (
        <div className="flex flex-col gap-0.5">
          <Badge variant="secondary" className="bg-amber-50 text-amber-700 border-amber-200 text-[10px] gap-1 whitespace-nowrap w-fit">
            <CalendarClock className="h-2.5 w-2.5" /> Follow Up
          </Badge>
          {row.follow_up_date && (
            <span className={`text-[10px] font-medium ${rel?.cls}`}>
              {format(parseISO(row.follow_up_date), "dd MMM")} · {rel?.text}
            </span>
          )}
        </div>
      )
    }
    case "rejected": return (
      <Badge variant="secondary" className="bg-red-50 text-red-700 border-red-200 text-[10px] gap-1 whitespace-nowrap">
        <UserX className="h-2.5 w-2.5" /> Rejected
      </Badge>
    )
    case "converted": return (
      <Badge variant="secondary" className="bg-purple-50 text-purple-700 border-purple-200 text-[10px] gap-1 whitespace-nowrap">
        <CheckCircle2 className="h-2.5 w-2.5" /> Converted
      </Badge>
    )
  }
}

function StatCard({ label, count, active, color, onClick }: {
  label: string; count: number; active: boolean; color: string; onClick: () => void
}) {
  return (
    <button onClick={onClick}
      className={`flex-1 min-w-[90px] rounded-lg border px-4 py-3 text-left transition-all hover:shadow-sm ${
        active ? `${color} border-current/30 shadow-sm` : "bg-card border-border hover:bg-muted/30"
      }`}>
      <p className={`text-2xl font-bold tabular-nums ${active ? "" : "text-foreground"}`}>{count.toLocaleString()}</p>
      <p className={`text-xs font-medium mt-0.5 ${active ? "" : "text-muted-foreground"}`}>{label}</p>
    </button>
  )
}

// ─── Spinner helper ────────────────────────────────────────────────────────────
function Spin() { return <Loader2 className="h-3.5 w-3.5 animate-spin" /> }

// ─── Main component ────────────────────────────────────────────────────────────
type StatusFilter = ContactStatus | "all"

export default function ContactsClient({ initialData }: { initialData: RawUpload[] }) {
  const [data, setData] = useState<RawUpload[]>(initialData)
  const [search, setSearch] = useState("")
  const [categoryFilter, setCategoryFilter] = useState("all")
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("all")
  const [expandedRow, setExpandedRow] = useState<string | null>(null)
  const [currentPage, setCurrentPage] = useState(1)
  const itemsPerPage = 25

  const [busy, setBusy] = useState<Set<string>>(new Set())
  const [deleteTarget, setDeleteTarget] = useState<RawUpload | null>(null)

  // Follow-up dialog state
  const [followUpTarget, setFollowUpTarget] = useState<RawUpload | null>(null)
  const [selectedDate, setSelectedDate] = useState<Date | undefined>()
  const [savingFollowUp, setSavingFollowUp] = useState(false)
  const [removingFollowUp, setRemovingFollowUp] = useState(false)

  useEffect(() => { setData(initialData) }, [initialData])
  useEffect(() => { setCurrentPage(1) }, [search, categoryFilter, statusFilter])

  // ── Derived ──────────────────────────────────────────────────────────────────

  const categories = useMemo(() => {
    const s = new Set<string>()
    data.forEach((r) => { if (r.upload_category) s.add(r.upload_category) })
    return Array.from(s).sort()
  }, [data])

  const stats = useMemo(() => ({
    not_contacted: data.filter((d) => resolveStatus(d.contact_status) === "not_contacted").length,
    contacted: data.filter((d) => d.contact_status === "contacted").length,
    follow_up: data.filter((d) => d.contact_status === "follow_up").length,
    converted: data.filter((d) => d.contact_status === "converted").length,
    rejected: data.filter((d) => d.contact_status === "rejected").length,
  }), [data])

  const filtered = useMemo(() => {
    const q = search.toLowerCase().trim()
    return data.filter((row) => {
      const matchSearch = !q ||
        (row.business_name ?? "").toLowerCase().includes(q) ||
        (row.phone_number ?? "").toLowerCase().includes(q) ||
        (row.email ?? "").toLowerCase().includes(q)
      const matchCat = categoryFilter === "all" || row.upload_category === categoryFilter
      const matchStatus = statusFilter === "all" ||
        (statusFilter === "not_contacted"
          ? resolveStatus(row.contact_status) === "not_contacted"
          : row.contact_status === statusFilter)
      return matchSearch && matchCat && matchStatus
    })
  }, [data, search, categoryFilter, statusFilter])

  const totalPages = Math.ceil(filtered.length / itemsPerPage)
  const paginated = filtered.slice((currentPage - 1) * itemsPerPage, currentPage * itemsPerPage)

  // ── Busy helpers ──────────────────────────────────────────────────────────────
  const isBusy = (a: string, id: string) => busy.has(`${a}:${id}`)
  const mark = (a: string, id: string, on: boolean) =>
    setBusy((p) => { const n = new Set(p); on ? n.add(`${a}:${id}`) : n.delete(`${a}:${id}`); return n })
  const patch = (id: string, p: Partial<RawUpload>) =>
    setData((prev) => prev.map((r) => (r.id === id ? { ...r, ...p } : r)))

  // ── Action handlers ───────────────────────────────────────────────────────────

  /** Toggle contacted ↔ not_contacted */
  const handleToggleContacted = async (row: RawUpload) => {
    if (isBusy("contact", row.id)) return
    const current = resolveStatus(row.contact_status)
    const next: ContactStatus = current === "contacted" ? "not_contacted" : "contacted"
    mark("contact", row.id, true)
    patch(row.id, { contact_status: next })
    try {
      await updateContactStatus(row.id, next)
      toast.success(next === "contacted" ? "Marked as Contacted" : "Reverted to Not Contacted",
        { description: row.business_name ?? undefined })
    } catch (err: any) {
      patch(row.id, { contact_status: row.contact_status })
      toast.error("Failed", { description: err.message })
    } finally { mark("contact", row.id, false) }
  }

  /** Toggle is_processed */
  const handleToggleLeads = async (row: RawUpload) => {
    if (isBusy("leads", row.id)) return
    mark("leads", row.id, true)
    if (!row.is_processed) {
      // Add to leads
      patch(row.id, { is_processed: true })
      try {
        await addContactToLeads(row)
        toast.success("Added to Leads", { description: row.business_name ?? undefined })
      } catch (err: any) {
        patch(row.id, { is_processed: false })
        toast.error("Failed to add lead", { description: err.message })
      }
    } else {
      // Remove from leads (reset flag only)
      patch(row.id, { is_processed: false })
      try {
        await unmarkContactProcessed(row.id)
        toast.success("Removed from Leads", { description: row.business_name ?? undefined })
      } catch (err: any) {
        patch(row.id, { is_processed: true })
        toast.error("Failed", { description: err.message })
      }
    }
    mark("leads", row.id, false)
  }

  /** Toggle rejected ↔ not_contacted */
  const handleToggleReject = async (row: RawUpload) => {
    if (isBusy("reject", row.id)) return
    const current = resolveStatus(row.contact_status)
    const next: ContactStatus = current === "rejected" ? "not_contacted" : "rejected"
    mark("reject", row.id, true)
    patch(row.id, { contact_status: next })
    try {
      await updateContactStatus(row.id, next)
      toast.success(next === "rejected" ? "Marked as Rejected" : "Un-rejected",
        { description: row.business_name ?? undefined })
    } catch (err: any) {
      patch(row.id, { contact_status: row.contact_status })
      toast.error("Failed", { description: err.message })
    } finally { mark("reject", row.id, false) }
  }

  const handleDelete = async () => {
    if (!deleteTarget) return
    const t = deleteTarget
    setDeleteTarget(null)
    mark("delete", t.id, true)
    setData((p) => p.filter((r) => r.id !== t.id))
    try {
      await deleteContact(t.id)
      toast.success("Contact deleted", { description: t.business_name ?? undefined })
    } catch (err: any) {
      setData((p) => [t, ...p])
      toast.error("Failed to delete", { description: err.message })
    } finally { mark("delete", t.id, false) }
  }

  const openFollowUpDialog = (row: RawUpload) => {
    setFollowUpTarget(row)
    setSelectedDate(row.follow_up_date ? new Date(row.follow_up_date + "T00:00:00") : undefined)
  }

  const handleSaveFollowUp = async () => {
    if (!followUpTarget || !selectedDate) return
    const t = followUpTarget
    const dateStr = format(selectedDate, "yyyy-MM-dd")
    const prevStatus = t.contact_status; const prevDate = t.follow_up_date
    setFollowUpTarget(null); setSelectedDate(undefined)
    setSavingFollowUp(true)
    patch(t.id, { contact_status: "follow_up", follow_up_date: dateStr })
    try {
      await setFollowUp(t.id, dateStr)
      toast.success("Follow-up scheduled",
        { description: `${t.business_name} — ${format(selectedDate, "dd MMM yyyy")}` })
    } catch (err: any) {
      patch(t.id, { contact_status: prevStatus, follow_up_date: prevDate })
      toast.error("Failed", { description: err.message })
    } finally { setSavingFollowUp(false) }
  }

  const handleRemoveFollowUp = async () => {
    if (!followUpTarget) return
    const t = followUpTarget
    setFollowUpTarget(null); setSelectedDate(undefined)
    setRemovingFollowUp(true)
    patch(t.id, { contact_status: "contacted", follow_up_date: null })
    try {
      await removeFollowUp(t.id)
      toast.success("Follow-up removed", { description: t.business_name ?? undefined })
    } catch (err: any) {
      patch(t.id, { contact_status: t.contact_status, follow_up_date: t.follow_up_date })
      toast.error("Failed", { description: err.message })
    } finally { setRemovingFollowUp(false) }
  }

  // ── Render ────────────────────────────────────────────────────────────────────
  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Contacts</h1>
          <p className="text-sm text-muted-foreground">Click any row to expand details and actions.</p>
        </div>
        <Badge variant="outline" className="text-xs font-semibold px-2.5 py-1 gap-1 shrink-0">
          <Users className="h-3 w-3" /> {data.length.toLocaleString()} total
        </Badge>
      </div>

      {/* Stat cards */}
      <div className="flex flex-wrap gap-2">
        {([
          ["Not Contacted", stats.not_contacted, "not_contacted", "bg-zinc-100 text-zinc-700"],
          ["Contacted",     stats.contacted,     "contacted",     "bg-blue-50 text-blue-700"],
          ["Follow Up",     stats.follow_up,     "follow_up",     "bg-amber-50 text-amber-700"],
          ["Converted",     stats.converted,     "converted",     "bg-purple-50 text-purple-700"],
          ["Rejected",      stats.rejected,      "rejected",      "bg-red-50 text-red-700"],
        ] as const).map(([label, count, key, color]) => (
          <StatCard key={key} label={label} count={count}
            active={statusFilter === key} color={color}
            onClick={() => setStatusFilter((s) => (s === key ? "all" : key))} />
        ))}
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-2">
        <div className="relative flex-1 max-w-sm">
          <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-muted-foreground pointer-events-none" />
          <Input placeholder="Search name, phone, email…" value={search}
            onChange={(e) => setSearch(e.target.value)} className="pl-8 h-9 text-sm" />
        </div>
        <select value={categoryFilter} onChange={(e) => setCategoryFilter(e.target.value)}
          className="h-9 rounded-md border border-input bg-background px-3 text-sm focus:outline-none focus:ring-2 focus:ring-ring min-w-[180px]">
          <option value="all">All Categories</option>
          {categories.map((c) => <option key={c} value={c}>{c}</option>)}
        </select>
        <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value as StatusFilter)}
          className="h-9 rounded-md border border-input bg-background px-3 text-sm focus:outline-none focus:ring-2 focus:ring-ring min-w-[160px]">
          <option value="all">All Statuses</option>
          <option value="not_contacted">Not Contacted</option>
          <option value="contacted">Contacted</option>
          <option value="follow_up">Follow Up</option>
          <option value="converted">Converted</option>
          <option value="rejected">Rejected</option>
        </select>
        {(search || categoryFilter !== "all" || statusFilter !== "all") && (
          <Button variant="ghost" size="sm" className="h-9 text-xs text-muted-foreground"
            onClick={() => { setSearch(""); setCategoryFilter("all"); setStatusFilter("all") }}>
            Clear filters
          </Button>
        )}
      </div>

      {filtered.length !== data.length && (
        <p className="text-xs text-muted-foreground">
          Showing {filtered.length.toLocaleString()} of {data.length.toLocaleString()} contacts
        </p>
      )}

      {/* Empty states */}
      {data.length === 0 ? (
        <Card className="border-dashed bg-card/50">
          <CardContent className="py-16 text-center">
            <Users className="h-10 w-10 text-muted-foreground/30 mx-auto mb-3" />
            <p className="text-sm font-medium text-muted-foreground">No contacts yet</p>
            <p className="text-xs text-muted-foreground/60 mt-1">Upload a spreadsheet to get started.</p>
          </CardContent>
        </Card>
      ) : filtered.length === 0 ? (
        <Card className="border-dashed bg-card/50">
          <CardContent className="py-12 text-center">
            <Search className="h-8 w-8 text-muted-foreground/30 mx-auto mb-3" />
            <p className="text-sm font-medium text-muted-foreground">No results found</p>
            <p className="text-xs text-muted-foreground/60 mt-1">Try adjusting your search or filters.</p>
          </CardContent>
        </Card>
      ) : (
        <div className="rounded-md border bg-card overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="px-4 w-[220px]">Business</TableHead>
                <TableHead className="w-[140px]">Phone</TableHead>
                <TableHead className="w-[180px]">Email</TableHead>
                <TableHead className="w-[160px]">Category</TableHead>
                <TableHead>Status</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {paginated.map((row) => {
                const isExpanded = expandedRow === row.id
                const s = resolveStatus(row.contact_status)
                const isConverted = s === "converted"
                const isRejected  = s === "rejected"
                const isContacted = s === "contacted"
                const isFollowUp  = s === "follow_up"

                return (
                  <React.Fragment key={row.id}>
                    {/* ── Main row ── */}
                    <TableRow
                      className={`cursor-pointer hover:bg-muted/40 transition-colors select-none ${isExpanded ? "bg-muted/30 border-b-0" : ""}`}
                      onClick={() => setExpandedRow(isExpanded ? null : row.id)}
                    >
                      <TableCell className="px-4 py-3 font-medium text-sm max-w-[220px]">
                        <div className="flex items-center gap-2">
                          <ChevronDown className={`h-3.5 w-3.5 text-muted-foreground/50 shrink-0 transition-transform duration-150 ${isExpanded ? "rotate-180" : ""}`} />
                          <span className="truncate" title={row.business_name ?? ""}>{row.business_name || "Unnamed"}</span>
                        </div>
                      </TableCell>
                      <TableCell className="py-3 text-xs text-muted-foreground font-mono">{row.phone_number || "—"}</TableCell>
                      <TableCell className="py-3 text-xs text-muted-foreground truncate max-w-[180px]" title={row.email ?? ""}>{row.email || "—"}</TableCell>
                      <TableCell className="py-3">
                        {row.upload_category
                          ? <Badge variant="outline" className="text-[10px] font-medium px-1.5 py-0 border-primary/30 text-primary bg-primary/5 max-w-[150px] truncate" title={row.upload_category}>{row.upload_category}</Badge>
                          : <span className="text-xs text-muted-foreground">—</span>}
                      </TableCell>
                      <TableCell className="py-3"><StatusBadge row={row} /></TableCell>
                    </TableRow>

                    {/* ── Expanded panel ── */}
                    {isExpanded && (
                      <TableRow className="bg-muted/10 hover:bg-muted/10 border-t-0">
                        <TableCell colSpan={5} className="px-0 py-0">
                          <div className="px-10 py-5 space-y-5">

                            {/* Details */}
                            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 text-xs">
                              {row.address && (
                                <div className="space-y-0.5">
                                  <p className="text-[10px] uppercase tracking-widest font-semibold text-muted-foreground flex items-center gap-1"><MapPin className="h-3 w-3" /> Address</p>
                                  <p className="text-foreground leading-relaxed">{row.address}</p>
                                </div>
                              )}
                              {row.email && (
                                <div className="space-y-0.5">
                                  <p className="text-[10px] uppercase tracking-widest font-semibold text-muted-foreground">Email</p>
                                  <p className="text-foreground">{row.email}</p>
                                </div>
                              )}
                              {row.website && (
                                <div className="space-y-0.5">
                                  <p className="text-[10px] uppercase tracking-widest font-semibold text-muted-foreground flex items-center gap-1"><Globe className="h-3 w-3" /> Website</p>
                                  <a href={row.website.startsWith("http") ? row.website : `https://${row.website}`}
                                    target="_blank" rel="noopener noreferrer"
                                    className="text-primary hover:underline flex items-center gap-1 font-medium truncate"
                                    onClick={(e) => e.stopPropagation()}>
                                    {row.website} <ExternalLink className="h-2.5 w-2.5 shrink-0" />
                                  </a>
                                </div>
                              )}
                              {row.google_maps_url && (
                                <div className="space-y-0.5">
                                  <p className="text-[10px] uppercase tracking-widest font-semibold text-muted-foreground flex items-center gap-1"><MapPin className="h-3 w-3" /> Maps</p>
                                  <a href={row.google_maps_url} target="_blank" rel="noopener noreferrer"
                                    className="text-primary hover:underline flex items-center gap-1 font-medium"
                                    onClick={(e) => e.stopPropagation()}>
                                    View on Google Maps <ExternalLink className="h-2.5 w-2.5 shrink-0" />
                                  </a>
                                </div>
                              )}
                              {row.rating && (
                                <div className="space-y-0.5">
                                  <p className="text-[10px] uppercase tracking-widest font-semibold text-muted-foreground">Rating</p>
                                  <p className="text-foreground font-semibold">{row.rating} <span className="font-normal text-muted-foreground">({row.review_count || 0} reviews)</span></p>
                                </div>
                              )}
                              {row.follow_up_date && (
                                <div className="space-y-0.5">
                                  <p className="text-[10px] uppercase tracking-widest font-semibold text-muted-foreground flex items-center gap-1"><CalendarClock className="h-3 w-3" /> Follow-up</p>
                                  <p className="text-foreground font-medium">{format(parseISO(row.follow_up_date), "dd MMM yyyy")}</p>
                                </div>
                              )}
                              {row.review_snippet && (
                                <div className="sm:col-span-2 lg:col-span-4 pt-2 border-t border-border/40 space-y-0.5">
                                  <p className="text-[10px] uppercase tracking-widest font-semibold text-muted-foreground">Review</p>
                                  <p className="text-muted-foreground italic leading-relaxed">"{row.review_snippet}"</p>
                                </div>
                              )}
                            </div>

                            {/* ── Actions row ── */}
                            <div
                              className="flex flex-wrap items-center gap-2 pt-4 border-t border-border/50"
                              onClick={(e) => e.stopPropagation()}
                            >
                              {/* ── Call ── */}
                              {row.phone_number && (
                                <Button variant="outline" size="sm" className="h-8 text-xs gap-1.5 text-blue-600 border-blue-200 hover:bg-blue-50 hover:text-blue-700" asChild>
                                  <a href={`tel:${row.phone_number}`}><Phone className="h-3.5 w-3.5" /> Call</a>
                                </Button>
                              )}

                              {/* ── WhatsApp ── */}
                              {row.phone_number && (
                                <Button variant="outline" size="sm" className="h-8 text-xs gap-1.5 text-green-600 border-green-200 hover:bg-green-50 hover:text-green-700" asChild>
                                  <a href={`https://wa.me/${cleanPhone(row.phone_number)}`} target="_blank" rel="noopener noreferrer">
                                    <WhatsAppIcon className="h-3.5 w-3.5" /> WhatsApp
                                  </a>
                                </Button>
                              )}

                              {(row.phone_number) && <div className="w-px h-5 bg-border mx-0.5" />}

                              {/* ── Mark Contacted / ✓ Contacted (undo) — all except converted ── */}
                              {!isConverted && !isRejected && (
                                isContacted ? (
                                  // Active state — click to revert
                                  <Button size="sm"
                                    className="h-8 text-xs gap-1.5 bg-blue-600 hover:bg-blue-700 text-white"
                                    onClick={() => handleToggleContacted(row)}
                                    disabled={isBusy("contact", row.id)}>
                                    {isBusy("contact", row.id) ? <Spin /> : <UserCheck className="h-3.5 w-3.5" />}
                                    Contacted · Undo
                                  </Button>
                                ) : (
                                  // Inactive state (not_contacted, follow_up, null)
                                  <Button variant="outline" size="sm"
                                    className="h-8 text-xs gap-1.5 text-blue-700 border-blue-200 hover:bg-blue-50"
                                    onClick={() => handleToggleContacted(row)}
                                    disabled={isBusy("contact", row.id)}>
                                    {isBusy("contact", row.id) ? <Spin /> : <UserCheck className="h-3.5 w-3.5" />}
                                    Mark Contacted
                                  </Button>
                                )
                              )}

                              {/* ── Schedule / Update Follow-up — only for contacted & follow_up ── */}
                              {(isContacted || isFollowUp) && (
                                <Button variant="outline" size="sm"
                                  className={`h-8 text-xs gap-1.5 ${isFollowUp ? "text-amber-700 border-amber-300 bg-amber-50 hover:bg-amber-100" : "text-amber-700 border-amber-200 hover:bg-amber-50"}`}
                                  onClick={() => openFollowUpDialog(row)}>
                                  {isFollowUp ? <CalendarCheck className="h-3.5 w-3.5" /> : <CalendarClock className="h-3.5 w-3.5" />}
                                  {isFollowUp ? "Update Follow-up" : "Schedule Follow-up"}
                                </Button>
                              )}

                              {/* ── Add to Leads / ✓ In Leads (undo) — all except converted ── */}
                              {!isConverted && (
                                row.is_processed ? (
                                  <Button size="sm"
                                    className="h-8 text-xs gap-1.5 bg-indigo-600 hover:bg-indigo-700 text-white"
                                    onClick={() => handleToggleLeads(row)}
                                    disabled={isBusy("leads", row.id)}>
                                    {isBusy("leads", row.id) ? <Spin /> : <UserPlus className="h-3.5 w-3.5" />}
                                    In Leads · Undo
                                  </Button>
                                ) : !isRejected && (
                                  <Button variant="outline" size="sm"
                                    className="h-8 text-xs gap-1.5 text-indigo-700 border-indigo-200 hover:bg-indigo-50"
                                    onClick={() => handleToggleLeads(row)}
                                    disabled={isBusy("leads", row.id)}>
                                    {isBusy("leads", row.id) ? <Spin /> : <UserPlus className="h-3.5 w-3.5" />}
                                    Add to Leads
                                  </Button>
                                )
                              )}

                              {/* ── Reject / ✓ Rejected (undo) — all except converted ── */}
                              {!isConverted && (
                                isRejected ? (
                                  <Button size="sm"
                                    className="h-8 text-xs gap-1.5 bg-red-600 hover:bg-red-700 text-white"
                                    onClick={() => handleToggleReject(row)}
                                    disabled={isBusy("reject", row.id)}>
                                    {isBusy("reject", row.id) ? <Spin /> : <RotateCcw className="h-3.5 w-3.5" />}
                                    Rejected · Undo
                                  </Button>
                                ) : (
                                  <Button variant="outline" size="sm"
                                    className="h-8 text-xs gap-1.5 text-red-600 border-red-200 hover:bg-red-50"
                                    onClick={() => handleToggleReject(row)}
                                    disabled={isBusy("reject", row.id)}>
                                    {isBusy("reject", row.id) ? <Spin /> : <XCircle className="h-3.5 w-3.5" />}
                                    Reject
                                  </Button>
                                )
                              )}

                              {/* ── Delete — always, pushed right ── */}
                              <Button variant="outline" size="sm"
                                className="h-8 text-xs gap-1.5 text-destructive border-destructive/30 hover:bg-destructive/10 ml-auto"
                                onClick={() => setDeleteTarget(row)}
                                disabled={isBusy("delete", row.id)}>
                                {isBusy("delete", row.id) ? <Spin /> : <Trash2 className="h-3.5 w-3.5" />}
                                Delete
                              </Button>
                            </div>

                          </div>
                        </TableCell>
                      </TableRow>
                    )}
                  </React.Fragment>
                )
              })}
            </TableBody>
          </Table>
        </div>
      )}

      {/* Pagination */}
      {filtered.length > itemsPerPage && (
        <div className="flex items-center justify-between">
          <p className="text-xs text-muted-foreground">
            {(currentPage - 1) * itemsPerPage + 1}–{Math.min(currentPage * itemsPerPage, filtered.length)} of {filtered.length.toLocaleString()}
          </p>
          <div className="flex items-center gap-1">
            <Button variant="outline" size="sm" className="h-7 text-xs px-2"
              onClick={() => setCurrentPage((p) => Math.max(p - 1, 1))} disabled={currentPage === 1}>Previous</Button>
            <span className="text-xs font-medium px-2 tabular-nums">{currentPage} / {totalPages}</span>
            <Button variant="outline" size="sm" className="h-7 text-xs px-2"
              onClick={() => setCurrentPage((p) => Math.min(p + 1, totalPages))} disabled={currentPage === totalPages}>Next</Button>
          </div>
        </div>
      )}

      {/* ── Follow-up dialog ─────────────────────────────────────────────────── */}
      <Dialog open={!!followUpTarget}
        onOpenChange={(o) => { if (!o) { setFollowUpTarget(null); setSelectedDate(undefined) } }}>
        <DialogContent className="sm:max-w-[340px]">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <CalendarClock className="h-4 w-4 text-amber-500" />
              {followUpTarget?.contact_status === "follow_up" ? "Update Follow-up" : "Schedule Follow-up"}
            </DialogTitle>
            <DialogDescription>
              Pick a date to follow up with{" "}
              <span className="font-medium text-foreground">{followUpTarget?.business_name || "this contact"}</span>.
            </DialogDescription>
          </DialogHeader>

          <div className="flex justify-center py-2">
            <Calendar mode="single" selected={selectedDate} onSelect={setSelectedDate}
              disabled={(date) => { const t = new Date(); t.setHours(0,0,0,0); return date < t }}
              initialFocus />
          </div>

          {selectedDate && (
            <p className="text-center text-sm font-medium text-amber-700 bg-amber-50 border border-amber-200 rounded-md py-1.5">
              {format(selectedDate, "EEEE, dd MMMM yyyy")}
            </p>
          )}

          <DialogFooter className="flex-col gap-2 sm:flex-row">
            {followUpTarget?.contact_status === "follow_up" && (
              <Button variant="ghost" size="sm"
                className="h-8 text-xs text-muted-foreground hover:text-destructive sm:mr-auto"
                disabled={removingFollowUp}
                onClick={handleRemoveFollowUp}>
                {removingFollowUp ? <Spin /> : <RotateCcw className="h-3.5 w-3.5 mr-1.5" />}
                Remove Follow-up
              </Button>
            )}
            <Button variant="outline" size="sm"
              onClick={() => { setFollowUpTarget(null); setSelectedDate(undefined) }}>Cancel</Button>
            <Button size="sm" disabled={!selectedDate || savingFollowUp}
              onClick={handleSaveFollowUp}
              className="bg-amber-600 hover:bg-amber-700 text-white">
              {savingFollowUp ? <Spin /> : <CalendarCheck className="h-3.5 w-3.5 mr-1.5" />}
              Set Follow-up
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* ── Delete confirmation ───────────────────────────────────────────────── */}
      <AlertDialog open={!!deleteTarget} onOpenChange={(o) => { if (!o) setDeleteTarget(null) }}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Contact?</AlertDialogTitle>
            <AlertDialogDescription>
              <span className="font-semibold text-foreground">{deleteTarget?.business_name || "This contact"}</span>{" "}
              will be permanently removed. This cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={handleDelete}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90">Delete</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  )
}
