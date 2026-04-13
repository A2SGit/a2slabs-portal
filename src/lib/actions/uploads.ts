"use server"

import { cookies } from "next/headers"
import { createServerClient } from "@supabase/ssr"
import { revalidatePath } from "next/cache"
import { RawUpload, ContactStatus } from "@/types/database"
import { addLead } from "./leads"

async function createSupabase() {
  const cookieStore = await cookies()
  return createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        get(name: string) {
          return cookieStore.get(name)?.value
        },
      },
    }
  )
}

// ─── Upload ────────────────────────────────────────────────────────────────────

export interface SaveResult {
  inserted: number
  duplicates: number
  duplicateNames: string[]
  skippedNoContact: number
}

export async function saveRawUploads(
  rows: any[],
  uploadCategory: string
): Promise<SaveResult> {
  const supabase = await createSupabase()

  // Fetch all existing phone numbers and emails for duplicate detection
  const { data: existing, error: fetchError } = await supabase
    .from("raw_uploads")
    .select("phone_number, email")

  if (fetchError) throw new Error(fetchError.message)

  const existingPhones = new Set<string>(
    (existing ?? []).map((r: any) => r.phone_number).filter(Boolean)
  )
  const existingEmails = new Set<string>(
    (existing ?? []).map((r: any) => r.email).filter(Boolean)
  )

  const toInsert: any[] = []
  const duplicateNames: string[] = []

  let skippedNoContact = 0

  for (const row of rows) {
    const phone = row["Phone Number"] ? String(row["Phone Number"]).trim() : null
    const email = row["Email"] ? String(row["Email"]).trim().toLowerCase() : null
    const name = row["Business Name"] ? String(row["Business Name"]).trim() : "Unknown"

    // Skip rows that have neither a phone number nor an email
    if (!phone && !email) {
      skippedNoContact++
      continue
    }

    const phoneMatch = phone && existingPhones.has(phone)
    const emailMatch = email && existingEmails.has(email)

    if (phoneMatch || emailMatch) {
      duplicateNames.push(name)
      continue
    }

    toInsert.push({
      business_name: row["Business Name"] ? String(row["Business Name"]).trim() : null,
      phone_number: phone,
      email: email,
      address: row["Address"] ? String(row["Address"]) : null,
      category: row["Category"] ? String(row["Category"]) : null,
      upload_category: uploadCategory.trim(),
      rating: row["Rating"] ? String(row["Rating"]) : null,
      review_count: row["Review Count"] ? String(row["Review Count"]) : null,
      review_snippet: row["Review Snippet"] ? String(row["Review Snippet"]) : null,
      google_maps_url: row["Google Maps URL"] ? String(row["Google Maps URL"]) : null,
      website: row["Website"] ? String(row["Website"]) : null,
      is_processed: false,
      contact_status: "not_contacted" as ContactStatus,
    })

    // Track in-memory to catch within-batch dupes
    if (phone) existingPhones.add(phone)
    if (email) existingEmails.add(email)
  }

  if (toInsert.length > 0) {
    const { error } = await supabase.from("raw_uploads").insert(toInsert)
    if (error) throw new Error(error.message)
  }

  revalidatePath("/upload")
  revalidatePath("/contacts")

  return {
    inserted: toInsert.length,
    duplicates: duplicateNames.length,
    duplicateNames,
    skippedNoContact,
  }
}

// ─── Read ──────────────────────────────────────────────────────────────────────

export async function getRawUploads(): Promise<RawUpload[]> {
  const supabase = await createSupabase()
  const { data, error } = await supabase
    .from("raw_uploads")
    .select("*")
    .order("created_at", { ascending: false })

  if (error) throw new Error(error.message)
  return (data ?? []) as RawUpload[]
}

export async function getContacts(): Promise<RawUpload[]> {
  const supabase = await createSupabase()
  const { data, error } = await supabase
    .from("raw_uploads")
    .select("*")
    .order("created_at", { ascending: false })

  if (error) throw new Error(error.message)
  return (data ?? []) as RawUpload[]
}

