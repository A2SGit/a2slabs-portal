"use server"

import { createClient } from "@/lib/supabase/server"

export async function getDashboardStats() {
  const supabase = await createClient()

  const { data: leads, error } = await (supabase.from("leads") as any)
    .select("status, budget, created_at, name")

  if (error) {
    console.error("Error fetching dashboard stats:", error)
    return {
      totalLeads: 0,
      contactedCount: 0,
      convertedCount: 0,
      totalRevenue: 0,
      recentActivity: [],
    }
  }

  const leadsArray = (leads as any[]) || []
  const totalLeads = leadsArray.length
  const contactedCount = leadsArray.filter(l => l.status === "Contacted").length
  const convertedCount = leadsArray.filter(l => l.status === "Converted").length
  const totalRevenue = leadsArray
    .filter(l => l.status === "Completed")
    .reduce((sum, l) => sum + (Number(l.budget) || 0), 0)

  const recentActivity = [...leadsArray]
    .sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime())
    .slice(0, 5)
    .map(l => ({
      id: l.name + l.created_at,
      name: l.name,
      status: l.status,
      time: l.created_at,
    }))

  // Calculate distribution
  const statusStats: Record<string, number> = {
    New: 0,
    Contacted: 0,
    Converted: 0,
    Ongoing: 0,
    Completed: 0,
    Rejected: 0,
  }
  
  leadsArray.forEach(l => {
    if (statusStats[l.status] !== undefined) {
      statusStats[l.status] += 1
    } else {
      statusStats[l.status] = 1
    }
  })

  const statusDistribution = Object.keys(statusStats).map(key => ({
    name: key,
    value: statusStats[key]
  })).filter(item => item.value > 0) // Only include non-zero

  return {
    totalLeads,
    contactedCount,
    convertedCount,
    totalRevenue,
    recentActivity,
    statusDistribution,
  }
}
