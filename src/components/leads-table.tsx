"use client"

import * as React from "react"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  Plus,
  Phone,
  Mail,
  Edit,
  Trash2,
  ChevronDown,
} from "lucide-react"
import { Lead, LeadStatus } from "@/types/database"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Checkbox } from "@/components/ui/checkbox"
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog"
import { addLead, deleteLead, updateLeadStatus, updateLead } from "@/lib/actions/leads"
import { toast } from "sonner"

interface LeadsTableProps {
  initialLeads: Lead[]
}

const getStatusBadge = (status: LeadStatus) => {
  const badgeProps = { className: "flex items-center gap-1 cursor-pointer" };
  
  switch (status) {
    case "New":
      return <Badge variant="secondary" className={`${badgeProps.className} bg-zinc-100 text-zinc-900 border-zinc-200`}>New <ChevronDown className="h-3 w-3" /></Badge>
    case "Contacted":
      return <Badge variant="secondary" className={`${badgeProps.className} bg-blue-50 text-blue-700 border-blue-200`}>Contacted <ChevronDown className="h-3 w-3" /></Badge>
    case "Rejected":
      return <Badge variant="secondary" className={`${badgeProps.className} bg-red-50 text-red-700 border-red-200`}>Rejected <ChevronDown className="h-3 w-3" /></Badge>
    case "Converted":
      return <Badge variant="secondary" className={`${badgeProps.className} bg-purple-50 text-purple-700 border-purple-200`}>Converted <ChevronDown className="h-3 w-3" /></Badge>
    case "Ongoing":
      return <Badge variant="secondary" className={`${badgeProps.className} bg-yellow-50 text-yellow-700 border-yellow-200`}>Ongoing <ChevronDown className="h-3 w-3" /></Badge>
    case "Completed":
      return <Badge variant="secondary" className={`${badgeProps.className} bg-emerald-50 text-emerald-700 border-emerald-200`}>Completed <ChevronDown className="h-3 w-3" /></Badge>
    default:
      return <Badge variant="secondary" className={badgeProps.className}>{status} <ChevronDown className="h-3 w-3" /></Badge>
  }
}

