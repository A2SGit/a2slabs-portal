import { getLeads } from "@/lib/actions/leads"
import { LeadsTable } from "@/components/leads-table"

export const dynamic = "force-dynamic"

export default async function LeadsPage() {
  const leads = await getLeads()

  return <LeadsTable initialLeads={leads} />
}
