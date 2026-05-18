'use client'
import { useEffect, useState } from 'react'
import { useRouter, usePathname } from 'next/navigation'
import Link from 'next/link'
import { supabase } from '@/lib/supabase'
import { useTheme } from '@/components/ui/ThemeProvider'
import {
  Zap, LayoutDashboard, Upload, BarChart2, Settings, LogOut,
  Sun, Moon, Menu, X, Shield
} from 'lucide-react'
import toast from 'react-hot-toast'

const NAV = [
  { href: '/dashboard',           icon: LayoutDashboard, label: 'Overview'     },
  { href: '/dashboard/generate',  icon: Upload,           label: 'Generate'     },
  { href: '/dashboard/analytics', icon: BarChart2,        label: 'Analytics'    },
  { href: '/dashboard/settings',  icon: Settings,         label: 'Settings'     },
]

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  const router   = useRouter()
  const pathname = usePathname()
  const { theme, toggle } = useTheme()
  const [user, setUser]       = useState<{ email?: string; name?: string } | null>(null)
  const [sidebarOpen, setSidebarOpen] = useState(false)

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      if (!session) { router.push('/auth/login'); return }
      setUser({ email: session.user.email, name: session.user.user_metadata?.full_name })
    })
  }, [router])

  const handleLogout = async () => {
    await supabase.auth.signOut()
    toast.success('Signed out')
    router.push('/')
  }

  const Sidebar = ({ mobile = false }) => (
    <aside className={`flex flex-col h-full ${mobile ? 'p-4' : 'p-5'}`}
      style={{ borderRight: '1px solid var(--border)', background: 'var(--bg-card)', backdropFilter: 'blur(20px)' }}>
      {/* Logo */}
      <div className="flex items-center gap-3 mb-8">
        <div className="w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0"
          style={{ background: 'var(--accent)' }}>
          <Zap size={15} style={{ color: 'var(--bg-primary)' }} />
        </div>
        <span className="font-semibold text-sm" style={{ color: 'var(--text-primary)' }}>NEXUS</span>
      </div>

      {/* Nav */}
      <nav className="flex-1 space-y-1">
        {NAV.map(({ href, icon: Icon, label }) => {
          const active = pathname === href || (href !== '/dashboard' && pathname.startsWith(href))
          return (
            <Link key={href} href={href}
              onClick={() => setSidebarOpen(false)}
              className="flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm transition-all"
              style={{
                background: active ? 'var(--accent-subtle)' : 'transparent',
                color: active ? 'var(--text-primary)' : 'var(--text-muted)',
                border: active ? '1px solid var(--border)' : '1px solid transparent',
                fontWeight: active ? 500 : 400,
              }}>
              <Icon size={15} />
              {label}
            </Link>
          )
        })}
      </nav>

      {/* Security badge */}
      <div className="mb-4 px-3 py-2.5 rounded-xl flex items-center gap-2"
        style={{ background: 'var(--accent-subtle)', border: '1px solid var(--border)' }}>
        <Shield size={13} style={{ color: 'var(--accent)' }} />
        <span className="text-xs" style={{ color: 'var(--text-faint)' }}>AES-256 Encrypted</span>
      </div>

      {/* User */}
      {user && (
        <div className="flex items-center gap-3 pt-4" style={{ borderTop: '1px solid var(--border)' }}>
          <div className="w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 text-xs font-semibold"
            style={{ background: 'var(--accent)', color: 'var(--bg-primary)' }}>
            {(user.name ?? user.email ?? 'U')[0].toUpperCase()}
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-xs font-medium truncate" style={{ color: 'var(--text-primary)' }}>{user.name ?? 'User'}</p>
            <p className="text-xs truncate" style={{ color: 'var(--text-faint)' }}>{user.email}</p>
          </div>
          <button onClick={handleLogout} className="flex-shrink-0 tooltip" data-tip="Sign out"
            style={{ color: 'var(--text-faint)' }}>
            <LogOut size={14} />
          </button>
        </div>
      )}
    </aside>
  )

  return (
    <div className="flex h-screen overflow-hidden" style={{ background: 'var(--bg-primary)' }}>
      {/* Desktop sidebar */}
      <div className="hidden md:flex flex-col w-56 flex-shrink-0">
        <Sidebar />
      </div>

      {/* Mobile sidebar overlay */}
      {sidebarOpen && (
        <div className="md:hidden fixed inset-0 z-50 flex">
          <div className="w-56 flex flex-col">
            <Sidebar mobile />
          </div>
          <div className="flex-1" onClick={() => setSidebarOpen(false)}
            style={{ background: 'rgba(0,0,0,0.5)', backdropFilter: 'blur(4px)' }} />
        </div>
      )}

      {/* Main */}
      <div className="flex-1 flex flex-col overflow-hidden">
        {/* Top bar */}
        <header className="flex items-center justify-between px-5 py-4 flex-shrink-0"
          style={{ borderBottom: '1px solid var(--border)', background: 'var(--bg-card)', backdropFilter: 'blur(20px)' }}>
          <button className="md:hidden btn-metal w-8 h-8 rounded-lg flex items-center justify-center"
            onClick={() => setSidebarOpen(v => !v)}>
            {sidebarOpen ? <X size={15} /> : <Menu size={15} />}
          </button>
          <div className="hidden md:block" />
          <div className="flex items-center gap-2">
            <button onClick={toggle} className="btn-metal w-8 h-8 rounded-lg flex items-center justify-center">
              {theme === 'dark'
                ? <Sun size={14} style={{ color: 'var(--text-secondary)' }} />
                : <Moon size={14} style={{ color: 'var(--text-secondary)' }} />}
            </button>
          </div>
        </header>

        {/* Page content */}
        <main className="flex-1 overflow-auto">
          {children}
        </main>
      </div>
    </div>
  )
}
