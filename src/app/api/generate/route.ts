/**
 * POST /api/generate
 * Accepts extracted text + user preferences → returns platform-optimized content
 * Rate limited: 10 requests/hour per user (free tier protection)
 */

import { NextRequest, NextResponse } from 'next/server'
import { generateContent, Platform, ContentVariant } from '@/lib/ai/contentEngine'
import { createRouteHandlerClient } from '@supabase/auth-helpers-nextjs'
import { cookies } from 'next/headers'

// In-memory rate limiter (replace with Redis on production VPS)
const rateLimitMap = new Map<string, { count: number; reset: number }>()

function checkRateLimit(userId: string): { allowed: boolean; remaining: number } {
  const now = Date.now()
  const window = 60 * 60 * 1000 // 1 hour
  const limit = 10

  const entry = rateLimitMap.get(userId)
  if (!entry || now > entry.reset) {
    rateLimitMap.set(userId, { count: 1, reset: now + window })
    return { allowed: true, remaining: limit - 1 }
  }
  if (entry.count >= limit) return { allowed: false, remaining: 0 }
  entry.count++
  return { allowed: true, remaining: limit - entry.count }
}

export async function POST(req: NextRequest) {
  try {
    const supabase = createRouteHandlerClient({ cookies })
    const { data: { session } } = await supabase.auth.getSession()
    if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

    const { allowed, remaining } = checkRateLimit(session.user.id)
    if (!allowed) {
      return NextResponse.json(
        { error: 'Rate limit exceeded. Free tier: 10 generations/hour.' },
        { status: 429, headers: { 'X-RateLimit-Remaining': '0' } }
      )
    }

    const body = await req.json()
    const {
      extractedText,
      platforms = ['linkedin', 'upwork'] as Platform[],
      variants   = ['client-focused', 'portfolio'] as ContentVariant[],
      userContext = '',
    } = body

    if (!extractedText || typeof extractedText !== 'string') {
      return NextResponse.json({ error: 'extractedText is required' }, { status: 400 })
    }
    if (extractedText.length > 10000) {
      return NextResponse.json({ error: 'Content too long. Max 10,000 characters.' }, { status: 400 })
    }

    const validPlatforms: Platform[] = ['linkedin','facebook','instagram','fiverr','upwork','freelancer']
    const validVariants: ContentVariant[] = ['client-focused','portfolio','recruitment','technical','viral']

    const cleanPlatforms = platforms.filter((p: any) => validPlatforms.includes(p as Platform))
    const cleanVariants  = variants.filter((v: any) => validVariants.includes(v as ContentVariant))

    if (cleanPlatforms.length === 0) return NextResponse.json({ error: 'No valid platforms specified' }, { status: 400 })
    if (cleanVariants.length  === 0) return NextResponse.json({ error: 'No valid variants specified'  }, { status: 400 })

    const result = await generateContent(extractedText, cleanPlatforms, cleanVariants, userContext)

    // Log generation to DB (for analytics)
    await supabase.from('generation_logs').insert({
      user_id: session.user.id,
      platforms: cleanPlatforms,
      variants: cleanVariants,
      project_title: result.projectTitle,
      domain: result.domain,
      content_count: result.content.length,
    })

    return NextResponse.json(result, {
      headers: { 'X-RateLimit-Remaining': String(remaining) }
    })

  } catch (err: unknown) {
    console.error('[/api/generate]', err)
    const message = err instanceof Error ? err.message : 'Generation failed'
    return NextResponse.json({ error: message }, { status: 500 })
  }
}