export function LeadsTable({ initialLeads }: LeadsTableProps) {
  const [loading, setLoading] = React.useState(false)
  const [isOpen, setIsOpen] = React.useState(false)
  const [budgetNotDecided, setBudgetNotDecided] = React.useState(false)

  const [editOpen, setEditOpen] = React.useState(false)
  const [editingLead, setEditingLead] = React.useState<Lead | null>(null)
  
  const [deleteOpen, setDeleteOpen] = React.useState(false)
  const [deleteId, setDeleteId] = React.useState<string | null>(null)
  
  const [expandedRow, setExpandedRow] = React.useState<string | null>(null)

  const [searchTerm, setSearchTerm] = React.useState("")
  const [statusFilter, setStatusFilter] = React.useState<LeadStatus | "All">("All")
  const [currentPage, setCurrentPage] = React.useState(1)
  const itemsPerPage = 20

  const filteredLeads = React.useMemo(() => {
    return initialLeads.filter((lead) => {
      const searchMatch = lead.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
                          lead.contact.toLowerCase().includes(searchTerm.toLowerCase());
      const statusMatch = statusFilter === "All" || lead.status === statusFilter;
      return searchMatch && statusMatch;
    });
  }, [initialLeads, searchTerm, statusFilter]);

  const totalPages = Math.ceil(filteredLeads.length / itemsPerPage);
  const paginatedLeads = filteredLeads.slice((currentPage - 1) * itemsPerPage, currentPage * itemsPerPage);

  React.useEffect(() => {
    setCurrentPage(1);
  }, [searchTerm, statusFilter]);


  const handleAddLead = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    setLoading(true)
    
    const formData = new FormData(e.currentTarget)
    const name = formData.get("name") as string
    const contact = formData.get("contact") as string
    const budgetRaw = formData.get("budget")
    const budget = budgetNotDecided ? null : Number(budgetRaw)
    const category = formData.get("category") as string
    const notes = formData.get("notes") as string

    try {
      await addLead({ name, contact, budget, category, notes })
      toast.success("Lead added successfully", {
        description: `${name} has been added to the pipeline.`,
      })
      setIsOpen(false)
      setBudgetNotDecided(false)
    } catch (error: any) {
      toast.error("Error adding lead", {
        description: error.message,
      })
    } finally {
      setLoading(false)
    }
  }

  const handleEditSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    if (!editingLead) return
    setLoading(true)

    const formData = new FormData(e.currentTarget)
    const name = formData.get("name") as string
    const contact = formData.get("contact") as string
    const budgetRaw = formData.get("budget")
    const budget = budgetNotDecided ? null : Number(budgetRaw)
    const category = formData.get("category") as string
    const notes = formData.get("notes") as string

    try {
      await updateLead(editingLead.id, { name, contact, budget, category, notes })
      toast.success("Lead updated successfully")
      setEditOpen(false)
      setEditingLead(null)
      setBudgetNotDecided(false)
    } catch (error: any) {
      toast.error("Error updating lead", {
        description: error.message,
      })
    } finally {
      setLoading(false)
    }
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
    } catch (error: any) {
      toast.error("Error deleting lead", {
        description: error.message,
      })
    }
  }

  const handleStatusUpdate = async (id: string, newStatus: LeadStatus) => {
    try {
      await updateLeadStatus(id, newStatus)
      toast.success("Status updated", {
        description: `Lead status changed to ${newStatus}.`,
      })
    } catch (error: any) {
      toast.error("Error updating status", {
        description: error.message,
      })
    }
  }

  return (
    <div className="space-y-4">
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
              <DialogDescription>
                Fill in the details for the new prospect.
              </DialogDescription>
            </DialogHeader>
            <form onSubmit={handleAddLead} className="grid gap-3 py-4">
              <div className="grid grid-cols-4 items-center gap-3">
                <Label htmlFor="name" className="text-right text-xs">Name</Label>
                <Input id="name" name="name" placeholder="Client Name" className="col-span-3 h-8 text-sm" required />
              </div>
              <div className="grid grid-cols-4 items-center gap-3">
                <Label htmlFor="contact" className="text-right text-xs">Contact</Label>
                <Input id="contact" name="contact" placeholder="Email or Phone" className="col-span-3 h-8 text-sm" required />
              </div>
              <div className="grid grid-cols-4 items-center gap-3">
                <Label htmlFor="budget" className="text-right text-xs">Budget</Label>
                <div className="col-span-3 space-y-1">
                  <Input 
                    id="budget" 
                    name="budget" 
                    type="number" 
                    placeholder={budgetNotDecided ? "Not decided" : "Budget in ₹"} 
                    disabled={budgetNotDecided} 
                    required={!budgetNotDecided} 
                    className="h-8 text-sm"
                  />
                  <div className="flex items-center space-x-2">
                    <Checkbox id="budget-not-decided" checked={budgetNotDecided} onCheckedChange={(c) => setBudgetNotDecided(c as boolean)} className="h-3 w-3" />
                    <label htmlFor="budget-not-decided" className="text-xs font-medium leading-none cursor-pointer">Not decided</label>
                  </div>
                </div>
              </div>
              <div className="grid grid-cols-4 items-center gap-3">
                <Label htmlFor="category" className="text-right text-xs">Category</Label>
                <Input id="category" name="category" placeholder="Industry/Category" className="col-span-3 h-8 text-sm" />
              </div>
              <div className="grid grid-cols-4 items-center gap-3">
                <Label htmlFor="notes" className="text-right text-xs">Notes</Label>
                <Textarea id="notes" name="notes" placeholder="Additional details..." className="col-span-3 min-h-[60px] text-sm" />
              </div>
              <DialogFooter className="mt-2">
                <Button type="submit" disabled={loading} className="w-24">
                  {loading ? <div className="h-4 w-4 animate-spin rounded-full border-2 border-current border-t-transparent" /> : "Save"}
                </Button>
              </DialogFooter>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      <div className="flex flex-col sm:flex-row items-center gap-4">
        <Input
          placeholder="Search by name or contact..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="max-w-sm"
        />
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value as LeadStatus | "All")}
          className="flex h-10 w-full items-center justify-between rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50 sm:w-[180px]"
        >
          <option value="All">All Statuses</option>
          <option value="New">New</option>
          <option value="Contacted">Contacted</option>
          <option value="Converted">Converted</option>
          <option value="Ongoing">Ongoing</option>
          <option value="Completed">Completed</option>
          <option value="Rejected">Rejected</option>
        </select>
      </div>

      <div className="rounded-md border bg-card overflow-x-auto">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="w-[200px]">Name</TableHead>
              <TableHead>Contact</TableHead>
              <TableHead>Category</TableHead>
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
                  <TableCell className="py-2 text-xs text-muted-foreground">
                    {lead.category || "-"}
                  </TableCell>
                  <TableCell onClick={(e) => e.stopPropagation()} className="py-2">
                    <DropdownMenu>
                      <DropdownMenuTrigger className="focus:outline-none">
                        {getStatusBadge(lead.status)}
                      </DropdownMenuTrigger>
                      <DropdownMenuContent className="text-sm">
                        <DropdownMenuItem onClick={() => handleStatusUpdate(lead.id, "New")}>
                          New
                        </DropdownMenuItem>
                        <DropdownMenuItem onClick={() => handleStatusUpdate(lead.id, "Contacted")}>
                          Contacted
                        </DropdownMenuItem>
                        <DropdownMenuItem onClick={() => handleStatusUpdate(lead.id, "Converted")}>
                          Converted
                        </DropdownMenuItem>
                        <DropdownMenuItem onClick={() => handleStatusUpdate(lead.id, "Ongoing")}>
                          Ongoing
                        </DropdownMenuItem>
                        <DropdownMenuItem onClick={() => handleStatusUpdate(lead.id, "Completed")}>
                          Completed
                        </DropdownMenuItem>
                        <DropdownMenuItem onClick={() => handleStatusUpdate(lead.id, "Rejected")}>
                          Rejected
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </TableCell>
                  <TableCell className="py-2">
                    {lead.budget === null ? <span className="text-muted-foreground italic text-xs">Not decided</span> : <span className="text-sm">₹{lead.budget.toLocaleString()}</span>}
                  </TableCell>
                  <TableCell className="text-right py-2" onClick={(e) => e.stopPropagation()}>
                    <div className="flex justify-end gap-1">
                      <Button variant="ghost" size="icon" className="h-6 w-6" onClick={() => openEditModal(lead)}>
                        <Edit className="h-3 w-3 text-muted-foreground" />
                      </Button>
                      <Button 
                        variant="ghost" 
                        size="icon" 
                        className="h-6 w-6 hover:text-destructive"
                        onClick={(e) => openDeleteModal(lead.id, e)}
                      >
                        <Trash2 className="h-3 w-3" />
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
                {expandedRow === lead.id && (
                  <TableRow className="bg-muted/30 hover:bg-muted/30">
                    <TableCell colSpan={5} className="py-2">
                      <div className="text-xs px-4">
                        <span className="font-semibold text-foreground block mb-1">Notes: </span>
                        <span className="text-muted-foreground whitespace-pre-wrap">{lead.notes || "No notes provided for this lead."}</span>
                      </div>
                    </TableCell>
                  </TableRow>
                )}
              </React.Fragment>
            ))}
            {paginatedLeads.length === 0 && (
              <TableRow>
                <TableCell colSpan={5} className="h-16 text-center text-sm text-muted-foreground py-2">
                  No leads found. Add your first lead to get started.
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>

      <div className="flex items-center justify-end space-x-1">
        <Button
          variant="outline"
          size="sm"
          className="h-7 text-xs px-2"
          onClick={() => setCurrentPage((prev) => Math.max(prev - 1, 1))}
          disabled={currentPage === 1}
        >
          Previous
        </Button>
        <span className="text-xs font-medium px-2">
          Page {currentPage} of {totalPages || 1}
        </span>
        <Button
          variant="outline"
          size="sm"
          className="h-7 text-xs px-2"
          onClick={() => setCurrentPage((prev) => Math.min(prev + 1, totalPages))}
          disabled={currentPage === totalPages || totalPages === 0}
        >
          Next
        </Button>
      </div>

      <Dialog open={editOpen} onOpenChange={(open) => {
        setEditOpen(open)
        if (!open) {
          setEditingLead(null)
          setBudgetNotDecided(false)
        }
      }}>
        <DialogContent className="sm:max-w-[425px]">
          <DialogHeader>
            <DialogTitle>Edit Lead</DialogTitle>
            <DialogDescription>
              Update the details for this lead.
            </DialogDescription>
          </DialogHeader>
          {editingLead && (
            <form onSubmit={handleEditSubmit} className="grid gap-3 py-4">
              <div className="grid grid-cols-4 items-center gap-3">
                <Label htmlFor="edit-name" className="text-right text-xs">Name</Label>
                <Input id="edit-name" name="name" defaultValue={editingLead.name} className="col-span-3 h-8 text-sm" required />
              </div>
              <div className="grid grid-cols-4 items-center gap-3">
                <Label htmlFor="edit-contact" className="text-right text-xs">Contact</Label>
                <Input id="edit-contact" name="contact" defaultValue={editingLead.contact} className="col-span-3 h-8 text-sm" required />
              </div>
              <div className="grid grid-cols-4 items-center gap-3">
                <Label htmlFor="edit-budget" className="text-right text-xs">Budget</Label>
                <div className="col-span-3 space-y-1">
                  <Input 
                    id="edit-budget" 
                    name="budget" 
                    type="number" 
                    defaultValue={editingLead.budget || ""} 
                    placeholder={budgetNotDecided ? "Not decided" : "Budget in ₹"}
                    disabled={budgetNotDecided} 
                    required={!budgetNotDecided} 
                    className="h-8 text-sm"
                  />
                  <div className="flex items-center space-x-2">
                    <Checkbox id="edit-budget-not-decided" checked={budgetNotDecided} onCheckedChange={(c) => setBudgetNotDecided(c as boolean)} className="h-3 w-3" />
                    <label htmlFor="edit-budget-not-decided" className="text-xs font-medium leading-none cursor-pointer">Not decided</label>
                  </div>
                </div>
              </div>
              <div className="grid grid-cols-4 items-center gap-3">
                <Label htmlFor="edit-category" className="text-right text-xs">Category</Label>
                <Input id="edit-category" name="category" defaultValue={editingLead.category || ""} className="col-span-3 h-8 text-sm" />
              </div>
              <div className="grid grid-cols-4 items-center gap-3">
                <Label htmlFor="edit-notes" className="text-right text-xs">Notes</Label>
                <Textarea id="edit-notes" name="notes" defaultValue={editingLead.notes || ""} className="col-span-3 min-h-[60px] text-sm" />
              </div>
              <DialogFooter className="mt-2">
                <Button type="submit" disabled={loading} className="w-24">
                  {loading ? <div className="h-4 w-4 animate-spin rounded-full border-2 border-current border-t-transparent" /> : "Save"}
                </Button>
              </DialogFooter>
            </form>
          )}
        </DialogContent>
      </Dialog>

      <AlertDialog open={deleteOpen} onOpenChange={setDeleteOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Are you absolutely sure?</AlertDialogTitle>
            <AlertDialogDescription>
              This action cannot be undone. This will permanently delete this lead
              and remove their data from our servers.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={confirmDelete} className="bg-destructive text-destructive-foreground hover:bg-destructive/90">
              Delete Lead
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  )
}
