import type { Metadata } from 'next';
import './globals.css';
import Sidebar from '@/components/Sidebar';

export const metadata: Metadata = {
  title: 'EcoTrack — Carbon Footprint Tracker',
  description:
    'Track, understand, and reduce your personal carbon footprint with AI-powered insights tailored for India.',
  keywords: 'carbon footprint, climate change, sustainability, CO2 tracker, India, green living',
  authors: [{ name: 'EcoTrack' }],
  openGraph: {
    title: 'EcoTrack — Carbon Footprint Tracker',
    description: 'Track and reduce your carbon footprint with personalized AI insights',
    type: 'website',
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700;800&family=Space+Grotesk:wght@400;500;600;700&display=swap"
          rel="stylesheet"
        />
      </head>
      <body>
        <div className="app-shell">
          <Sidebar />
          <main className="main-content">
            {children}
          </main>
        </div>
      </body>
    </html>
  );
}
