"use server"

import { createClient } from "@/lib/supabase/server"
import { UserRole } from "@/types/database"
import { revalidatePath } from "next/cache"

export async function getProfiles() {
  const supabase = await createClient()
  const { data, error } = await (supabase.from("profiles") as any)
    .select("*")
    .order("created_at", { ascending: false })

  if (error) {
    console.error("Error fetching profiles:", error)
    return []
  }

  return (data as any[]) || []
}

export async function addProfile(formData: {
  username: string
  password: string
  role: UserRole
}) {
  const supabase = await createClient()

  const { error } = await (supabase.from("profiles") as any).insert([
    {
      username: formData.username.trim(),
      password: formData.password,
      role: formData.role,
    },
  ])

  if (error) {
    if (error.code === "23505") {
      throw new Error(`Username "${formData.username}" already exists.`)
    }
    throw new Error(error.message)
  }

  revalidatePath("/users")
}

export async function updateProfile(id: string, formData: {
  username?: string
  password?: string
  role?: UserRole
}) {
  const supabase = await createClient()
  const updates: any = {}
  
  if (formData.username) updates.username = formData.username.trim()
  if (formData.password && formData.password.trim() !== "") {
    updates.password = formData.password
  }
  if (formData.role) updates.role = formData.role

  const { error } = await (supabase.from("profiles") as any)
    .update(updates)
    .eq("id", id)

  if (error) {
    if (error.code === "23505") {
      throw new Error(`Username "${formData.username}" already exists.`)
    }
    throw new Error(error.message)
  }

  revalidatePath("/users")
}

export async function updateProfileRole(id: string, role: UserRole) {
  const supabase = await createClient()

  const { error } = await (supabase.from("profiles") as any)
    .update({ role })
    .eq("id", id)

  if (error) throw new Error(error.message)

  revalidatePath("/users")
}

export async function deleteProfile(id: string) {
  const supabase = await createClient()

  const { error } = await (supabase.from("profiles") as any).delete().eq("id", id)

  if (error) throw new Error(error.message)

  revalidatePath("/users")
}
