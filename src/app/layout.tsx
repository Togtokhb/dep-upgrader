import type { Metadata } from 'next';
import { Nunito } from 'next/font/google';
import { ThemeProvider } from '@/components/theme-provider';
import { Toaster } from '@/components/ui/sonner';
import './globals.css';

const nunito = Nunito({
  subsets: ['latin'],
  display: 'swap'
});

export const metadata: Metadata = {
  title: process.env.NEXT_PUBLIC_APP_NAME || 'Dependency Upgrader',
  description: 'A tool to help you upgrade your dependencies easily.',
  icons: {
    icon: '/favicon.ico'
  }
};

export default function RootLayout({
  children
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className={nunito.className}>
        <ThemeProvider>{children}</ThemeProvider>
        <Toaster richColors={true} />
      </body>
    </html>
  );
}
