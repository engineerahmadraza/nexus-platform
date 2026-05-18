import type { Metadata } from 'next'
import '../styles/globals.css'
import { ThemeProvider } from '@/components/ui/ThemeProvider'
import { Toaster } from 'react-hot-toast'

export const metadata: Metadata = {
  title: 'NEXUS — AI Freelance Automation Platform',
  description: 'AI-powered multi-platform content automation for professional freelancers',
  keywords: ['freelance', 'automation', 'AI', 'LinkedIn', 'Upwork', 'content'],
  icons: { icon: '/favicon.ico' },
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=DM+Sans:ital,opsz,wght@0,9..40,300;0,9..40,400;0,9..40,500;0,9..40,600;1,9..40,300&family=JetBrains+Mono:wght@300;400;500&display=swap"
          rel="stylesheet"
        />
      </head>
      <body>
        <ThemeProvider>
          {children}
          <Toaster
            position="bottom-right"
            toastOptions={{
              style: {
                background: 'var(--bg-card)',
                color: 'var(--text-primary)',
                border: '1px solid var(--border)',
                backdropFilter: 'blur(20px)',
                fontSize: '13px',
                fontFamily: 'var(--font-sf)',
              },
            }}
          />
        </ThemeProvider>
      </body>
    </html>
  )
}
