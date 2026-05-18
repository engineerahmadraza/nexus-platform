'use client'
import { useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { supabase } from '@/lib/supabase'
import { useTheme } from '@/components/ui/ThemeProvider'
import { Sun, Moon, Zap, Eye, EyeOff, Loader2, CheckCircle } from 'lucide-react'
import toast from 'react-hot-toast'

export default function SignupPage() {
  const router = useRouter()
  const { theme, toggle } = useTheme()
  const [email, setEmail]       = useState('')
  const [password, setPassword] = useState('')
  const [name, setName]         = useState('')
  const [showPw, setShowPw]     = useState(false)
  const [loading, setLoading]   = useState(false)
  const [done, setDone]         = useState(false)

  const handleSignup = async (e: React.FormEvent) => {
    e.preventDefault()
    if (password.length < 8) { toast.error('Password must be 8+ characters'); return }
    setLoading(true)
    try {
      const { error } = await supabase.auth.signUp({
        email, password,
        options: { data: { full_name: name }, emailRedirectTo: `${window.location.origin}/dashboard` }
      })
      if (error) throw error
      setDone(true)
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : 'Signup failed')
    } finally {
      setLoading(false)
    }
  }

  if (done) return (
    <div className="min-h-screen grid-bg flex items-center justify-center p-4">
      <div className="glass-card rounded-2xl p-10 w-full max-w-sm text-center fade-up">
        <CheckCircle size={40} className="mx-auto mb-4" style={{ color: 'var(--accent)' }} />
        <h2 className="font-semibold text-lg mb-2" style={{ color: 'var(--text-primary)' }}>Check your email</h2>
        <p className="text-sm" style={{ color: 'var(--text-muted)' }}>
          We sent a confirmation link to <strong>{email}</strong>. Click it to activate your account.
        </p>
        <Link href="/auth/login" className="btn-metal mt-6 px-5 py-2.5 rounded-lg text-sm inline-block" style={{ color: 'var(--text-secondary)' }}>
          Back to Sign In
        </Link>
      </div>
    </div>
  )

  return (
    <div className="min-h-screen grid-bg flex items-center justify-center p-4 relative">
      <div className="pointer-events-none absolute inset-0">
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[400px] rounded-full"
          style={{ background: 'radial-gradient(ellipse, var(--accent-subtle) 0%, transparent 70%)' }} />
      </div>
      <button onClick={toggle} className="btn-metal fixed top-5 right-5 w-9 h-9 rounded-lg flex items-center justify-center z-20">
        {theme === 'dark' ? <Sun size={15} style={{ color: 'var(--text-secondary)' }} /> : <Moon size={15} style={{ color: 'var(--text-secondary)' }} />}
      </button>

      <div className="glass-card rounded-2xl p-8 w-full max-w-sm relative z-10 fade-up">
        <div className="flex items-center gap-3 mb-8">
          <div className="w-9 h-9 rounded-xl flex items-center justify-center" style={{ background: 'var(--accent)' }}>
            <Zap size={17} style={{ color: 'var(--bg-primary)' }} />
          </div>
          <div>
            <p className="font-semibold text-sm" style={{ color: 'var(--text-primary)' }}>NEXUS</p>
            <p className="text-xs" style={{ color: 'var(--text-faint)' }}>Create your account</p>
          </div>
        </div>

        <form onSubmit={handleSignup} className="space-y-4">
          <div>
            <label className="block text-xs font-medium mb-1.5" style={{ color: 'var(--text-secondary)' }}>Full Name</label>
            <input type="text" value={name} onChange={e => setName(e.target.value)} required
              className="input-metal w-full px-3 py-2.5 rounded-lg text-sm" placeholder="Ahmad Engineer" />
          </div>
          <div>
            <label className="block text-xs font-medium mb-1.5" style={{ color: 'var(--text-secondary)' }}>Email</label>
            <input type="email" value={email} onChange={e => setEmail(e.target.value)} required
              className="input-metal w-full px-3 py-2.5 rounded-lg text-sm" placeholder="engineer@example.com" />
          </div>
          <div>
            <label className="block text-xs font-medium mb-1.5" style={{ color: 'var(--text-secondary)' }}>Password</label>
            <div className="relative">
              <input type={showPw ? 'text' : 'password'} value={password} onChange={e => setPassword(e.target.value)} required
                className="input-metal w-full px-3 py-2.5 pr-10 rounded-lg text-sm" placeholder="8+ characters" />
              <button type="button" onClick={() => setShowPw(v => !v)} className="absolute right-3 top-1/2 -translate-y-1/2" style={{ color: 'var(--text-faint)' }}>
                {showPw ? <EyeOff size={14} /> : <Eye size={14} />}
              </button>
            </div>
          </div>
          <button type="submit" disabled={loading}
            className="btn-accent w-full py-2.5 rounded-lg text-sm font-medium flex items-center justify-center gap-2 mt-2">
            {loading ? <Loader2 size={14} className="animate-spin" /> : null}
            {loading ? 'Creating account…' : 'Create Account'}
          </button>
        </form>

        <p className="text-center text-xs mt-6" style={{ color: 'var(--text-faint)' }}>
          Already have an account?{' '}
          <Link href="/auth/login" style={{ color: 'var(--accent)' }} className="hover:underline">Sign in</Link>
        </p>
      </div>
    </div>
  )
}
