/**
 * GET /api/analytics
 * Returns generation stats, platform usage, and content history for the dashboard
 */

import { NextResponse } from 'next/server'
import { createRouteHandlerClient } from '@supabase/auth-helpers-nextjs'
import { cookies } from 'next/headers'

export async function GET() {
  try {
    const supabase = createRouteHandlerClient({ cookies })
    const { data: { session } } = await supabase.auth.getSession()
    if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

    const uid = session.user.id

    const [logsRes, uploadsRes, credRes] = await Promise.all([
      supabase.from('generation_logs')
        .select('*')
        .eq('user_id', uid)
        .order('created_at', { ascending: false })
        .limit(50),
      supabase.from('file_uploads')
        .select('*')
        .eq('user_id', uid)
        .order('created_at', { ascending: false })
        .limit(20),
      supabase.from('platform_credentials')
        .select('platform, is_active')
        .eq('user_id', uid),
    ])

    const logs = logsRes.data ?? []

    // Platform frequency
    const platformCounts: Record<string, number> = {}
    for (const log of logs) {
      for (const p of (log.platforms ?? [])) {
        platformCounts[p] = (platformCounts[p] ?? 0) + 1
      }
    }

    // Domain frequency
    const domainCounts: Record<string, number> = {}
    for (const log of logs) {
      if (log.domain) domainCounts[log.domain] = (domainCounts[log.domain] ?? 0) + 1
    }

    // Weekly generation trend (last 7 days)
    const now = Date.now()
    const weekTrend = Array.from({ length: 7 }, (_, i) => {
      const day = new Date(now - (6 - i) * 86400000)
      const label = day.toLocaleDateString('en', { weekday: 'short' })
      const count = logs.filter(l => {
        const d = new Date(l.created_at)
        return d.toDateString() === day.toDateString()
      }).length
      return { day: label, count }
    })

    return NextResponse.json({
      totalGenerations: logs.length,
      totalUploads: (uploadsRes.data ?? []).length,
      connectedPlatforms: (credRes.data ?? []).filter(c => c.is_active).length,
      platformBreakdown: Object.entries(platformCounts).map(([platform, count]) => ({ platform, count })),
      domainBreakdown: Object.entries(domainCounts).map(([domain, count]) => ({ domain, count })),
      weeklyTrend: weekTrend,
      recentActivity: logs.slice(0, 10).map(l => ({
        id: l.id,
        projectTitle: l.project_title,
        domain: l.domain,
        platforms: l.platforms,
        contentCount: l.content_count,
        createdAt: l.created_at,
      })),
    })
  } catch (err) {
    console.error('[/api/analytics]', err)
    return NextResponse.json({ error: 'Failed to load analytics' }, { status: 500 })
  }
}
