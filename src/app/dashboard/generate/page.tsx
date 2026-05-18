'use client'
import { useState, useCallback } from 'react'
import { useDropzone } from 'react-dropzone'
import { Upload, FileText, Image, Loader2, CheckCircle, Copy, ExternalLink, ChevronDown, ChevronUp, Zap } from 'lucide-react'
import toast from 'react-hot-toast'
import type { GenerationResult, Platform, ContentVariant } from '@/lib/ai/contentEngine'

const PLATFORMS: { id: Platform; label: string; color: string }[] = [
  { id: 'linkedin',   label: 'LinkedIn',   color: '#5a6e7e' },
  { id: 'facebook',   label: 'Facebook',   color: '#5a6a8e' },
  { id: 'instagram',  label: 'Instagram',  color: '#7e6a5a' },
  { id: 'fiverr',     label: 'Fiverr',     color: '#5a7e6a' },
  { id: 'upwork',     label: 'Upwork',     color: '#6a7e5a' },
  { id: 'freelancer', label: 'Freelancer', color: '#7e7a5a' },
]

const VARIANTS: { id: ContentVariant; label: string; desc: string }[] = [
  { id: 'client-focused', label: 'Client-Focused',  desc: 'ROI & problem-solving angle' },
  { id: 'portfolio',      label: 'Portfolio',        desc: 'Skill & expertise showcase' },
  { id: 'technical',      label: 'Technical',        desc: 'Deep engineering audience' },
  { id: 'viral',          label: 'Viral',            desc: 'High engagement potential' },
  { id: 'recruitment',    label: 'Business Dev',     desc: 'Authority & lead generation' },
]

const PLATFORM_URLS: Record<Platform, string> = {
  linkedin:   'https://www.linkedin.com/feed/',
  facebook:   'https://www.facebook.com',
  instagram:  'https://www.instagram.com',
  fiverr:     'https://www.fiverr.com/seller_dashboard',
  upwork:     'https://www.upwork.com/freelancers/settings/profileoverview',
  freelancer: 'https://www.freelancer.com/users/settings.php',
}

interface ContentCard {
  platform: Platform
  variant: ContentVariant
  title: string
  body: string
  hashtags: string[]
  cta: string
  seoKeywords: string[]
}

