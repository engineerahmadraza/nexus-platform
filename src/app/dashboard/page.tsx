'use client'
import { useEffect, useState } from 'react'
import Link from 'next/link'
import { BarChart2, Upload, Zap, Globe, ArrowRight, TrendingUp, Clock } from 'lucide-react'
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts'

interface Analytics {
  totalGenerations: number
  totalUploads: number
  connectedPlatforms: number
  weeklyTrend: { day: string; count: number }[]
  platformBreakdown: { platform: string; count: number }[]
  recentActivity: { id: string; projectTitle: string; domain: string; platforms: string[]; createdAt: string }[]
}

const PLATFORM_COLORS: Record<string, string> = {
  linkedin: '#5a6e7e', facebook: '#5a6a8e', instagram: '#7e6a5a',
  fiverr: '#5a7e6a', upwork: '#6a7e5a', freelancer: '#7e7a5a',
}

export default function DashboardPage() {
  const [data, setData]     = useState<Analytics | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetch('/api/analytics')
      .then(r => r.json())
      .then(d => { setData(d); setLoading(false) })
      .catch(() => setLoading(false))
  }, [])

  const STATS = data ? [
    { icon: Zap,      label: 'Total Generations', value: data.totalGenerations, sub: 'All time' },
    { icon: Upload,   label: 'Files Analyzed',    value: data.totalUploads,     sub: 'Uploaded' },
    { icon: Globe,    label: 'Platforms Active',  value: data.connectedPlatforms, sub: 'Connected' },
    { icon: BarChart2, label: 'This Week',         value: data.weeklyTrend.reduce((a,b) => a + b.count, 0), sub: 'Generations' },
  ] : []

  return (
    <div className="p-6 max-w-5xl mx-auto space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-semibold text-xl" style={{ color: 'var(--text-primary)', letterSpacing: '-0.02em' }}>Overview</h1>
          <p className="text-sm mt-0.5" style={{ color: 'var(--text-muted)' }}>Your content generation dashboard</p>
        </div>
        <Link href="/dashboard/generate"
          className="btn-accent px-4 py-2 rounded-xl text-sm font-medium flex items-center gap-2">
          <Upload size={14} /> Generate
        </Link>
      </div>

      {/* Stats */}
      {loading ? (
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {[...Array(4)].map((_, i) => (
            <div key={i} className="glass-card rounded-2xl p-5 h-24 shimmer" />
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {STATS.map(({ icon: Icon, label, value, sub }) => (
            <div key={label} className="glass-card rounded-2xl p-5">
              <div className="flex items-start justify-between mb-3">
                <Icon size={16} style={{ color: 'var(--accent)' }} />
                <span className="tag-pill">{sub}</span>
              </div>
              <p className="text-2xl font-semibold" style={{ color: 'var(--text-primary)', letterSpacing: '-0.03em' }}>{value}</p>
              <p className="text-xs mt-1" style={{ color: 'var(--text-faint)' }}>{label}</p>
            </div>
          ))}
        </div>
      )}

      {/* Weekly trend chart */}
      {data && data.weeklyTrend.some(d => d.count > 0) && (
        <div className="glass-card rounded-2xl p-6">
          <div className="flex items-center gap-2 mb-5">
            <TrendingUp size={15} style={{ color: 'var(--accent)' }} />
            <h2 className="font-medium text-sm" style={{ color: 'var(--text-primary)' }}>Weekly Activity</h2>
          </div>
          <ResponsiveContainer width="100%" height={140}>
            <BarChart data={data.weeklyTrend} barSize={20}>
              <XAxis dataKey="day" tick={{ fontSize: 11, fill: 'var(--text-faint)' }} axisLine={false} tickLine={false} />
              <YAxis hide />
              <Tooltip
                contentStyle={{ background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: 10, fontSize: 12, color: 'var(--text-primary)' }}
                cursor={{ fill: 'var(--accent-subtle)' }}
              />
              <Bar dataKey="count" fill="var(--accent)" radius={[4,4,0,0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Platform breakdown */}
        {data && data.platformBreakdown.length > 0 && (
          <div className="glass-card rounded-2xl p-6">
            <h2 className="font-medium text-sm mb-4" style={{ color: 'var(--text-primary)' }}>Platform Usage</h2>
            <div className="space-y-3">
              {data.platformBreakdown.slice(0,6).map(({ platform, count }) => (
                <div key={platform} className="flex items-center gap-3">
                  <div className="w-2 h-2 rounded-full flex-shrink-0"
                    style={{ background: PLATFORM_COLORS[platform] ?? 'var(--accent)' }} />
                  <span className="text-sm capitalize flex-1" style={{ color: 'var(--text-secondary)' }}>{platform}</span>
                  <span className="text-xs font-mono" style={{ color: 'var(--text-faint)' }}>{count}</span>
                  <div className="w-20 h-1.5 rounded-full overflow-hidden" style={{ background: 'var(--bg-tertiary)' }}>
                    <div className="h-full rounded-full" style={{
                      width: `${(count / Math.max(...data.platformBreakdown.map(p => p.count))) * 100}%`,
                      background: PLATFORM_COLORS[platform] ?? 'var(--accent)'
                    }} />
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Recent activity */}
        {data && data.recentActivity.length > 0 && (
          <div className="glass-card rounded-2xl p-6">
            <div className="flex items-center justify-between mb-4">
              <h2 className="font-medium text-sm" style={{ color: 'var(--text-primary)' }}>Recent Activity</h2>
              <Clock size={14} style={{ color: 'var(--text-faint)' }} />
            </div>
            <div className="space-y-3">
              {data.recentActivity.slice(0,5).map(item => (
                <div key={item.id} className="flex items-start gap-3 py-2"
                  style={{ borderBottom: '1px solid var(--border)' }}>
                  <div className="w-7 h-7 rounded-lg flex items-center justify-center flex-shrink-0 mt-0.5"
                    style={{ background: 'var(--accent-subtle)' }}>
                    <Zap size={12} style={{ color: 'var(--accent)' }} />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-xs font-medium truncate" style={{ color: 'var(--text-primary)' }}>
                      {item.projectTitle || 'Untitled Project'}
                    </p>
                    <p className="text-xs mt-0.5 truncate" style={{ color: 'var(--text-faint)' }}>
                      {item.domain} · {item.platforms?.join(', ')}
                    </p>
                  </div>
                  <span className="text-xs flex-shrink-0" style={{ color: 'var(--text-faint)' }}>
                    {new Date(item.createdAt).toLocaleDateString('en', { month: 'short', day: 'numeric' })}
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Empty state */}
        {data && data.totalGenerations === 0 && (
          <div className="glass-card rounded-2xl p-10 col-span-2 text-center">
            <Zap size={32} className="mx-auto mb-4" style={{ color: 'var(--accent)' }} />
            <h3 className="font-medium mb-2" style={{ color: 'var(--text-primary)' }}>No generations yet</h3>
            <p className="text-sm mb-5" style={{ color: 'var(--text-muted)' }}>Upload your first project to get started</p>
            <Link href="/dashboard/generate"
              className="btn-accent px-5 py-2.5 rounded-xl text-sm font-medium inline-flex items-center gap-2">
              Generate Content <ArrowRight size={14} />
            </Link>
          </div>
        )}
      </div>
    </div>
  )
}
