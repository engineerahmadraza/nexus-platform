'use client'
import { useState, useEffect } from 'react'
import { Shield, Key, CheckCircle, Trash2, ChevronDown, ChevronUp, ExternalLink, Loader2, Eye, EyeOff } from 'lucide-react'
import toast from 'react-hot-toast'

interface PlatformConfig {
  id: string
  label: string
  color: string
  method: 'api' | 'clipboard'
  fields: { key: string; label: string; placeholder: string; link?: string }[]
  docs: string
}

const PLATFORMS: PlatformConfig[] = [
  {
    id: 'linkedin', label: 'LinkedIn', color: '#5a6e7e', method: 'api',
    docs: 'https://learn.microsoft.com/en-us/linkedin/marketing/getting-started',
    fields: [
      { key: 'accessToken', label: 'Access Token', placeholder: 'AQX...', link: 'https://www.linkedin.com/developers/apps' },
      { key: 'personUrn',   label: 'Person URN',   placeholder: 'xxxxxxxx' },
    ],
  },
  {
    id: 'facebook', label: 'Facebook', color: '#5a6a8e', method: 'api',
    docs: 'https://developers.facebook.com/docs/pages/getting-started',
    fields: [
      { key: 'pageToken', label: 'Page Access Token', placeholder: 'EAAxxxxxxx', link: 'https://developers.facebook.com/tools/explorer' },
      { key: 'pageId',    label: 'Page ID',            placeholder: '123456789' },
    ],
  },
  {
    id: 'instagram', label: 'Instagram', color: '#7e6a5a', method: 'api',
    docs: 'https://developers.facebook.com/docs/instagram-api/getting-started',
    fields: [
      { key: 'pageToken',   label: 'Facebook Page Token', placeholder: 'EAAxxxxxxx', link: 'https://developers.facebook.com/tools/explorer' },
      { key: 'igAccountId', label: 'IG Business Account ID', placeholder: '123456789' },
    ],
  },
  {
    id: 'fiverr', label: 'Fiverr', color: '#5a7e6a', method: 'clipboard',
    docs: 'https://www.fiverr.com/seller_dashboard',
    fields: [
      { key: 'username', label: 'Fiverr Username (for reference)', placeholder: 'your_username' },
    ],
  },
  {
    id: 'upwork', label: 'Upwork', color: '#6a7e5a', method: 'clipboard',
    docs: 'https://www.upwork.com/freelancers/settings/profileoverview',
    fields: [
      { key: 'profileUrl', label: 'Profile URL (for reference)', placeholder: 'https://www.upwork.com/freelancers/~...' },
    ],
  },
  {
    id: 'freelancer', label: 'Freelancer', color: '#7e7a5a', method: 'clipboard',
    docs: 'https://www.freelancer.com/users/settings.php',
    fields: [
      { key: 'username', label: 'Freelancer Username (for reference)', placeholder: 'your_username' },
    ],
  },
]

interface ConfiguredPlatform { platform: string; isActive: boolean; lastUpdated: string }