export default function GeneratePage() {
  const [step, setStep]             = useState<'upload' | 'config' | 'generating' | 'results'>('upload')
  const [file, setFile]             = useState<File | null>(null)
  const [extractedText, setExtracted] = useState('')
  const [selectedPlatforms, setSelPlatforms] = useState<Platform[]>(['linkedin', 'upwork'])
  const [selectedVariants,  setSelVariants]  = useState<ContentVariant[]>(['client-focused', 'portfolio'])
  const [result, setResult]         = useState<GenerationResult | null>(null)
  const [analyzing, setAnalyzing]   = useState(false)
  const [expandedCard, setExpanded] = useState<string | null>(null)

  const onDrop = useCallback(async (accepted: File[]) => {
    const f = accepted[0]
    if (!f) return
    setFile(f)
    setAnalyzing(true)

    const fd = new FormData()
    fd.append('file', f)
    try {
      const res  = await fetch('/api/analyze', { method: 'POST', body: fd })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error)
      setExtracted(data.extractedText)
      toast.success(`Extracted ${data.extractedLength.toLocaleString()} characters`)
      setStep('config')
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : 'Analysis failed')
    } finally {
      setAnalyzing(false)
    }
  }, [])

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: {
      'application/pdf': ['.pdf'],
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document': ['.docx'],
      'text/plain': ['.txt'],
      'image/png': ['.png'],
      'image/jpeg': ['.jpg', '.jpeg'],
    },
    maxSize: 10 * 1024 * 1024,
    multiple: false,
  })

  const togglePlatform = (id: Platform) =>
    setSelPlatforms(prev => prev.includes(id) ? prev.filter(p => p !== id) : [...prev, id])

  const toggleVariant = (id: ContentVariant) =>
    setSelVariants(prev => prev.includes(id) ? prev.filter(v => v !== id) : [...prev, id])

  const handleGenerate = async () => {
    if (!selectedPlatforms.length || !selectedVariants.length) {
      toast.error('Select at least one platform and variant')
      return
    }
    setStep('generating')
    try {
      const res  = await fetch('/api/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ extractedText, platforms: selectedPlatforms, variants: selectedVariants }),
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error)
      setResult(data)
      setStep('results')
      toast.success(`Generated ${data.content.length} content pieces`)
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : 'Generation failed')
      setStep('config')
    }
  }

  const copyToClipboard = (text: string, label: string) => {
    navigator.clipboard.writeText(text)
    toast.success(`${label} copied`)
  }

  // ── Upload step ──────────────────────────────────────────────────────────
  if (step === 'upload') return (
    <div className="p-6 max-w-2xl mx-auto">
      <div className="mb-8">
        <h1 className="font-semibold text-xl" style={{ color: 'var(--text-primary)', letterSpacing: '-0.02em' }}>Generate Content</h1>
        <p className="text-sm mt-1" style={{ color: 'var(--text-muted)' }}>Upload your project file — AI will analyze and generate platform-ready content</p>
      </div>

      <div {...getRootProps()} className={`glass-card rounded-2xl p-12 text-center cursor-pointer transition-all ${isDragActive ? 'border-[var(--accent-hover)] scale-[1.01]' : ''}`}
        style={{ borderStyle: 'dashed', borderWidth: 2, borderColor: isDragActive ? 'var(--accent)' : 'var(--border)' }}>
        <input {...getInputProps()} />
        {analyzing ? (
          <div className="flex flex-col items-center gap-3">
            <Loader2 size={32} className="animate-spin" style={{ color: 'var(--accent)' }} />
            <p className="text-sm" style={{ color: 'var(--text-muted)' }}>Analyzing file with Claude AI…</p>
          </div>
        ) : (
          <div className="flex flex-col items-center gap-4">
            <div className="w-14 h-14 rounded-2xl flex items-center justify-center float"
              style={{ background: 'var(--accent-subtle)', border: '1px solid var(--border)' }}>
              <Upload size={24} style={{ color: 'var(--accent)' }} />
            </div>
            <div>
              <p className="font-medium text-sm mb-1" style={{ color: 'var(--text-primary)' }}>
                {isDragActive ? 'Drop your file here' : 'Drop file or click to browse'}
              </p>
              <p className="text-xs" style={{ color: 'var(--text-faint)' }}>PDF, DOCX, TXT, PNG, JPG · Max 10MB</p>
            </div>
          </div>
        )}
      </div>

      <div className="grid grid-cols-3 gap-3 mt-4">
        {[
          { icon: FileText, label: 'Research Papers', sub: 'PDF / DOCX' },
          { icon: FileText, label: 'MATLAB Reports',  sub: 'PDF / TXT' },
          { icon: Image,    label: 'Project Images',  sub: 'PNG / JPG' },
        ].map(({ icon: Icon, label, sub }) => (
          <div key={label} className="glass-card rounded-xl p-4 text-center">
            <Icon size={18} className="mx-auto mb-2" style={{ color: 'var(--accent)' }} />
            <p className="text-xs font-medium" style={{ color: 'var(--text-secondary)' }}>{label}</p>
            <p className="text-xs" style={{ color: 'var(--text-faint)' }}>{sub}</p>
          </div>
        ))}
      </div>
    </div>
  )

  // ── Config step ──────────────────────────────────────────────────────────
  if (step === 'config') return (
    <div className="p-6 max-w-2xl mx-auto">
      <div className="mb-6">
        <div className="flex items-center gap-3 mb-1">
          <CheckCircle size={16} style={{ color: 'var(--accent)' }} />
          <h1 className="font-semibold text-xl" style={{ color: 'var(--text-primary)', letterSpacing: '-0.02em' }}>Configure Generation</h1>
        </div>
        <p className="text-sm" style={{ color: 'var(--text-muted)' }}>
          <span className="font-mono text-xs px-2 py-0.5 rounded" style={{ background: 'var(--accent-subtle)' }}>{file?.name}</span>
          {' '}analyzed · {extractedText.length.toLocaleString()} chars extracted
        </p>
      </div>

      {/* Platforms */}
      <div className="glass-card rounded-2xl p-5 mb-4">
        <h2 className="font-medium text-sm mb-4" style={{ color: 'var(--text-primary)' }}>
          Target Platforms <span className="tag-pill ml-2">{selectedPlatforms.length} selected</span>
        </h2>
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
          {PLATFORMS.map(({ id, label, color }) => {
            const active = selectedPlatforms.includes(id)
            return (
              <button key={id} onClick={() => togglePlatform(id)}
                className="flex items-center gap-2 px-3 py-2.5 rounded-xl text-sm transition-all text-left"
                style={{
                  background: active ? `${color}18` : 'var(--bg-secondary)',
                  border: `1px solid ${active ? color + '60' : 'var(--border)'}`,
                  color: active ? 'var(--text-primary)' : 'var(--text-muted)',
                  fontWeight: active ? 500 : 400,
                }}>
                <div className="w-2 h-2 rounded-full flex-shrink-0" style={{ background: active ? color : 'var(--border-strong)' }} />
                {label}
              </button>
            )
          })}
        </div>
      </div>

      {/* Variants */}
      <div className="glass-card rounded-2xl p-5 mb-6">
        <h2 className="font-medium text-sm mb-4" style={{ color: 'var(--text-primary)' }}>
          Content Variants <span className="tag-pill ml-2">{selectedVariants.length} selected</span>
        </h2>
        <div className="space-y-2">
          {VARIANTS.map(({ id, label, desc }) => {
            const active = selectedVariants.includes(id)
            return (
              <button key={id} onClick={() => toggleVariant(id)}
                className="flex items-center justify-between w-full px-4 py-3 rounded-xl text-sm transition-all"
                style={{
                  background: active ? 'var(--accent-subtle)' : 'var(--bg-secondary)',
                  border: `1px solid ${active ? 'var(--border-strong)' : 'var(--border)'}`,
                }}>
                <div className="flex items-center gap-3">
                  <div className="w-4 h-4 rounded flex items-center justify-center"
                    style={{ background: active ? 'var(--accent)' : 'var(--border)', border: '1px solid var(--border-strong)' }}>
                    {active && <div className="w-2 h-2 rounded-sm" style={{ background: 'var(--bg-primary)' }} />}
                  </div>
                  <span style={{ color: active ? 'var(--text-primary)' : 'var(--text-secondary)', fontWeight: active ? 500 : 400 }}>{label}</span>
                </div>
                <span className="text-xs" style={{ color: 'var(--text-faint)' }}>{desc}</span>
              </button>
            )
          })}
        </div>
      </div>

      <div className="flex items-center gap-3">
        <button onClick={() => { setStep('upload'); setFile(null); setExtracted('') }}
          className="btn-metal px-4 py-2.5 rounded-xl text-sm" style={{ color: 'var(--text-secondary)' }}>
          Back
        </button>
        <button onClick={handleGenerate} disabled={!selectedPlatforms.length || !selectedVariants.length}
          className="btn-accent flex-1 py-2.5 rounded-xl text-sm font-medium flex items-center justify-center gap-2">
          <Zap size={15} />
          Generate {selectedPlatforms.length * selectedVariants.length} Posts
        </button>
      </div>
    </div>
  )

  // ── Generating step ──────────────────────────────────────────────────────
  if (step === 'generating') return (
    <div className="p-6 flex flex-col items-center justify-center min-h-[50vh]">
      <div className="glass-card rounded-2xl p-10 text-center max-w-sm w-full">
        <div className="w-14 h-14 rounded-2xl flex items-center justify-center mx-auto mb-5 float"
          style={{ background: 'var(--accent-subtle)', border: '1px solid var(--border)' }}>
          <Zap size={24} style={{ color: 'var(--accent)' }} />
        </div>
        <Loader2 size={20} className="animate-spin mx-auto mb-4" style={{ color: 'var(--accent)' }} />
        <p className="font-medium text-sm mb-1" style={{ color: 'var(--text-primary)' }}>Generating with Claude AI</p>
        <p className="text-xs" style={{ color: 'var(--text-faint)' }}>
          Creating {selectedPlatforms.length * selectedVariants.length} platform-optimized posts…
        </p>
      </div>
    </div>
  )

  // ── Results step ─────────────────────────────────────────────────────────
  if (step === 'results' && result) return (
    <div className="p-6 max-w-3xl mx-auto">
      <div className="flex items-start justify-between mb-6 flex-wrap gap-3">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <CheckCircle size={16} style={{ color: 'var(--accent)' }} />
            <h1 className="font-semibold text-xl" style={{ color: 'var(--text-primary)', letterSpacing: '-0.02em' }}>
              {result.projectTitle}
            </h1>
          </div>
          <p className="text-sm" style={{ color: 'var(--text-muted)' }}>{result.domain} · {result.content.length} posts generated</p>
        </div>
        <button onClick={() => setStep('upload')}
          className="btn-metal px-4 py-2 rounded-xl text-sm flex items-center gap-2" style={{ color: 'var(--text-secondary)' }}>
          <Upload size={14} /> New Upload
        </button>
      </div>

      {/* Tech stack */}
      <div className="flex flex-wrap gap-2 mb-6">
        {result.techStack?.map(t => <span key={t} className="tag-pill">{t}</span>)}
      </div>

      {/* Summary */}
      <div className="glass-card rounded-2xl p-5 mb-5">
        <p className="text-sm leading-relaxed" style={{ color: 'var(--text-secondary)' }}>{result.projectSummary}</p>
      </div>

      {/* Content cards */}
      <div className="space-y-3">
        {result.content.map((item, idx) => {
          const key     = `${item.platform}-${item.variant}`
          const isOpen  = expandedCard === key
          const plt     = PLATFORMS.find(p => p.id === item.platform)
          const fullText = `${item.body}\n\n${item.hashtags.map(h => `#${h}`).join(' ')}\n\n${item.cta}`

          return (
            <div key={idx} className="glass-card rounded-2xl overflow-hidden fade-up" style={{ animationDelay: `${idx * 40}ms` }}>
              {/* Header */}
              <button className="w-full flex items-center justify-between p-4 text-left"
                onClick={() => setExpanded(isOpen ? null : key)}>
                <div className="flex items-center gap-3">
                  <div className="w-3 h-3 rounded-full flex-shrink-0" style={{ background: plt?.color ?? 'var(--accent)' }} />
                  <span className="font-medium text-sm capitalize" style={{ color: 'var(--text-primary)' }}>{item.platform}</span>
                  <span className="tag-pill">{item.variant}</span>
                  <span className="text-xs hidden sm:block" style={{ color: 'var(--text-faint)' }}>{item.wordCount}w · {item.charCount}c</span>
                </div>
                <div className="flex items-center gap-2">
                  <button onClick={e => { e.stopPropagation(); copyToClipboard(fullText, item.platform) }}
                    className="btn-metal px-3 py-1.5 rounded-lg text-xs flex items-center gap-1.5" style={{ color: 'var(--text-secondary)' }}>
                    <Copy size={11} /> Copy
                  </button>
                  <a href={PLATFORM_URLS[item.platform as Platform]} target="_blank" rel="noopener noreferrer"
                    onClick={e => e.stopPropagation()}
                    className="btn-metal px-3 py-1.5 rounded-lg text-xs flex items-center gap-1.5" style={{ color: 'var(--text-secondary)' }}>
                    <ExternalLink size={11} /> Open
                  </a>
                  {isOpen ? <ChevronUp size={14} style={{ color: 'var(--text-faint)' }} /> : <ChevronDown size={14} style={{ color: 'var(--text-faint)' }} />}
                </div>
              </button>

              {/* Expanded content */}
              {isOpen && (
                <div className="px-4 pb-5 space-y-4" style={{ borderTop: '1px solid var(--border)' }}>
                  <div className="pt-4">
                    <p className="text-xs font-medium mb-2" style={{ color: 'var(--text-faint)', textTransform: 'uppercase', letterSpacing: '0.06em' }}>Post Body</p>
                    <p className="text-sm leading-relaxed whitespace-pre-wrap" style={{ color: 'var(--text-secondary)' }}>{item.body}</p>
                  </div>

                  <div>
                    <p className="text-xs font-medium mb-2" style={{ color: 'var(--text-faint)', textTransform: 'uppercase', letterSpacing: '0.06em' }}>Hashtags</p>
                    <div className="flex flex-wrap gap-1.5">
                      {item.hashtags.map(h => (
                        <button key={h} onClick={() => copyToClipboard(`#${h}`, h)}
                          className="tag-pill cursor-pointer hover:border-[var(--accent)]">#{h}</button>
                      ))}
                    </div>
                  </div>

                  <div>
                    <p className="text-xs font-medium mb-2" style={{ color: 'var(--text-faint)', textTransform: 'uppercase', letterSpacing: '0.06em' }}>Call to Action</p>
                    <p className="text-sm" style={{ color: 'var(--text-secondary)' }}>{item.cta}</p>
                  </div>

                  <div>
                    <p className="text-xs font-medium mb-2" style={{ color: 'var(--text-faint)', textTransform: 'uppercase', letterSpacing: '0.06em' }}>SEO Keywords</p>
                    <div className="flex flex-wrap gap-1.5">
                      {item.seoKeywords?.map(k => <span key={k} className="tag-pill">{k}</span>)}
                    </div>
                  </div>

                  <button onClick={() => copyToClipboard(fullText, `${item.platform} ${item.variant}`)}
                    className="btn-accent w-full py-2.5 rounded-xl text-sm font-medium flex items-center justify-center gap-2">
                    <Copy size={14} /> Copy Full Post for {item.platform}
                  </button>
                </div>
              )}
            </div>
          )
        })}
      </div>
    </div>
  )

  return null
}
