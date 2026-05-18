/**
 * POST /api/credentials — Save encrypted platform credentials
 * GET  /api/credentials — List which platforms are configured (no decryption)
 * DELETE /api/credentials — Remove a platform credential
 *
 * AES-256 encryption applied BEFORE database write. Server-side only.
 * Tokens NEVER returned to client after storage.
 */

import { NextRequest, NextResponse } from 'next/server'
import { createRouteHandlerClient } from '@supabase/auth-helpers-nextjs'
import { cookies } from 'next/headers'
import { encrypt } from '@/lib/encryption'

export async function GET() {
  try {
    const supabase = createRouteHandlerClient({ cookies })
    const { data: { session } } = await supabase.auth.getSession()
    if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

    const { data, error } = await supabase
      .from('platform_credentials')
      .select('platform, created_at, updated_at, is_active')
      .eq('user_id', session.user.id)

    if (error) throw error

    // Return only metadata — never tokens
    return NextResponse.json({
      credentials: data.map(c => ({
        platform: c.platform,
        configured: true,
        isActive: c.is_active,
        lastUpdated: c.updated_at,
      }))
    })
  } catch (err) {
    console.error('[GET /api/credentials]', err)
    return NextResponse.json({ error: 'Failed to fetch credentials' }, { status: 500 })
  }
}

export async function POST(req: NextRequest) {
  try {
    const supabase = createRouteHandlerClient({ cookies })
    const { data: { session } } = await supabase.auth.getSession()
    if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

    const body = await req.json()
    const { platform, credentials } = body

    const validPlatforms = ['linkedin', 'facebook', 'instagram', 'fiverr', 'upwork', 'freelancer']
    if (!validPlatforms.includes(platform)) {
      return NextResponse.json({ error: 'Invalid platform' }, { status: 400 })
    }

    // Encrypt each credential field individually
    const encryptedFields: Record<string, string> = {}
    for (const [key, value] of Object.entries(credentials)) {
      if (typeof value === 'string' && value.trim()) {
        encryptedFields[key] = encrypt(value.trim())
      }
    }

    const { error } = await supabase
      .from('platform_credentials')
      .upsert({
        user_id: session.user.id,
        platform,
        encrypted_data: encryptedFields,
        is_active: true,
        updated_at: new Date().toISOString(),
      }, { onConflict: 'user_id,platform' })

    if (error) throw error

    return NextResponse.json({ success: true, platform })
  } catch (err) {
    console.error('[POST /api/credentials]', err)
    return NextResponse.json({ error: 'Failed to save credentials' }, { status: 500 })
  }
}

export async function DELETE(req: NextRequest) {
  try {
    const supabase = createRouteHandlerClient({ cookies })
    const { data: { session } } = await supabase.auth.getSession()
    if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

    const { platform } = await req.json()

    const { error } = await supabase
      .from('platform_credentials')
      .delete()
      .eq('user_id', session.user.id)
      .eq('platform', platform)

    if (error) throw error
    return NextResponse.json({ success: true })
  } catch (err) {
    console.error('[DELETE /api/credentials]', err)
    return NextResponse.json({ error: 'Failed to delete credential' }, { status: 500 })
  }
}
