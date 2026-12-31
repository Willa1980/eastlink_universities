import { NextRequest, NextResponse } from 'next/server'
import { getApiUser } from '@/lib/apiAuth'
import { saveUpload } from '@/lib/uploadStore'

export const runtime = 'nodejs'

export async function POST(req: NextRequest) {
  const user = await getApiUser()
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  try {
    const formData = await req.formData()
    const file = formData.get('file') as File | null
    if (!file) return NextResponse.json({ error: 'No file uploaded.' }, { status: 400 })

    const buffer = Buffer.from(await file.arrayBuffer())
    if (buffer.length > 8 * 1024 * 1024) {
      return NextResponse.json({ error: 'File too large (max 8MB).' }, { status: 400 })
    }

    const record = await saveUpload({
      name: file.name,
      type: file.type || 'application/octet-stream',
      buffer,
    })

    return NextResponse.json({ ok: true, file: record })
  } catch (error) {
    return NextResponse.json({ error: 'Upload failed.' }, { status: 500 })
  }
}
