import type { Metadata } from 'next';
import '@/index.css';
import { CrmProvider } from '@/context/CrmContext';

export const metadata: Metadata = {
  title: 'SMARTINDIA — All-in-One Enterprise CRM',
  description: 'Enterprise CRM connecting Marketing, Sales, Operations, HR & Finance on a unified kernel.',
  icons: {
    icon: 'data:image/svg+xml,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="%231e293b"><polygon points="12 2 2 7 12 12 22 7 12 2"/><polyline points="2 17 12 22 22 17"/><polyline points="2 12 12 17 22 12"/></svg>',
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
          href="https://fonts.googleapis.com/css2?family=Geist:wght@300;400;500;600;700;800;900&family=Geist+Mono:wght@400;500;600&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="bg-[#f4f4f5] text-zinc-950 antialiased selection:bg-zinc-200 selection:text-zinc-950 min-h-screen overflow-x-hidden">
        <CrmProvider>{children}</CrmProvider>
      </body>
    </html>
  );
}
