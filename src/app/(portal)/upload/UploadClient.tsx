"use client"

import React, { useState, useEffect } from "react"
import { read, utils } from "xlsx"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { Badge } from "@/components/ui/badge"
import { Plus, Check, FileSpreadsheet, Loader2, Upload, Phone, ExternalLink, Globe, MapPin } from "lucide-react"
import { addLead } from "@/lib/actions/leads"
import { saveRawUploads, markUploadProcessed } from "@/lib/actions/uploads"
import { toast } from "sonner"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { RawUpload } from "@/types/database"

export default function UploadClient({ initialData }: { initialData: RawUpload[] }) {
  const [data, setData] = useState<RawUpload[]>(initialData)

  useEffect(() => {
    setData(initialData)
  }, [initialData])
  const [uploading, setUploading] = useState(false)
  const [processing, setProcessing] = useState<Set<string>>(new Set())
  const [expandedRow, setExpandedRow] = useState<string | null>(null)

  // Pagination
  const [currentPage, setCurrentPage] = useState(1)
  const itemsPerPage = 20

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return

    setUploading(true)
    const reader = new FileReader()
    reader.onload = async (event) => {
      try {
        const ab = event.target?.result
        const wb = read(ab, { type: "array" })
        const wsname = wb.SheetNames[0]
        const ws = wb.Sheets[wsname]
        const parsedData = utils.sheet_to_json(ws)
        
        if (parsedData.length === 0) throw new Error("Spreadsheet is empty.")

        // Enforce plain Object serialization required by Next.js Server Actions
        const plainData = JSON.parse(JSON.stringify(parsedData))

        await saveRawUploads(plainData)
        
        toast.success("Spreadsheet uploaded", {
          description: `Successfully stored ${plainData.length} records in database.`
        })

        // Since it triggers a revalidatePath in the server action, the router will refresh via next/navigation
        // But to make it snappy on the client immediately without a full reload hook, we can theoretically just let Next.js refresh or do a router.refresh()
        // But since this receives initialData, let's just let Next do the soft refresh.
        // The page refresh might wipe out the input file visually, which is fine!
      } catch (error: any) {
        toast.error("Error saving file", {
          description: error.message || "Failed to parse and save."
        })
      } finally {
        setUploading(false)
        // reset input
        e.target.value = ""
      }
    }
    reader.readAsArrayBuffer(file)
  }

  const handleAddLead = async (row: RawUpload) => {
    setProcessing(prev => new Set(prev).add(row.id))

    const name = (row.business_name || "").trim()
    const contact = (row.phone_number || "").trim()
    
    const elements = []
    if (row.address) elements.push(`Address: ${row.address}`)
    if (row.rating) elements.push(`Rating: ${row.rating} (${row.review_count || 0} reviews)`)
    if (row.review_snippet) elements.push(`Review Snippet: ${row.review_snippet}`)
    if (row.website) elements.push(`Website: ${row.website}`)
    if (row.google_maps_url) elements.push(`Google Maps: ${row.google_maps_url}`)
    
    const notes = elements.join("\n\n").trim()

    try {
      if (!name) throw new Error("Business Name is required")
      
      // 1. Add strictly to leads database
      await addLead({
        name,
        contact: contact || "N/A", // fallback if no contact
        budget: null, // "Not decided"
        category: row.category || null,
        notes: notes || "Added from database raw uploads."
      })

      // 2. Mark this raw_upload row as processed!
      await markUploadProcessed(row.id)

      toast.success("Added to Leads", {
        description: `${name} has been formally added.`
      })
      
      // Update local state temporarily to represent the success visually immediately
      setData(prev => prev.map(item => item.id === row.id ? { ...item, is_processed: true } : item))

    } catch (error: any) {
      toast.error("Failed to add lead", {
        description: error.message
      })
    } finally {
      const newProcessing = new Set(processing)
      newProcessing.delete(row.id)
      setProcessing(newProcessing)
    }
  }

  const totalPages = Math.ceil(data.length / itemsPerPage)
  const paginatedData = data.slice((currentPage - 1) * itemsPerPage, currentPage * itemsPerPage)

  return (
    <div className="space-y-4">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Upload Leads & Data Miner</h1>
          <p className="text-sm text-muted-foreground">Import huge amounts of tabular data into a persistent queue before adding to CRM.</p>
        </div>
      </div>

      <Card className="bg-card border-dashed">
        <CardHeader className="py-4">
          <CardTitle className="text-base flex items-center gap-2">
            <FileSpreadsheet className="h-4 w-4 text-primary" />
            Database Upload
          </CardTitle>
        </CardHeader>
        <CardContent className="pb-4">
          <div className="flex items-center gap-4">
            <div className="relative inline-block hover:opacity-90 transition-opacity">
              <Button variant="default" disabled={uploading}>
                {uploading ? (
                  <><Loader2 className="h-4 w-4 mr-2 animate-spin" /> Uploading...</>
                ) : (
                  <><Upload className="h-4 w-4 mr-2" /> Upload Spreadsheet</>
                )}
              </Button>
              <Input 
                type="file" 
                accept=".csv, application/vnd.openxmlformats-officedocument.spreadsheetml.sheet, application/vnd.ms-excel" 
                onChange={(e) => {
                  // Prevent immediate event bubbling issues with overlapping elements
                  if(!uploading) handleFileUpload(e);
                }}
                disabled={uploading}
                className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10"
              />
            </div>
            {!uploading && <span className="text-sm text-muted-foreground">Supports CSV and .xlsx formats</span>}
          </div>
        </CardContent>
      </Card>

      {data.length > 0 ? (
        <div className="rounded-md border bg-card overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="w-[300px] px-4">Business Name</TableHead>
                <TableHead>Contact</TableHead>
                <TableHead>Category</TableHead>
                <TableHead>Rating</TableHead>
                <TableHead className="text-right px-4">Action</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {paginatedData.map((row) => {
                const isAdded = row.is_processed
                const isProcessing = processing.has(row.id)
                const isExpanded = expandedRow === row.id

                return (
                  <React.Fragment key={row.id}>
                    <TableRow 
                      className={`hover:bg-muted/50 cursor-pointer h-10 ${isAdded ? "opacity-50 bg-muted/20" : ""} ${isExpanded ? "bg-muted/30" : ""}`}
                      onClick={() => setExpandedRow(isExpanded ? null : row.id)}
                    >
                      <TableCell className="font-medium px-4 py-2 truncate max-w-[300px]" title={row.business_name || ""}>
                        {row.business_name || "Unnamed"}
                      </TableCell>
                      <TableCell className="py-2 text-sm text-muted-foreground">
                        <div className="flex items-center gap-2">
                          {row.phone_number || "No Contact"}
                        </div>
                      </TableCell>
                      <TableCell className="py-2 text-sm">
                        {row.category || "-"}
                      </TableCell>
                      <TableCell className="py-2 text-sm">
                        {row.rating ? (
                          <div className="flex items-center gap-1">
                            <span className="font-semibold text-foreground">{row.rating}</span>
                            <span className="text-xs text-muted-foreground">({row.review_count || 0})</span>
                          </div>
                        ) : "-"}
                      </TableCell>
                      <TableCell className="text-right py-2 px-4" onClick={(e) => e.stopPropagation()}>
                        <div className="flex items-center justify-end gap-2">
                          {row.phone_number && (
                            <Button 
                              variant="ghost" 
                              size="sm" 
                              className="h-7 w-7 p-0 text-blue-600 hover:text-blue-700 hover:bg-blue-50"
                              asChild
                            >
                              <a href={`tel:${row.phone_number}`} title={`Call ${row.phone_number}`}>
                                <Phone className="h-3 w-3" />
                              </a>
                            </Button>
                          )}
                          {isAdded ? (
                            <Button variant="ghost" size="sm" className="h-7 text-xs text-green-600 bg-green-50 hover:bg-green-100 hover:text-green-700 pointer-events-none" disabled>
                              <Check className="h-3 w-3 mr-1" /> Verified
                            </Button>
                          ) : (
                            <Button 
                              variant="outline" 
                              size="sm" 
                              className="h-7 text-xs px-2"
                              onClick={() => handleAddLead(row)}
                              disabled={isProcessing}
                            >
                              {isProcessing ? (
                                <div className="h-3 w-3 mr-1 animate-spin rounded-full border-2 border-current border-t-transparent" />
                              ) : (
                                <Plus className="h-3 w-3 mr-1" />
                              )}
                              Add to Leads
                            </Button>
                          )}
                        </div>
                      </TableCell>
                    </TableRow>
                    {isExpanded && (
                      <TableRow className="bg-muted/30 hover:bg-muted/30">
                        <TableCell colSpan={5} className="py-3 px-4">
                          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 text-xs">
                            {row.address && (
                              <div className="space-y-1">
                                <span className="text-muted-foreground flex items-center gap-1.5 uppercase tracking-wider font-semibold opacity-70">
                                  <MapPin className="h-3 w-3" /> Address
                                </span>
                                <p className="text-foreground font-medium leading-relaxed">{row.address}</p>
                              </div>
                            )}
                            {row.website && (
                              <div className="space-y-1">
                                <span className="text-muted-foreground flex items-center gap-1.5 uppercase tracking-wider font-semibold opacity-70">
                                  <Globe className="h-3 w-3" /> Website
                                </span>
                                <a 
                                  href={row.website.startsWith('http') ? row.website : `https://${row.website}`} 
                                  target="_blank" 
                                  rel="noopener noreferrer" 
                                  className="text-primary hover:underline flex items-center gap-1 font-medium truncate"
                                >
                                  {row.website} <ExternalLink className="h-2.5 w-2.5" />
                                </a>
                              </div>
                            )}
                            {row.google_maps_url && (
                              <div className="space-y-1">
                                <span className="text-muted-foreground flex items-center gap-1.5 uppercase tracking-wider font-semibold opacity-70">
                                  <MapPin className="h-3 w-3" /> Google Maps
                                </span>
                                <a 
                                  href={row.google_maps_url} 
                                  target="_blank" 
                                  rel="noopener noreferrer" 
                                  className="text-primary hover:underline flex items-center gap-1 font-medium truncate"
                                >
                                  View on Search <ExternalLink className="h-2.5 w-2.5" />
                                </a>
                              </div>
                            )}
                            {row.review_snippet && (
                              <div className="col-span-full space-y-1 pt-2 border-t border-muted-foreground/10">
                                <span className="text-muted-foreground flex items-center gap-1.5 uppercase tracking-wider font-semibold opacity-70">
                                  Review Snippet
                                </span>
                                <p className="text-muted-foreground italic leading-relaxed">"{row.review_snippet}"</p>
                              </div>
                            )}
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
      ) : (
        <Card className="bg-card/50 border-dashed">
          <CardContent className="py-10 text-center">
            <p className="text-sm text-muted-foreground">Your raw uploads table is currently empty.</p>
          </CardContent>
        </Card>
      )}

      {data.length > 0 && (
        <div className="flex items-center justify-between">
          <div className="text-xs text-muted-foreground">
            {data.filter(d => d.is_processed).length} uploaded items safely added as Leads.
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
        </div>
      )}
    </div>
  )
}
