import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'Redis Queue Monitor',
  description: 'Real-time monitoring dashboard for NestJS Redis Queue Engine',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className="min-h-screen bg-slate-900 text-slate-100 antialiased">
        {children}
      </body>
    </html>
  );
}
