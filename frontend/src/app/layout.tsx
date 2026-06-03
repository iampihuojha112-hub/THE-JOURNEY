import type { Metadata } from 'next';
import { Toaster } from 'react-hot-toast';
import '../styles/globals.css';
import { Providers } from '@/components/layout/Providers';

export const metadata: Metadata = {
  title: 'THE JOURNEY — Next-Gen Intelligence Tourism Platform',
  description: 'The world\'s most advanced AI-powered travel ecosystem. Discover, plan, and experience destinations like never before with THE JOURNEY.',
  keywords: ['travel', 'AI', 'tourism', 'itinerary', 'smart travel', 'THE JOURNEY'],
  openGraph: {
    title: 'THE JOURNEY — Next-Gen Tourism Platform',
    description: 'AI-powered travel ecosystem with immersive 3D experiences',
    type: 'website',
  },
  icons: {
    icon: '/favicon.ico',
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
      </head>
      <body className="overflow-x-hidden" style={{ background: 'var(--page-bg)', color: 'var(--page-text)' }}>
        <Providers>
          {children}
          <Toaster
            position="top-right"
            toastOptions={{
              style: {
                background: 'var(--toast-bg)',
                color: 'var(--page-text)',
                border: '1px solid var(--toast-border)',
                backdropFilter: 'blur(20px)',
                fontFamily: 'Rajdhani, sans-serif',
                fontSize: '15px',
              },
            }}
          />
        </Providers>
      </body>
    </html>
  );
}