// ─── Contact-status mutations ──────────────────────────────────────────────────

export async function updateContactStatus(
  id: string,
  status: ContactStatus
): Promise<void> {
  const supabase = await createSupabase()
  const { error } = await supabase
    .from("raw_uploads")
    .update({ contact_status: status })
    .eq("id", id)

  if (error) throw new Error(error.message)
  revalidatePath("/contacts")
}

// ─── Add contact to leads ──────────────────────────────────────────────────────

export async function addContactToLeads(contact: RawUpload): Promise<void> {
  const name = (contact.business_name ?? "").trim()
  if (!name) throw new Error("Business name is required to create a lead.")

  const primaryContact =
    contact.phone_number?.trim() ||
    contact.email?.trim() ||
    "N/A"

  const noteParts: string[] = []
  if (contact.email) noteParts.push(`Email: ${contact.email}`)
  if (contact.address) noteParts.push(`Address: ${contact.address}`)
  if (contact.rating)
    noteParts.push(`Rating: ${contact.rating} (${contact.review_count ?? 0} reviews)`)
  if (contact.review_snippet)
    noteParts.push(`Review: ${contact.review_snippet}`)
  if (contact.website) noteParts.push(`Website: ${contact.website}`)
  if (contact.google_maps_url)
    noteParts.push(`Google Maps: ${contact.google_maps_url}`)

  await addLead({
    name,
    contact: primaryContact,
    budget: null,
    category: contact.upload_category ?? contact.category ?? null,
    location: null,
    notes: noteParts.join("\n\n") || "Added from Contacts.",
  })

  // Only mark as processed — status changes are always manual
  const supabase = await createSupabase()
  const { error } = await supabase
    .from("raw_uploads")
    .update({ is_processed: true })
    .eq("id", contact.id)

  if (error) throw new Error(error.message)

  revalidatePath("/contacts")
  revalidatePath("/upload")
  revalidatePath("/leads")
}

// ─── Legacy: mark single row processed (upload page) ──────────────────────────

export async function markUploadProcessed(id: string): Promise<void> {
  const supabase = await createSupabase()
  const { error } = await supabase
    .from("raw_uploads")
    .update({ is_processed: true })
    .eq("id", id)

  if (error) throw new Error(error.message)
  revalidatePath("/upload")
  revalidatePath("/contacts")
}

// ─── Undo "In Leads" ──────────────────────────────────────────────────────────

export async function unmarkContactProcessed(id: string): Promise<void> {
  const supabase = await createSupabase()
  const { error } = await supabase
    .from("raw_uploads")
    .update({ is_processed: false })
    .eq("id", id)
  if (error) throw new Error(error.message)
  revalidatePath("/contacts")
  revalidatePath("/upload")
}

// ─── Remove follow-up (revert to contacted) ────────────────────────────────────

export async function removeFollowUp(id: string): Promise<void> {
  const supabase = await createSupabase()
  const { error } = await supabase
    .from("raw_uploads")
    .update({ contact_status: "contacted", follow_up_date: null })
    .eq("id", id)
  if (error) throw new Error(error.message)
  revalidatePath("/contacts")
  revalidatePath("/dashboard")
}

// ─── Follow-up ─────────────────────────────────────────────────────────────────

export async function setFollowUp(id: string, followUpDate: string): Promise<void> {
  const supabase = await createSupabase()
  const { error } = await supabase
    .from("raw_uploads")
    .update({ contact_status: "follow_up", follow_up_date: followUpDate })
    .eq("id", id)

  if (error) throw new Error(error.message)
  revalidatePath("/contacts")
  revalidatePath("/dashboard")
}

// ─── Delete ────────────────────────────────────────────────────────────────────

export async function deleteContact(id: string): Promise<void> {
  const supabase = await createSupabase()
  const { error } = await supabase
    .from("raw_uploads")
    .delete()
    .eq("id", id)

  if (error) throw new Error(error.message)
  revalidatePath("/contacts")
  revalidatePath("/upload")
}
