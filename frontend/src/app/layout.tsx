import './globals.css'
import { Inter } from 'next/font/google'
import { AppProvider } from '@/lib/contexts/AppContext'
import { ClientLayout } from '@/components/ClientLayout'

const inter = Inter({ subsets: ['latin'] })

export const metadata = {
  title: 'DSPy Agent Manager',
  description: 'Gestionnaire d\'agents DSPy avec interface moderne',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html suppressHydrationWarning>
      <body className={`${inter.className} antialiased`}>
        <AppProvider>
          <ClientLayout>
            {children}
          </ClientLayout>
        </AppProvider>
      </body>
    </html>
  )
}