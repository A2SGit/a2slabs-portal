"use client"

import * as React from "react"
import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow,
} from "@/components/ui/table"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Plus, Phone, Mail, Edit, Trash2, ChevronDown, MapPin } from "lucide-react"
import { Lead, LeadStatus } from "@/types/database"
import {
  Dialog, DialogContent, DialogDescription, DialogFooter,
  DialogHeader, DialogTitle, DialogTrigger,
} from "@/components/ui/dialog"
import {
  DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Checkbox } from "@/components/ui/checkbox"
import {
  AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent,
  AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle,
} from "@/components/ui/alert-dialog"
import { addLead, deleteLead, updateLeadStatus, updateLead } from "@/lib/actions/leads"
import { toast } from "sonner"

// ─── Status badge ──────────────────────────────────────────────────────────────
const getStatusBadge = (status: LeadStatus) => {
  const base = "flex items-center gap-1 cursor-pointer"
  switch (status) {
    case "New":       return <Badge variant="secondary" className={`${base} bg-zinc-100 text-zinc-900 border-zinc-200`}>New <ChevronDown className="h-3 w-3" /></Badge>
    case "Contacted": return <Badge variant="secondary" className={`${base} bg-blue-50 text-blue-700 border-blue-200`}>Contacted <ChevronDown className="h-3 w-3" /></Badge>
    case "Rejected":  return <Badge variant="secondary" className={`${base} bg-red-50 text-red-700 border-red-200`}>Rejected <ChevronDown className="h-3 w-3" /></Badge>
    case "Converted": return <Badge variant="secondary" className={`${base} bg-purple-50 text-purple-700 border-purple-200`}>Converted <ChevronDown className="h-3 w-3" /></Badge>
    case "Ongoing":   return <Badge variant="secondary" className={`${base} bg-yellow-50 text-yellow-700 border-yellow-200`}>Ongoing <ChevronDown className="h-3 w-3" /></Badge>
    case "Completed": return <Badge variant="secondary" className={`${base} bg-emerald-50 text-emerald-700 border-emerald-200`}>Completed <ChevronDown className="h-3 w-3" /></Badge>
    default:          return <Badge variant="secondary" className={base}>{status} <ChevronDown className="h-3 w-3" /></Badge>
  }
}

const ALL_STATUSES: LeadStatus[] = ["New", "Contacted", "Converted", "Ongoing", "Completed", "Rejected"]

// ─── Lead form fields (shared by add + edit) ───────────────────────────────────
interface LeadFormProps {
  defaultValues?: Partial<Lead>
  budgetNotDecided: boolean
  onBudgetToggle: (v: boolean) => void
  idPrefix: string
}

function LeadFormFields({ defaultValues, budgetNotDecided, onBudgetToggle, idPrefix }: LeadFormProps) {
  return (
    <div className="grid gap-3 py-4">
      <div className="grid grid-cols-4 items-center gap-3">
        <Label htmlFor={`${idPrefix}-name`} className="text-right text-xs">Name</Label>
        <Input id={`${idPrefix}-name`} name="name" defaultValue={defaultValues?.name} placeholder="Client Name" className="col-span-3 h-8 text-sm" required />
      </div>
      <div className="grid grid-cols-4 items-center gap-3">
        <Label htmlFor={`${idPrefix}-contact`} className="text-right text-xs">Contact</Label>
        <Input id={`${idPrefix}-contact`} name="contact" defaultValue={defaultValues?.contact} placeholder="Email or Phone" className="col-span-3 h-8 text-sm" required />
      </div>
      <div className="grid grid-cols-4 items-center gap-3">
        <Label htmlFor={`${idPrefix}-budget`} className="text-right text-xs">Budget</Label>
        <div className="col-span-3 space-y-1">
          <Input
            id={`${idPrefix}-budget`} name="budget" type="number"
            defaultValue={defaultValues?.budget ?? ""}
            placeholder={budgetNotDecided ? "Not decided" : "Budget in ₹"}
            disabled={budgetNotDecided} required={!budgetNotDecided}
            className="h-8 text-sm"
          />
          <div className="flex items-center space-x-2">
            <Checkbox id={`${idPrefix}-budget-nd`} checked={budgetNotDecided} onCheckedChange={(c) => onBudgetToggle(c as boolean)} className="h-3 w-3" />
            <label htmlFor={`${idPrefix}-budget-nd`} className="text-xs font-medium leading-none cursor-pointer">Not decided</label>
          </div>
        </div>
      </div>
      <div className="grid grid-cols-4 items-center gap-3">
        <Label htmlFor={`${idPrefix}-category`} className="text-right text-xs">Category</Label>
        <Input id={`${idPrefix}-category`} name="category" defaultValue={defaultValues?.category ?? ""} placeholder="Industry / Category" className="col-span-3 h-8 text-sm" />
      </div>
      <div className="grid grid-cols-4 items-center gap-3">
        <Label htmlFor={`${idPrefix}-location`} className="text-right text-xs">Location</Label>
        <Input id={`${idPrefix}-location`} name="location" defaultValue={defaultValues?.location ?? ""} placeholder="City, Area or Region" className="col-span-3 h-8 text-sm" />
      </div>
      <div className="grid grid-cols-4 items-center gap-3">
        <Label htmlFor={`${idPrefix}-notes`} className="text-right text-xs">Notes</Label>
        <Textarea id={`${idPrefix}-notes`} name="notes" defaultValue={defaultValues?.notes ?? ""} placeholder="Additional details…" className="col-span-3 min-h-[60px] text-sm" />
      </div>
    </div>
  )
}

