import type { Metadata, Viewport } from 'next';
import { Inter, JetBrains_Mono } from 'next/font/google';
import './globals.css';
import { PwaRegistrar } from '@/components/pwa/PwaRegistrar';

const inter = Inter({
  subsets: ['latin'],
  variable: '--font-inter',
  display: 'swap',
});

const jetbrains = JetBrains_Mono({
  subsets: ['latin'],
  variable: '--font-jetbrains',
  display: 'swap',
});

export const metadata: Metadata = {
  title: 'Speak or Suffer — Sinirli AI İngilizce Öğretmeni',
  description:
    'Gerçek zamanlı sesli konuşma üzerinden İngilizce öğreten, sinirli ve eğlenceli retro pixel-art robot yapay zekâ öğretmeni.',
  manifest: '/manifest.webmanifest',
  appleWebApp: {
    capable: true,
    statusBarStyle: 'black-translucent',
    title: 'Speak or Suffer',
  },
  icons: {
    icon: '/icons/icon-192.svg',
    apple: '/icons/icon-192.svg',
  },
};

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  maximumScale: 1,
  viewportFit: 'cover',
  themeColor: '#070709',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="tr" className={`${inter.variable} ${jetbrains.variable}`}>
      <body className="min-h-[100dvh] bg-void font-sans text-zinc-100 antialiased selection:bg-crimson selection:text-white">
        <PwaRegistrar />
        {children}
      </body>
    </html>
  );
}
