import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'PlayPro POS',
  description: 'Retail point of sale for PlayPro stores',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