// ─── Main component ────────────────────────────────────────────────────────────
export function LeadsTable({ initialLeads }: { initialLeads: Lead[] }) {
  const [loading, setLoading] = React.useState(false)
  const [isOpen, setIsOpen] = React.useState(false)
  const [budgetNotDecided, setBudgetNotDecided] = React.useState(false)

  const [editOpen, setEditOpen] = React.useState(false)
  const [editingLead, setEditingLead] = React.useState<Lead | null>(null)

  const [deleteOpen, setDeleteOpen] = React.useState(false)
  const [deleteId, setDeleteId] = React.useState<string | null>(null)

  const [expandedRow, setExpandedRow] = React.useState<string | null>(null)

  // Filters
  const [searchTerm, setSearchTerm] = React.useState("")
  const [statusFilter, setStatusFilter] = React.useState<LeadStatus | "All">("All")
  const [locationFilter, setLocationFilter] = React.useState("all")

  const [currentPage, setCurrentPage] = React.useState(1)
  const itemsPerPage = 20

  // Derive distinct locations for dropdown
  const locations = React.useMemo(() => {
    const set = new Set<string>()
    initialLeads.forEach((l) => { if (l.location?.trim()) set.add(l.location.trim()) })
    return Array.from(set).sort()
  }, [initialLeads])

  const filteredLeads = React.useMemo(() => {
    return initialLeads.filter((lead) => {
      const matchSearch =
        lead.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        lead.contact.toLowerCase().includes(searchTerm.toLowerCase())
      const matchStatus = statusFilter === "All" || lead.status === statusFilter
      const matchLocation =
        locationFilter === "all" ||
        (lead.location?.trim().toLowerCase() === locationFilter.toLowerCase())
      return matchSearch && matchStatus && matchLocation
    })
  }, [initialLeads, searchTerm, statusFilter, locationFilter])

  const totalPages = Math.ceil(filteredLeads.length / itemsPerPage)
  const paginatedLeads = filteredLeads.slice((currentPage - 1) * itemsPerPage, currentPage * itemsPerPage)

  React.useEffect(() => { setCurrentPage(1) }, [searchTerm, statusFilter, locationFilter])

  // ── Handlers ──────────────────────────────────────────────────────────────────

  const handleAddLead = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    setLoading(true)
    const fd = new FormData(e.currentTarget)
    try {
      await addLead({
        name: fd.get("name") as string,
        contact: fd.get("contact") as string,
        budget: budgetNotDecided ? null : Number(fd.get("budget")),
        category: (fd.get("category") as string) || null,
        location: (fd.get("location") as string) || null,
        notes: (fd.get("notes") as string) || null,
      })
      toast.success("Lead added", { description: `${fd.get("name")} added to pipeline.` })
      setIsOpen(false)
      setBudgetNotDecided(false)
    } catch (err: any) {
      toast.error("Error adding lead", { description: err.message })
    } finally { setLoading(false) }
  }

  const handleEditSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    if (!editingLead) return
    setLoading(true)
    const fd = new FormData(e.currentTarget)
    try {
      await updateLead(editingLead.id, {
        name: fd.get("name") as string,
        contact: fd.get("contact") as string,
        budget: budgetNotDecided ? null : Number(fd.get("budget")),
        category: (fd.get("category") as string) || null,
        location: (fd.get("location") as string) || null,
        notes: (fd.get("notes") as string) || null,
      })
      toast.success("Lead updated")
      setEditOpen(false)
      setEditingLead(null)
      setBudgetNotDecided(false)
    } catch (err: any) {
      toast.error("Error updating lead", { description: err.message })
    } finally { setLoading(false) }
  }

  const openEditModal = (lead: Lead) => {
    setEditingLead(lead)
    setBudgetNotDecided(lead.budget === null)
    setEditOpen(true)
  }

  const openDeleteModal = (id: string, e: React.MouseEvent) => {
    e.stopPropagation()
    setDeleteId(id)
    setDeleteOpen(true)
  }

  const confirmDelete = async () => {
    if (!deleteId) return
    try {
      await deleteLead(deleteId)
      toast.success("Lead deleted")
      setDeleteOpen(false)
      setDeleteId(null)
    } catch (err: any) {
      toast.error("Error deleting lead", { description: err.message })
    }
  }

  const handleStatusUpdate = async (id: string, status: LeadStatus) => {
    try {
      await updateLeadStatus(id, status)
      toast.success("Status updated", { description: `Changed to ${status}.` })
    } catch (err: any) {
      toast.error("Error updating status", { description: err.message })
    }
  }

  // ── Render ────────────────────────────────────────────────────────────────────
  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Leads</h1>
          <p className="text-sm text-muted-foreground">Manage and track your sales pipeline.</p>
        </div>
        <Dialog open={isOpen} onOpenChange={setIsOpen}>
          <DialogTrigger asChild>
            <Button className="bg-primary text-primary-foreground hover:bg-primary/90">
              <Plus className="mr-2 h-4 w-4" /> Add Lead
            </Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-[425px]">
            <DialogHeader>
              <DialogTitle>Add New Lead</DialogTitle>
              <DialogDescription>Fill in the details for the new prospect.</DialogDescription>
            </DialogHeader>
            <form onSubmit={handleAddLead}>
              <LeadFormFields idPrefix="add" budgetNotDecided={budgetNotDecided} onBudgetToggle={setBudgetNotDecided} />
              <DialogFooter>
                <Button type="submit" disabled={loading} className="w-24">
                  {loading ? <div className="h-4 w-4 animate-spin rounded-full border-2 border-current border-t-transparent" /> : "Save"}
                </Button>
              </DialogFooter>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      {/* Filters */}
      <div className="flex flex-wrap items-center gap-2">
        <Input
          placeholder="Search by name or contact…"
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="h-9 max-w-xs text-sm"
        />
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value as LeadStatus | "All")}
          className="h-9 rounded-md border border-input bg-background px-3 text-sm focus:outline-none focus:ring-2 focus:ring-ring min-w-[150px]"
        >
          <option value="All">All Statuses</option>
          {ALL_STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
        </select>
        <select
          value={locationFilter}
          onChange={(e) => setLocationFilter(e.target.value)}
          className="h-9 rounded-md border border-input bg-background px-3 text-sm focus:outline-none focus:ring-2 focus:ring-ring min-w-[150px]"
        >
          <option value="all">All Locations</option>
          {locations.map((loc) => <option key={loc} value={loc}>{loc}</option>)}
        </select>
        {(searchTerm || statusFilter !== "All" || locationFilter !== "all") && (
          <Button variant="ghost" size="sm" className="h-9 text-xs text-muted-foreground"
            onClick={() => { setSearchTerm(""); setStatusFilter("All"); setLocationFilter("all") }}>
            Clear filters
          </Button>
        )}
      </div>

      {/* Result count when filtered */}
      {filteredLeads.length !== initialLeads.length && (
        <p className="text-xs text-muted-foreground">
          Showing {filteredLeads.length} of {initialLeads.length} leads
        </p>
      )}

      {/* Table */}
      <div className="rounded-md border bg-card overflow-x-auto">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="w-[200px]">Name</TableHead>
              <TableHead>Contact</TableHead>
              <TableHead>Category</TableHead>
              <TableHead>Location</TableHead>
              <TableHead>Status</TableHead>
              <TableHead>Budget</TableHead>
              <TableHead className="text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {paginatedLeads.map((lead) => (
              <React.Fragment key={lead.id}>
                <TableRow
                  className="hover:bg-muted/50 cursor-pointer h-10"
                  onClick={() => setExpandedRow(expandedRow === lead.id ? null : lead.id)}
                >
                  <TableCell className="font-medium px-4 py-2">{lead.name}</TableCell>
                  <TableCell className="py-2">
                    <div className="flex items-center gap-2 text-muted-foreground text-xs">
                      {lead.contact.includes("@") ? <Mail className="h-3 w-3" /> : <Phone className="h-3 w-3" />}
                      {lead.contact}
                    </div>
                  </TableCell>
                  <TableCell className="py-2 text-xs text-muted-foreground">{lead.category || "—"}</TableCell>
                  <TableCell className="py-2 text-xs text-muted-foreground">
                    {lead.location ? (
                      <span className="flex items-center gap-1">
                        <MapPin className="h-3 w-3 shrink-0" /> {lead.location}
                      </span>
                    ) : "—"}
                  </TableCell>
                  <TableCell onClick={(e) => e.stopPropagation()} className="py-2">
                    <DropdownMenu>
                      <DropdownMenuTrigger className="focus:outline-none">
                        {getStatusBadge(lead.status)}
                      </DropdownMenuTrigger>
                      <DropdownMenuContent className="text-sm">
                        {ALL_STATUSES.map((s) => (
                          <DropdownMenuItem key={s} onClick={() => handleStatusUpdate(lead.id, s)}>{s}</DropdownMenuItem>
                        ))}
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </TableCell>
                  <TableCell className="py-2">
                    {lead.budget === null
                      ? <span className="text-muted-foreground italic text-xs">Not decided</span>
                      : <span className="text-sm">₹{lead.budget.toLocaleString()}</span>}
                  </TableCell>
                  <TableCell className="text-right py-2" onClick={(e) => e.stopPropagation()}>
                    <div className="flex justify-end gap-1">
                      <Button variant="ghost" size="icon" className="h-6 w-6" onClick={() => openEditModal(lead)}>
                        <Edit className="h-3 w-3 text-muted-foreground" />
                      </Button>
                      <Button variant="ghost" size="icon" className="h-6 w-6 hover:text-destructive"
                        onClick={(e) => openDeleteModal(lead.id, e)}>
                        <Trash2 className="h-3 w-3" />
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>

                {/* Expanded notes row */}
                {expandedRow === lead.id && (
                  <TableRow className="bg-muted/30 hover:bg-muted/30">
                    <TableCell colSpan={7} className="py-2">
                      <div className="text-xs px-4">
                        <span className="font-semibold text-foreground block mb-1">Notes:</span>
                        <span className="text-muted-foreground whitespace-pre-wrap">
                          {lead.notes || "No notes provided for this lead."}
                        </span>
                      </div>
                    </TableCell>
                  </TableRow>
                )}
              </React.Fragment>
            ))}
            {paginatedLeads.length === 0 && (
              <TableRow>
                <TableCell colSpan={7} className="h-16 text-center text-sm text-muted-foreground">
                  No leads found.
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>

      {/* Pagination */}
      <div className="flex items-center justify-end space-x-1">
        <Button variant="outline" size="sm" className="h-7 text-xs px-2"
          onClick={() => setCurrentPage((p) => Math.max(p - 1, 1))} disabled={currentPage === 1}>Previous</Button>
        <span className="text-xs font-medium px-2">Page {currentPage} of {totalPages || 1}</span>
        <Button variant="outline" size="sm" className="h-7 text-xs px-2"
          onClick={() => setCurrentPage((p) => Math.min(p + 1, totalPages))}
          disabled={currentPage === totalPages || totalPages === 0}>Next</Button>
      </div>

      {/* ── Edit dialog ── */}
      <Dialog open={editOpen} onOpenChange={(open) => {
        setEditOpen(open)
        if (!open) { setEditingLead(null); setBudgetNotDecided(false) }
      }}>
        <DialogContent className="sm:max-w-[425px]">
          <DialogHeader>
            <DialogTitle>Edit Lead</DialogTitle>
            <DialogDescription>Update the details for this lead.</DialogDescription>
          </DialogHeader>
          {editingLead && (
            <form onSubmit={handleEditSubmit}>
              <LeadFormFields
                idPrefix="edit"
                defaultValues={editingLead}
                budgetNotDecided={budgetNotDecided}
                onBudgetToggle={setBudgetNotDecided}
              />
              <DialogFooter>
                <Button type="submit" disabled={loading} className="w-24">
                  {loading ? <div className="h-4 w-4 animate-spin rounded-full border-2 border-current border-t-transparent" /> : "Save"}
                </Button>
              </DialogFooter>
            </form>
          )}
        </DialogContent>
      </Dialog>

      {/* ── Delete confirmation ── */}
      <AlertDialog open={deleteOpen} onOpenChange={setDeleteOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Are you absolutely sure?</AlertDialogTitle>
            <AlertDialogDescription>
              This will permanently delete this lead and cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={confirmDelete}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90">
              Delete Lead
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  )
}
