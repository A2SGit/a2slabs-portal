import { getProfiles } from "@/lib/actions/profiles"
import { UsersTable } from "@/components/users-table"

export const dynamic = "force-dynamic"

export default async function UsersPage() {
  const profiles = await getProfiles()

  return <UsersTable initialProfiles={profiles} />
}
