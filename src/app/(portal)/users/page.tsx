import { getProfiles } from "@/lib/actions/profiles"
import { UsersTable } from "@/components/users-table"
import { cookies } from "next/headers"

export const dynamic = "force-dynamic"

export default async function UsersPage() {
  const profiles = await getProfiles()
  const cookieStore = await cookies()
  const sessionCookie = cookieStore.get("crm_session")
  
  let currentUserId = ""
  if (sessionCookie) {
    try {
      const session = JSON.parse(decodeURIComponent(sessionCookie.value))
      currentUserId = session.id
    } catch (e) {
      console.error("Failed to parse session cookie", e)
    }
  }

  return <UsersTable initialProfiles={profiles} currentUserId={currentUserId} />
}
