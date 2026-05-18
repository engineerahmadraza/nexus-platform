'use client'
import { useEffect, useState } from 'react'
import { BarChart2, TrendingUp, Globe, FileText, Zap } from 'lucide-react'
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts'

interface Analytics {
  totalGenerations: number
  totalUploads: number
  connectedPlatforms: number
  weeklyTrend: { day: string; count: number }[]
  platformBreakdown: { platform: string; count: number }[]
  domainBreakdown: { domain: string; count: number }[]
  recentActivity: { id: string; projectTitle: string; domain: string; platforms: string[]; contentCount: number; createdAt: string }[]
}

const PLATFORM_COLORS: Record<string, string> = {
  linkedin: '#5a6e7e', facebook: '#5a6a8e', instagram: '#7e6a5a',
  fiverr: '#5a7e6a', upwork: '#6a7e5a', freelancer: '#7e7a5a',
}
const DOMAIN_COLORS = ['#7e6e5a', '#5a7e6a', '#6a5a7e', '#5a6e7e', '#7e5a6a', '#6e7e5a']

export default function AnalyticsPage() {
  const [data, setData]     = useState<Analytics | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetch('/api/analytics')
      .then(r => r.json())
      .then(d => { setData(d); setLoading(false) })
      .catch(() => setLoading(false))
  }, [])

  if (loading) return (
    <div className="p-6 max-w-4xl mx-auto space-y-4">
      {[...Array(4)].map((_, i) => (
        <div key={i} className="glass-card rounded-2xl h-40 shimmer" />
      ))}
    </div>
  )

  if (!data) return (
    <div className="p-6 text-center" style={{ color: 'var(--text-muted)' }}>Failed to load analytics</div>
  )

  const hasData = data.totalGenerations > 0

  return (
    <div className="p-6 max-w-4xl mx-auto space-y-5">
      <div>
        <h1 className="font-semibold text-xl" style={{ color: 'var(--text-primary)', letterSpacing: '-0.02em' }}>Analytics</h1>
        <p className="text-sm mt-1" style={{ color: 'var(--text-muted)' }}>Generation history and platform insights</p>
      </div>

      {/* Summary cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { icon: Zap,      label: 'Generations', value: data.totalGenerations },
          { icon: FileText, label: 'Uploads',      value: data.totalUploads },
          { icon: Globe,    label: 'Platforms',    value: data.connectedPlatforms },
          { icon: BarChart2, label: 'This Week',   value: data.weeklyTrend.reduce((a, b) => a + b.count, 0) },
        ].map(({ icon: Icon, label, value }) => (
          <div key={label} className="glass-card rounded-2xl p-5">
            <Icon size={16} className="mb-3" style={{ color: 'var(--accent)' }} />
            <p className="text-2xl font-semibold" style={{ color: 'var(--text-primary)', letterSpacing: '-0.03em' }}>{value}</p>
            <p className="text-xs mt-1" style={{ color: 'var(--text-faint)' }}>{label}</p>
          </div>
        ))}
      </div>

      {!hasData ? (
        <div className="glass-card rounded-2xl p-16 text-center">
          <TrendingUp size={36} className="mx-auto mb-4" style={{ color: 'var(--accent)' }} />
          <p className="font-medium text-sm mb-2" style={{ color: 'var(--text-primary)' }}>No analytics yet</p>
          <p className="text-xs" style={{ color: 'var(--text-faint)' }}>Generate your first content to see insights</p>
        </div>
      ) : (
        <>
          {/* Weekly chart */}
          <div className="glass-card rounded-2xl p-6">
            <div className="flex items-center gap-2 mb-5">
              <TrendingUp size={15} style={{ color: 'var(--accent)' }} />
              <h2 className="font-medium text-sm" style={{ color: 'var(--text-primary)' }}>Weekly Generation Trend</h2>
            </div>
            <ResponsiveContainer width="100%" height={160}>
              <BarChart data={data.weeklyTrend} barSize={22}>
                <XAxis dataKey="day" tick={{ fontSize: 11, fill: 'var(--text-faint)' }} axisLine={false} tickLine={false} />
                <YAxis hide />
                <Tooltip
                  contentStyle={{ background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: 10, fontSize: 12, color: 'var(--text-primary)' }}
                  cursor={{ fill: 'var(--accent-subtle)', radius: 4 }}
                />
                <Bar dataKey="count" fill="var(--accent)" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Platform breakdown */}
            {data.platformBreakdown.length > 0 && (
              <div className="glass-card rounded-2xl p-6">
                <h2 className="font-medium text-sm mb-5" style={{ color: 'var(--text-primary)' }}>Platform Distribution</h2>
                <ResponsiveContainer width="100%" height={150}>
                  <PieChart>
                    <Pie data={data.platformBreakdown} cx="50%" cy="50%" innerRadius={45} outerRadius={65}
                      dataKey="count" nameKey="platform" paddingAngle={3}>
                      {data.platformBreakdown.map((entry, i) => (
                        <Cell key={i} fill={PLATFORM_COLORS[entry.platform] ?? DOMAIN_COLORS[i % DOMAIN_COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip
                      contentStyle={{ background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: 10, fontSize: 12, color: 'var(--text-primary)' }}
                    />
                  </PieChart>
                </ResponsiveContainer>
                <div className="space-y-2 mt-2">
                  {data.platformBreakdown.map((entry, i) => (
                    <div key={entry.platform} className="flex items-center gap-2 text-xs">
                      <div className="w-2 h-2 rounded-full flex-shrink-0"
                        style={{ background: PLATFORM_COLORS[entry.platform] ?? DOMAIN_COLORS[i % DOMAIN_COLORS.length] }} />
                      <span className="capitalize flex-1" style={{ color: 'var(--text-secondary)' }}>{entry.platform}</span>
                      <span style={{ color: 'var(--text-faint)' }}>{entry.count} posts</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Domain breakdown */}
            {data.domainBreakdown.length > 0 && (
              <div className="glass-card rounded-2xl p-6">
                <h2 className="font-medium text-sm mb-5" style={{ color: 'var(--text-primary)' }}>Engineering Domains</h2>
                <div className="space-y-3">
                  {data.domainBreakdown.slice(0, 6).map((entry, i) => (
                    <div key={entry.domain} className="flex items-center gap-3">
                      <div className="w-2 h-2 rounded-full flex-shrink-0"
                        style={{ background: DOMAIN_COLORS[i % DOMAIN_COLORS.length] }} />
                      <span className="text-xs flex-1 truncate" style={{ color: 'var(--text-secondary)' }}>{entry.domain}</span>
                      <span className="text-xs font-mono" style={{ color: 'var(--text-faint)' }}>{entry.count}</span>
                      <div className="w-16 h-1.5 rounded-full overflow-hidden" style={{ background: 'var(--bg-tertiary)' }}>
                        <div className="h-full rounded-full" style={{
                          width: `${(entry.count / Math.max(...data.domainBreakdown.map(d => d.count))) * 100}%`,
                          background: DOMAIN_COLORS[i % DOMAIN_COLORS.length],
                        }} />
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Recent activity table */}
          {data.recentActivity.length > 0 && (
            <div className="glass-card rounded-2xl p-6">
              <h2 className="font-medium text-sm mb-4" style={{ color: 'var(--text-primary)' }}>Generation History</h2>
              <div className="space-y-2">
                {data.recentActivity.map(item => (
                  <div key={item.id} className="flex items-center gap-4 p-3 rounded-xl transition-colors"
                    style={{ background: 'var(--bg-secondary)', border: '1px solid var(--border)' }}>
                    <div className="w-7 h-7 rounded-lg flex items-center justify-center flex-shrink-0"
                      style={{ background: 'var(--accent-subtle)' }}>
                      <Zap size={12} style={{ color: 'var(--accent)' }} />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-xs font-medium truncate" style={{ color: 'var(--text-primary)' }}>
                        {item.projectTitle || 'Untitled'}
                      </p>
                      <p className="text-xs truncate" style={{ color: 'var(--text-faint)' }}>{item.domain}</p>
                    </div>
                    <div className="flex flex-wrap gap-1 flex-shrink-0 max-w-[140px]">
                      {item.platforms?.slice(0, 3).map(p => (
                        <span key={p} className="tag-pill capitalize">{p.slice(0, 4)}</span>
                      ))}
                    </div>
                    <div className="text-right flex-shrink-0">
                      <p className="text-xs" style={{ color: 'var(--text-faint)' }}>
                        {new Date(item.createdAt).toLocaleDateString('en', { month: 'short', day: 'numeric' })}
                      </p>
                      <p className="text-xs font-mono" style={{ color: 'var(--text-faint)' }}>{item.contentCount} posts</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </>
      )}
    </div>
  )
}
