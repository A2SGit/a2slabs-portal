import { getRawUploads } from "@/lib/actions/uploads"
import UploadClient from "./UploadClient"

export const dynamic = 'force-dynamic'

export default async function UploadPage() {
  const uploads = await getRawUploads()

  return (
    <UploadClient initialData={uploads} />
  )
}
