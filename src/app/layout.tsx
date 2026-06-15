import type { Metadata } from 'next'
import './globals.css'
import Header from '@/components/Header'

export const metadata: Metadata = {
  title: '고구마마켓 🍠',
  description: '여름 고구마 농장에서 온 따뜻한 중고거래 마켓',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="ko" className="h-full">
      <body className="min-h-full flex flex-col">
        <Header />
        <main className="flex-1">{children}</main>
        <footer className="text-center py-6 text-orange-400 text-sm">
          🍠 고구마마켓 · 따뜻한 거래 문화를 만들어요
        </footer>
      </body>
    </html>
  )
}
