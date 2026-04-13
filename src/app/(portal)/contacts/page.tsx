import { getContacts } from "@/lib/actions/uploads"
import ContactsClient from "./ContactsClient"

export const dynamic = "force-dynamic"

export default async function ContactsPage() {
  const contacts = await getContacts()
  return <ContactsClient initialData={contacts} />
}
