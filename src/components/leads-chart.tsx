"use client"

import * as React from "react"
import { BarChart, Bar, Cell, ResponsiveContainer, Tooltip, XAxis, YAxis, CartesianGrid } from "recharts"

interface StatusData {
  name: string
  value: number
}

interface LeadsChartProps {
  data: StatusData[]
}

const COLORS = {
  New: "#f4f4f5", // zinc-100
  Contacted: "#dbeafe", // blue-100
  Converted: "#f3e8ff", // purple-100
  Ongoing: "#fef9c3", // yellow-100
  Completed: "#dcfce7", // green-100
  Rejected: "#fee2e2", // red-100
}

const TEXT_COLORS = {
  New: "#18181b", // zinc-900
  Contacted: "#1d4ed8", // blue-700
  Converted: "#7e22ce", // purple-700
  Ongoing: "#a16207", // yellow-700
  Completed: "#15803d", // green-700
  Rejected: "#b91c1c", // red-700
}

export function LeadsChart({ data }: LeadsChartProps) {
  if (!data || data.length === 0) {
    return (
      <div className="h-[300px] w-full flex items-center justify-center bg-muted/20 rounded-md border border-dashed">
        <span className="text-muted-foreground text-sm">No leads data available.</span>
      </div>
    )
  }

  return (
    <div className="h-[300px] w-full">
      <ResponsiveContainer width="100%" height={300}>
        <BarChart data={data} margin={{ top: 20, right: 20, bottom: 20, left: 0 }}>
          <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
          <XAxis 
            dataKey="name" 
            axisLine={false}
            tickLine={false}
            tick={{ fontSize: 12, fill: '#64748b' }}
            dy={10}
          />
          <YAxis 
            axisLine={false}
            tickLine={false}
            tick={{ fontSize: 12, fill: '#64748b' }}
            allowDecimals={false}
          />
          <Tooltip 
            formatter={(value: any) => [`${value} Leads`, "Count"]}
            cursor={{ fill: '#f1f5f9' }}
            contentStyle={{ borderRadius: '8px', border: '1px solid #e2e8f0', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
          />
          <Bar dataKey="value" radius={[4, 4, 0, 0]} maxBarSize={60}>
            {data.map((entry, index) => (
              <Cell 
                key={`cell-${index}`} 
                fill={COLORS[entry.name as keyof typeof COLORS] || "#CBD5E1"} 
                stroke={TEXT_COLORS[entry.name as keyof typeof TEXT_COLORS] || "#475569"}
                strokeWidth={1}
              />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  )
}
