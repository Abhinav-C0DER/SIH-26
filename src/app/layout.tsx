import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'RAIL-AI CO-PILOT (KAVACH-AI) | Indian Railways Traffic Control',
  description:
    'AI-powered safety-first decision support system for train traffic control and section throughput optimization (PS 25022).',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className="dark">
      <body className="bg-slate-950 text-slate-100 antialiased selection:bg-cyan-500 selection:text-slate-950">
        {children}
      </body>
    </html>
  );
}
