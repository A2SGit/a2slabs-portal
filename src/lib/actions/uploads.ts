"use server"

import { cookies } from "next/headers"
import { createServerClient } from "@supabase/ssr"
import { revalidatePath } from "next/cache"
import { RawUpload } from "@/types/database"

export async function saveRawUploads(rows: any[]) {
  const cookieStore = await cookies()
  const supabase = createServerClient(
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

  const formattedRows = rows.map(row => ({
    business_name: row["Business Name"] ? String(row["Business Name"]) : null,
    phone_number: row["Phone Number"] ? String(row["Phone Number"]) : null,
    address: row["Address"] ? String(row["Address"]) : null,
    category: row["Category"] ? String(row["Category"]) : null,
    rating: row["Rating"] ? String(row["Rating"]) : null,
    review_count: row["Review Count"] ? String(row["Review Count"]) : null,
    review_snippet: row["Review Snippet"] ? String(row["Review Snippet"]) : null,
    google_maps_url: row["Google Maps URL"] ? String(row["Google Maps URL"]) : null,
    website: row["Website"] ? String(row["Website"]) : null,
    is_processed: false
  }))

  const { error } = await supabase
    .from('raw_uploads')
    .insert(formattedRows)

  if (error) {
    throw new Error(error.message)
  }

  revalidatePath('/upload')
}

export async function getRawUploads() {
  const cookieStore = await cookies()
  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        get(name: string) {
          return cookieStore.get(name)?.value
        },
      },
      // Note: passing no set/remove because Server Component read-only
    }
  )

  const { data, error } = await supabase
    .from('raw_uploads')
    .select('*')
    .order('created_at', { ascending: false })

  if (error) {
    throw new Error(error.message)
  }

  return data as RawUpload[]
}

export async function markUploadProcessed(id: string) {
  const cookieStore = await cookies()
  const supabase = createServerClient(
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

  const { error } = await supabase
    .from('raw_uploads')
    .update({ is_processed: true })
    .eq('id', id)

  if (error) {
    throw new Error(error.message)
  }

  revalidatePath('/upload')
}
