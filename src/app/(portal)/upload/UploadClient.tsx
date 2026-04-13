"use client"

import { useState, useRef } from "react"
import { read, utils } from "xlsx"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog"
import {
  Upload, FileSpreadsheet, Loader2, Tag, AlertTriangle,
  CheckCircle2, ArrowRight, RotateCcw,
} from "lucide-react"
import { saveRawUploads, SaveResult } from "@/lib/actions/uploads"
import { toast } from "sonner"

export default function UploadClient() {
  const [categoryInput, setCategoryInput] = useState("")
  const [categoryError, setCategoryError] = useState(false)
  const [uploading, setUploading] = useState(false)
  const [lastResult, setLastResult] = useState<(SaveResult & { category: string }) | null>(null)
  const [dupeDialogOpen, setDupeDialogOpen] = useState(false)
  const fileInputRef = useRef<HTMLInputElement>(null)

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return

    if (!categoryInput.trim()) {
      setCategoryError(true)
      toast.error("Category required", { description: "Enter a category name before uploading." })
      e.target.value = ""
      return
    }
    setCategoryError(false)
    setUploading(true)

    const reader = new FileReader()
    reader.onload = async (event) => {
      try {
        const wb = read(event.target?.result, { type: "array" })
        const ws = wb.Sheets[wb.SheetNames[0]]
        const parsed = utils.sheet_to_json(ws)

        if (parsed.length === 0) throw new Error("Spreadsheet is empty.")

        const plain = JSON.parse(JSON.stringify(parsed))
        const result = await saveRawUploads(plain, categoryInput.trim())

        setLastResult({ ...result, category: categoryInput.trim() })

        if (result.duplicates > 0 || result.skippedNoContact > 0) {
          setDupeDialogOpen(true)
        }

        setCategoryInput("")
      } catch (err: any) {
        toast.error("Upload failed", { description: err.message || "Failed to parse and save." })
      } finally {
        setUploading(false)
        e.target.value = ""
      }
    }
    reader.readAsArrayBuffer(file)
  }

  const resetForm = () => {
    setLastResult(null)
    setCategoryInput("")
    setCategoryError(false)
  }

  // ── Success state ─────────────────────────────────────────────────────────────
  if (lastResult && !dupeDialogOpen) {
    return (
      <div className="flex flex-1 items-center justify-center min-h-[70vh]">
        <div className="w-full max-w-md space-y-6 text-center">
          <div className="inline-flex items-center justify-center h-16 w-16 rounded-full bg-green-100 mx-auto">
            <CheckCircle2 className="h-8 w-8 text-green-600" />
          </div>

          <div className="space-y-1">
            <h2 className="text-2xl font-bold tracking-tight">Upload Successful</h2>
            <p className="text-sm text-muted-foreground">
              Batch: <span className="font-medium text-foreground">"{lastResult.category}"</span>
            </p>
          </div>

          {/* Summary chips */}
          <div className="flex flex-wrap justify-center gap-3">
            <div className="flex items-center gap-1.5 bg-green-50 border border-green-200 text-green-700 text-sm font-semibold rounded-lg px-4 py-2">
              <CheckCircle2 className="h-4 w-4" />
              {lastResult.inserted} saved
            </div>
            {lastResult.duplicates > 0 && (
              <div className="flex items-center gap-1.5 bg-amber-50 border border-amber-200 text-amber-700 text-sm font-semibold rounded-lg px-4 py-2">
                <AlertTriangle className="h-4 w-4" />
                {lastResult.duplicates} duplicate{lastResult.duplicates !== 1 ? "s" : ""} skipped
              </div>
            )}
            {lastResult.skippedNoContact > 0 && (
              <div className="flex items-center gap-1.5 bg-zinc-100 border border-zinc-200 text-zinc-600 text-sm font-semibold rounded-lg px-4 py-2">
                <AlertTriangle className="h-4 w-4" />
                {lastResult.skippedNoContact} skipped (no contact info)
              </div>
            )}
          </div>

          {lastResult.inserted === 0 && (
            <p className="text-sm text-muted-foreground italic">
              No new contacts were added — all rows were either duplicates or had no phone or email.
            </p>
          )}

          {/* Actions */}
          <div className="flex flex-col sm:flex-row gap-2 justify-center pt-2">
            <Button variant="outline" className="gap-2" onClick={resetForm}>
              <RotateCcw className="h-4 w-4" /> Upload Another
            </Button>
            <Button className="gap-2" asChild>
              <a href="/contacts">
                View Contacts <ArrowRight className="h-4 w-4" />
              </a>
            </Button>
          </div>
        </div>
      </div>
    )
  }

  // ── Upload form ───────────────────────────────────────────────────────────────
  return (
    <div className="flex flex-1 items-center justify-center min-h-[70vh]">
      <div className="w-full max-w-md space-y-6">

        {/* Icon + title */}
        <div className="text-center space-y-2">
          <div className="inline-flex items-center justify-center h-14 w-14 rounded-2xl bg-primary/10 mx-auto">
            <FileSpreadsheet className="h-7 w-7 text-primary" />
          </div>
          <h1 className="text-2xl font-bold tracking-tight">Upload Contacts</h1>
          <p className="text-sm text-muted-foreground">
            Import a spreadsheet into the contacts pipeline.<br />
            Rows without a phone number <em>and</em> email are skipped automatically.
          </p>
        </div>

        {/* Form card */}
        <div className="rounded-xl border bg-card shadow-sm p-6 space-y-5">

          {/* Category input */}
          <div className="space-y-1.5">
            <Label htmlFor="upload-category" className="text-sm font-medium flex items-center gap-1.5">
              <Tag className="h-3.5 w-3.5 text-muted-foreground" />
              Category / Batch Name
              <span className="text-destructive ml-0.5">*</span>
            </Label>
            <Input
              id="upload-category"
              placeholder="e.g. Restaurants — April 2026"
              value={categoryInput}
              onChange={(e) => {
                setCategoryInput(e.target.value)
                if (e.target.value.trim()) setCategoryError(false)
              }}
              className={`h-10 ${categoryError ? "border-destructive focus-visible:ring-destructive" : ""}`}
            />
            {categoryError && (
              <p className="text-xs text-destructive flex items-center gap-1 mt-1">
                <AlertTriangle className="h-3 w-3" /> Category is required before uploading.
              </p>
            )}
          </div>

          {/* File upload button */}
          <div className="relative">
            <Button className="w-full h-10 gap-2" disabled={uploading}>
              {uploading
                ? <><Loader2 className="h-4 w-4 animate-spin" /> Uploading…</>
                : <><Upload className="h-4 w-4" /> Choose Spreadsheet</>}
            </Button>
            <input
              ref={fileInputRef}
              type="file"
              accept=".csv, application/vnd.openxmlformats-officedocument.spreadsheetml.sheet, application/vnd.ms-excel"
              onChange={handleFileUpload}
              disabled={uploading}
              className="absolute inset-0 w-full h-full opacity-0 cursor-pointer disabled:cursor-not-allowed"
            />
          </div>

          <p className="text-xs text-center text-muted-foreground">
            Supports <span className="font-medium">.csv</span> and <span className="font-medium">.xlsx</span> formats
          </p>
        </div>

        <p className="text-xs text-center text-muted-foreground/70">
          Uploaded contacts appear on the <span className="font-medium text-muted-foreground">Contacts</span> page.
        </p>
      </div>

      {/* Duplicate / skip report dialog */}
      <AlertDialog open={dupeDialogOpen} onOpenChange={(open) => {
        setDupeDialogOpen(open)
      }}>
        <AlertDialogContent className="max-w-md">
          <AlertDialogHeader>
            <AlertDialogTitle className="flex items-center gap-2">
              <AlertTriangle className="h-4 w-4 text-amber-500" />
              Upload Complete — Some Rows Skipped
            </AlertDialogTitle>
            <AlertDialogDescription asChild>
              <div className="space-y-3 text-sm">
                <div className="flex flex-wrap gap-3">
                  <span className="flex items-center gap-1.5 text-green-700 font-semibold">
                    <CheckCircle2 className="h-4 w-4" /> {lastResult?.inserted ?? 0} saved
                  </span>
                  {(lastResult?.duplicates ?? 0) > 0 && (
                    <span className="flex items-center gap-1.5 text-amber-600 font-semibold">
                      <AlertTriangle className="h-4 w-4" /> {lastResult!.duplicates} duplicate{lastResult!.duplicates !== 1 ? "s" : ""} skipped
                    </span>
                  )}
                  {(lastResult?.skippedNoContact ?? 0) > 0 && (
                    <span className="flex items-center gap-1.5 text-zinc-500 font-semibold">
                      <AlertTriangle className="h-4 w-4" /> {lastResult!.skippedNoContact} skipped (no contact info)
                    </span>
                  )}
                </div>
                {(lastResult?.duplicateNames?.length ?? 0) > 0 && (
                  <div className="max-h-44 overflow-y-auto rounded-md border bg-muted/40 p-2 space-y-0.5">
                    <p className="text-xs font-semibold text-muted-foreground mb-1">Duplicates skipped:</p>
                    {lastResult!.duplicateNames.map((name, i) => (
                      <p key={i} className="text-xs text-muted-foreground truncate">• {name}</p>
                    ))}
                  </div>
                )}
              </div>
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogAction onClick={() => setDupeDialogOpen(false)}>Got it</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  )
}
