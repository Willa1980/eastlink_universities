import { NextRequest, NextResponse } from 'next/server'
import https from 'node:https'

/**
 * GET /api/image-proxy?url=<encoded-image-url>
 *
 * Proxies external university images so they render reliably even when the
 * source site has self-signed/invalid SSL certificates. The server fetches
 * the image with TLS verification relaxed and streams it back with the
 * correct content type.
 */
export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url)
  const url = searchParams.get('url')
  if (!url) {
    return NextResponse.json({ error: 'Missing url parameter' }, { status: 400 })
  }

  let parsed: URL
  try {
    parsed = new URL(url)
  } catch {
    return NextResponse.json({ error: 'Invalid url' }, { status: 400 })
  }
  if (parsed.protocol !== 'https:') {
    return NextResponse.json({ error: 'Only https images are supported' }, { status: 400 })
  }

  return new Promise((resolve) => {
    const req = https.get(
      url,
      {
        rejectUnauthorized: false,
        headers: {
          'User-Agent':
            'Mozilla/5.0 (compatible; EastAfricanUniversities/1.0; +https://eastafricanuniversities.education)',
          Accept: 'image/*,*/*',
        },
      },
      (res) => {
        if (res.statusCode === undefined || res.statusCode! < 200 || res.statusCode! >= 300) {
          resolve(
            NextResponse.json(
              { error: `Upstream returned ${res.statusCode}` },
              { status: res.statusCode ?? 502 },
            ),
          )
          return
        }

        const contentType = res.headers['content-type'] || 'image/png'
        const chunks: Buffer[] = []
        res.on('data', (chunk: Buffer) => chunks.push(chunk))
        res.on('end', () => {
          const buffer = Buffer.concat(chunks)
          resolve(
            new NextResponse(buffer, {
              status: 200,
              headers: {
                'Content-Type': contentType,
                'Cache-Control': 'public, max-age=86400, immutable',
                'Access-Control-Allow-Origin': '*',
              },
            }),
          )
        })
        res.on('error', (err: Error) => {
          resolve(
            NextResponse.json(
              { error: `Failed to fetch image: ${err.message}` },
              { status: 502 },
            ),
          )
        })
      },
    )

    req.on('error', (err: Error) => {
      resolve(
        NextResponse.json(
          { error: `Failed to fetch image: ${err.message}` },
          { status: 502 },
        ),
      )
    })

    req.setTimeout(15000, () => {
      req.destroy()
      resolve(
        NextResponse.json({ error: 'Request timed out' }, { status: 504 }),
      )
    })
  })
}
