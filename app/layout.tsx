import type { Metadata } from 'next'
import './globals.css'

export const metadata: Metadata = {
  title: 'Industrial Machine Vibration & Environment Logger',
  description: 'Real-time monitoring and logging system for industrial machines',
  icons: {
    icon: '/icon.svg',
    shortcut: '/icon.svg',
    apple: '/icon.svg',
  },
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  )
}




