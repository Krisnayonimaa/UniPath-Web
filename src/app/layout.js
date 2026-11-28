import { Fredoka, Inter } from 'next/font/google';
import './globals.css';

const inter = Inter({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-inter',
});

const fredoka = Fredoka({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-fredoka',
});

export const metadata = {
  title: 'Unipath',
  description: 'Mulai Perjalananmu Menuju PTN impian',
};

export default function RootLayout({ children }) {
  return (
    <html lang="id" className={`${inter.variable} ${fredoka.variable}`}>
      <body className="font-[family-name:var(--font-inter)] antialiased">
        {children}
      </body>
    </html>
  );
}