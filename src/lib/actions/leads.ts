"use server"

import { createClient } from "@/lib/supabase/server"
import { Lead, LeadStatus } from "@/types/database"
import { revalidatePath } from "next/cache"

export async function getLeads() {
  const supabase = await createClient()
  const { data, error } = await (supabase.from("leads") as any)
    .select("*")
    .order("created_at", { ascending: false })

  if (error) {
    console.error("Error fetching leads:", error)
    return []
  }

  return (data as any[]) || []
}

export async function addLead(formData: {
  name: string
  contact: string
  budget: number | null
  category: string | null
  location: string | null
  notes: string | null
}) {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  const { data, error } = await (supabase.from("leads") as any).insert([
    {
      name: formData.name,
      contact: formData.contact,
      budget: formData.budget,
      category: formData.category,
      location: formData.location,
      notes: formData.notes,
      created_by: user?.id,
      status: "New",
    },
  ])

  if (error) {
    throw new Error(error.message)
  }

  revalidatePath("/leads")
  return data
}

export async function updateLead(id: string, formData: {
  name: string
  contact: string
  budget: number | null
  category: string | null
  location: string | null
  notes: string | null
}) {
  const supabase = await createClient()

  const { data, error } = await (supabase.from("leads") as any)
    .update({
      name: formData.name,
      contact: formData.contact,
      budget: formData.budget,
      category: formData.category,
      location: formData.location,
      notes: formData.notes,
    })
    .eq("id", id)

  if (error) {
    throw new Error(error.message)
  }

  revalidatePath("/leads")
  return data
}

export async function updateLeadStatus(id: string, status: LeadStatus) {
  const supabase = await createClient()
  const { error } = await (supabase.from("leads") as any)
    .update({ status })
    .eq("id", id)

  if (error) {
    throw new Error(error.message)
  }

  revalidatePath("/leads")
  revalidatePath("/dashboard")
}

export async function deleteLead(id: string) {
  const supabase = await createClient()
  const { error } = await (supabase.from("leads") as any).delete().eq("id", id)

  if (error) {
    throw new Error(error.message)
  }

  revalidatePath("/leads")
}
