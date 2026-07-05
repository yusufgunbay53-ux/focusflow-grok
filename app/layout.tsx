import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'FocusFlow - AI Odak Asistanı',
  description: 'Görev yönetimi ve Pomodoro ile verimliliğinizi artırın',
  icons: {
    icon: '/favicon.ico',
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="tr" className="dark">
      <body className="min-h-screen bg-[#0b111e] text-slate-200">{children}</body>
    </html>
  );
}
