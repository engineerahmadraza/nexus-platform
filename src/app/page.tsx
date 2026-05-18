'use client'
import Link from 'next/link'
import { useTheme } from '@/components/ui/ThemeProvider'
import { Sun, Moon, Zap, Shield, Globe, BarChart2, ArrowRight, Layers } from 'lucide-react'

const PLATFORMS = ['LinkedIn','Facebook','Instagram','Fiverr','Upwork','Freelancer']

const FEATURES = [
  { icon: Zap,      title: 'One Upload → Six Platforms', desc: 'Drop a PDF, DOCX, or image. AI generates platform-optimized content for every channel simultaneously.' },
  { icon: Shield,   title: 'AES-256 Encrypted Vault',   desc: 'Every API token encrypted before storage. Zero plaintext credentials anywhere in the system.' },
  { icon: Globe,    title: 'Official API Posting',       desc: 'LinkedIn & Meta Graph API for direct publishing. Formatted clipboard content for freelance platforms.' },
  { icon: Layers,   title: '5 Content Variants',         desc: 'Client-focused, portfolio, recruitment, technical, and viral variants generated in one click.' },
  { icon: BarChart2, title: 'Analytics Dashboard',       desc: 'Track generation history, platform usage, and content performance over time.' },
]

export default function Home() {
  const { theme, toggle } = useTheme()

  return (
    <div className="min-h-screen grid-bg relative overflow-hidden">
      {/* Ambient gradient */}
      <div className="pointer-events-none absolute inset-0">
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[600px] h-[400px] rounded-full"
          style={{ background: 'radial-gradient(ellipse, var(--accent-subtle) 0%, transparent 70%)' }} />
      </div>

      {/* Nav */}
      <nav className="relative z-10 flex items-center justify-between px-6 py-5 max-w-6xl mx-auto">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-lg flex items-center justify-center"
            style={{ background: 'var(--accent)', boxShadow: 'var(--shadow-sm)' }}>
            <Zap size={16} style={{ color: 'var(--bg-primary)' }} />
          </div>
          <span className="font-semibold tracking-tight" style={{ color: 'var(--text-primary)', fontSize: 16 }}>NEXUS</span>
          <span className="tag-pill">Beta</span>
        </div>
        <div className="flex items-center gap-3">
          <button onClick={toggle}
            className="btn-metal w-9 h-9 rounded-lg flex items-center justify-center"
            aria-label="Toggle theme">
            {theme === 'dark'
              ? <Sun size={15} style={{ color: 'var(--text-secondary)' }} />
              : <Moon size={15} style={{ color: 'var(--text-secondary)' }} />}
          </button>
          <Link href="/auth/login"
            className="btn-metal px-4 py-2 rounded-lg text-sm font-medium"
            style={{ color: 'var(--text-secondary)' }}>
            Sign In
          </Link>
          <Link href="/auth/signup"
            className="btn-accent px-4 py-2 rounded-lg text-sm font-medium">
            Get Started
          </Link>
        </div>
      </nav>

      {/* Hero */}
      <section className="relative z-10 max-w-6xl mx-auto px-6 pt-20 pb-24 text-center">
        <div className="tag-pill inline-flex items-center gap-2 mb-6">
          <span className="status-dot online" />
          <span>AI-Powered · Free Tier APIs · Production Ready</span>
        </div>

        <h1 className="font-semibold leading-tight mb-6"
          style={{ fontSize: 'clamp(2.2rem, 5vw, 3.8rem)', color: 'var(--text-primary)', letterSpacing: '-0.03em' }}>
          One Upload.<br />
          <span style={{ color: 'var(--text-muted)' }}>Six Platforms. Instantly.</span>
        </h1>

        <p className="max-w-2xl mx-auto mb-10 leading-relaxed"
          style={{ fontSize: '1.1rem', color: 'var(--text-muted)' }}>
          Upload your engineering project. NEXUS analyzes it with Claude AI and generates
          platform-optimized content for LinkedIn, Facebook, Instagram, Fiverr, Upwork, and Freelancer
          — each one perfectly tailored, SEO-optimized, and ready to post.
        </p>

        <div className="flex items-center justify-center gap-3 flex-wrap">
          <Link href="/auth/signup"
            className="btn-accent px-6 py-3 rounded-xl text-sm font-medium flex items-center gap-2">
            Start Free <ArrowRight size={15} />
          </Link>
          <Link href="/auth/login"
            className="btn-metal px-6 py-3 rounded-xl text-sm font-medium"
            style={{ color: 'var(--text-secondary)' }}>
            Sign In to Dashboard
          </Link>
        </div>

        {/* Platform pills */}
        <div className="flex flex-wrap justify-center gap-2 mt-12">
          {PLATFORMS.map(p => (
            <span key={p} className="tag-pill px-4 py-1.5 text-xs">{p}</span>
          ))}
        </div>
      </section>

      {/* Features */}
      <section className="relative z-10 max-w-6xl mx-auto px-6 pb-24">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {FEATURES.map(({ icon: Icon, title, desc }) => (
            <div key={title} className="glass-card rounded-2xl p-6">
              <div className="w-10 h-10 rounded-xl flex items-center justify-center mb-4"
                style={{ background: 'var(--accent-subtle)', border: '1px solid var(--border)' }}>
                <Icon size={18} style={{ color: 'var(--accent)' }} />
              </div>
              <h3 className="font-semibold mb-2 text-sm" style={{ color: 'var(--text-primary)' }}>{title}</h3>
              <p className="text-xs leading-relaxed" style={{ color: 'var(--text-muted)' }}>{desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Footer */}
      <footer className="relative z-10 border-t py-8 text-center"
        style={{ borderColor: 'var(--border)', color: 'var(--text-faint)', fontSize: 12 }}>
        <p>NEXUS · Built with Claude AI · All data encrypted at rest</p>
      </footer>
    </div>
  )
}