export default function SettingsPage() {
  const [configured, setConfigured]   = useState<ConfiguredPlatform[]>([])
  const [expanded, setExpanded]       = useState<string | null>(null)
  const [formData, setFormData]       = useState<Record<string, Record<string, string>>>({})
  const [showFields, setShowFields]   = useState<Record<string, boolean>>({})
  const [saving, setSaving]           = useState<string | null>(null)
  const [deleting, setDeleting]       = useState<string | null>(null)

  useEffect(() => {
    fetch('/api/credentials')
      .then(r => r.json())
      .then(d => setConfigured(d.credentials ?? []))
      .catch(() => {})
  }, [])

  const isConfigured = (id: string) => configured.some(c => c.platform === id && c.isActive)

  const handleSave = async (platformId: string) => {
    const data = formData[platformId] ?? {}
    if (!Object.values(data).some(v => v.trim())) { toast.error('Enter at least one field'); return }
    setSaving(platformId)
    try {
      const res = await fetch('/api/credentials', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ platform: platformId, credentials: data }),
      })
      const json = await res.json()
      if (!res.ok) throw new Error(json.error)
      toast.success(`${platformId} credentials saved & encrypted`)
      setConfigured(prev => {
        const filtered = prev.filter(c => c.platform !== platformId)
        return [...filtered, { platform: platformId, isActive: true, lastUpdated: new Date().toISOString() }]
      })
      setExpanded(null)
      setFormData(prev => ({ ...prev, [platformId]: {} }))
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : 'Save failed')
    } finally {
      setSaving(null)
    }
  }

  const handleDelete = async (platformId: string) => {
    setDeleting(platformId)
    try {
      const res = await fetch('/api/credentials', {
        method: 'DELETE',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ platform: platformId }),
      })
      if (!res.ok) throw new Error('Delete failed')
      toast.success(`${platformId} credentials removed`)
      setConfigured(prev => prev.filter(c => c.platform !== platformId))
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : 'Delete failed')
    } finally {
      setDeleting(null)
    }
  }

  return (
    <div className="p-6 max-w-2xl mx-auto">
      <div className="mb-8">
        <h1 className="font-semibold text-xl" style={{ color: 'var(--text-primary)', letterSpacing: '-0.02em' }}>Settings</h1>
        <p className="text-sm mt-1" style={{ color: 'var(--text-muted)' }}>Platform connections & credential vault</p>
      </div>

      {/* Security banner */}
      <div className="glass-card rounded-2xl p-4 mb-6 flex items-start gap-4">
        <div className="w-9 h-9 rounded-xl flex items-center justify-center flex-shrink-0"
          style={{ background: 'var(--accent-subtle)', border: '1px solid var(--border)' }}>
          <Shield size={17} style={{ color: 'var(--accent)' }} />
        </div>
        <div>
          <p className="font-medium text-sm mb-1" style={{ color: 'var(--text-primary)' }}>Zero-Knowledge Credential Vault</p>
          <p className="text-xs leading-relaxed" style={{ color: 'var(--text-muted)' }}>
            All tokens are encrypted with AES-256 + PBKDF2 (100,000 iterations) before storage.
            Credentials are decrypted server-side only, at request time. They are never returned to the browser after saving.
          </p>
        </div>
      </div>

      {/* Platform list */}
      <div className="space-y-3">
        {PLATFORMS.map(platform => {
          const active  = isConfigured(platform.id)
          const isOpen  = expanded === platform.id
          const conf    = configured.find(c => c.platform === platform.id)

          return (
            <div key={platform.id} className="glass-card rounded-2xl overflow-hidden">
              {/* Header row */}
              <button className="w-full flex items-center gap-4 p-4 text-left"
                onClick={() => setExpanded(isOpen ? null : platform.id)}>
                <div className="w-3 h-3 rounded-full flex-shrink-0" style={{ background: platform.color }} />
                <div className="flex-1">
                  <div className="flex items-center gap-2">
                    <span className="font-medium text-sm" style={{ color: 'var(--text-primary)' }}>{platform.label}</span>
                    <span className="tag-pill">{platform.method === 'api' ? 'Direct API' : 'Clipboard'}</span>
                    {active && (
                      <span className="flex items-center gap-1 text-xs" style={{ color: 'var(--accent)' }}>
                        <CheckCircle size={11} /> Active
                      </span>
                    )}
                  </div>
                  {conf && (
                    <p className="text-xs mt-0.5" style={{ color: 'var(--text-faint)' }}>
                      Last updated {new Date(conf.lastUpdated).toLocaleDateString()}
                    </p>
                  )}
                </div>
                <div className="flex items-center gap-2">
                  {active && (
                    <button onClick={e => { e.stopPropagation(); handleDelete(platform.id) }}
                      className="btn-metal p-1.5 rounded-lg" style={{ color: 'var(--text-faint)' }}
                      disabled={deleting === platform.id}>
                      {deleting === platform.id ? <Loader2 size={13} className="animate-spin" /> : <Trash2 size={13} />}
                    </button>
                  )}
                  {isOpen ? <ChevronUp size={15} style={{ color: 'var(--text-faint)' }} /> : <ChevronDown size={15} style={{ color: 'var(--text-faint)' }} />}
                </div>
              </button>

              {/* Expanded form */}
              {isOpen && (
                <div className="px-4 pb-5 space-y-4" style={{ borderTop: '1px solid var(--border)' }}>
                  <div className="pt-4">
                    {platform.method === 'clipboard' ? (
                      <div className="p-3 rounded-xl text-xs leading-relaxed mb-4"
                        style={{ background: 'var(--accent-subtle)', border: '1px solid var(--border)', color: 'var(--text-muted)' }}>
                        {platform.label} uses <strong>Clipboard workflow</strong> — NEXUS generates perfectly formatted content
                        you paste directly. No bot automation. No ToS risk. All content generated and ready to copy.
                      </div>
                    ) : (
                      <div className="flex items-center gap-2 mb-4">
                        <Key size={13} style={{ color: 'var(--accent)' }} />
                        <p className="text-xs" style={{ color: 'var(--text-muted)' }}>Credentials encrypted AES-256 before saving. Never stored in plaintext.</p>
                      </div>
                    )}

                    <div className="space-y-3">
                      {platform.fields.map(field => {
                        const isPassword = field.key.toLowerCase().includes('token') || field.key.toLowerCase().includes('secret')
                        const show = showFields[`${platform.id}-${field.key}`]
                        return (
                          <div key={field.key}>
                            <div className="flex items-center justify-between mb-1.5">
                              <label className="text-xs font-medium" style={{ color: 'var(--text-secondary)' }}>{field.label}</label>
                              {field.link && (
                                <a href={field.link} target="_blank" rel="noopener noreferrer"
                                  className="text-xs flex items-center gap-1" style={{ color: 'var(--accent)' }}>
                                  Get token <ExternalLink size={10} />
                                </a>
                              )}
                            </div>
                            <div className="relative">
                              <input
                                type={isPassword && !show ? 'password' : 'text'}
                                placeholder={field.placeholder}
                                value={formData[platform.id]?.[field.key] ?? ''}
                                onChange={e => setFormData(prev => ({
                                  ...prev,
                                  [platform.id]: { ...(prev[platform.id] ?? {}), [field.key]: e.target.value }
                                }))}
                                className="input-metal w-full px-3 py-2.5 rounded-lg text-sm font-mono"
                              />
                              {isPassword && (
                                <button type="button"
                                  className="absolute right-3 top-1/2 -translate-y-1/2"
                                  style={{ color: 'var(--text-faint)' }}
                                  onClick={() => setShowFields(prev => ({ ...prev, [`${platform.id}-${field.key}`]: !show }))}>
                                  {show ? <EyeOff size={13} /> : <Eye size={13} />}
                                </button>
                              )}
                            </div>
                          </div>
                        )
                      })}
                    </div>

                    <div className="flex items-center gap-2 mt-4">
                      <a href={platform.docs} target="_blank" rel="noopener noreferrer"
                        className="btn-metal px-3 py-2 rounded-xl text-xs flex items-center gap-1.5" style={{ color: 'var(--text-secondary)' }}>
                        <ExternalLink size={12} /> Docs
                      </a>
                      <button onClick={() => handleSave(platform.id)} disabled={saving === platform.id}
                        className="btn-accent flex-1 py-2 rounded-xl text-sm font-medium flex items-center justify-center gap-2">
                        {saving === platform.id ? <Loader2 size={13} className="animate-spin" /> : <Shield size={13} />}
                        {saving === platform.id ? 'Encrypting & Saving…' : 'Save Encrypted'}
                      </button>
                    </div>
                  </div>
                </div>
              )}
            </div>
          )
        })}
      </div>
    </div>
  )
}
