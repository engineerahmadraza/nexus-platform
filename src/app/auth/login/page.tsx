'use client'
import { useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { supabase } from '@/lib/supabase'
import { useTheme } from '@/components/ui/ThemeProvider'
import { Sun, Moon, Zap, Eye, EyeOff, Loader2 } from 'lucide-react'
import toast from 'react-hot-toast'

export default function LoginPage() {
  const router = useRouter()
  const { theme, toggle } = useTheme()
  const [email, setEmail]       = useState('')
  const [password, setPassword] = useState('')
  const [showPw, setShowPw]     = useState(false)
  const [loading, setLoading]   = useState(false)

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    try {
      const { error } = await supabase.auth.signInWithPassword({ email, password })
      if (error) throw error
      toast.success('Welcome back')
      router.push('/dashboard')
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : 'Login failed')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen grid-bg flex items-center justify-center p-4 relative">
      <div className="pointer-events-none absolute inset-0">
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[400px] rounded-full"
          style={{ background: 'radial-gradient(ellipse, var(--accent-subtle) 0%, transparent 70%)' }} />
      </div>

      {/* Theme toggle */}
      <button onClick={toggle} className="btn-metal fixed top-5 right-5 w-9 h-9 rounded-lg flex items-center justify-center z-20">
        {theme === 'dark' ? <Sun size={15} style={{ color: 'var(--text-secondary)' }} /> : <Moon size={15} style={{ color: 'var(--text-secondary)' }} />}
      </button>

      <div className="glass-card rounded-2xl p-8 w-full max-w-sm relative z-10 fade-up">
        {/* Logo */}
        <div className="flex items-center gap-3 mb-8">
          <div className="w-9 h-9 rounded-xl flex items-center justify-center"
            style={{ background: 'var(--accent)' }}>
            <Zap size={17} style={{ color: 'var(--bg-primary)' }} />
          </div>
          <div>
            <p className="font-semibold text-sm" style={{ color: 'var(--text-primary)' }}>NEXUS</p>
            <p className="text-xs" style={{ color: 'var(--text-faint)' }}>Sign in to continue</p>
          </div>
        </div>

        <form onSubmit={handleLogin} className="space-y-4">
          <div>
            <label className="block text-xs font-medium mb-1.5" style={{ color: 'var(--text-secondary)' }}>Email</label>
            <input
              type="email" value={email} onChange={e => setEmail(e.target.value)} required
              className="input-metal w-full px-3 py-2.5 rounded-lg text-sm"
              placeholder="engineer@example.com"
            />
          </div>

          <div>
            <label className="block text-xs font-medium mb-1.5" style={{ color: 'var(--text-secondary)' }}>Password</label>
            <div className="relative">
              <input
                type={showPw ? 'text' : 'password'} value={password}
                onChange={e => setPassword(e.target.value)} required
                className="input-metal w-full px-3 py-2.5 pr-10 rounded-lg text-sm"
                placeholder="••••••••"
              />
              <button type="button" onClick={() => setShowPw(v => !v)}
                className="absolute right-3 top-1/2 -translate-y-1/2"
                style={{ color: 'var(--text-faint)' }}>
                {showPw ? <EyeOff size={14} /> : <Eye size={14} />}
              </button>
            </div>
          </div>

          <button type="submit" disabled={loading}
            className="btn-accent w-full py-2.5 rounded-lg text-sm font-medium flex items-center justify-center gap-2 mt-2">
            {loading ? <Loader2 size={14} className="animate-spin" /> : null}
            {loading ? 'Signing in…' : 'Sign In'}
          </button>
        </form>

        <p className="text-center text-xs mt-6" style={{ color: 'var(--text-faint)' }}>
          No account?{' '}
          <Link href="/auth/signup" style={{ color: 'var(--accent)' }} className="hover:underline">Sign up free</Link>
        </p>
      </div>
    </div>
  )
}
