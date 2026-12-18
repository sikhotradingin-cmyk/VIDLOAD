import type { Metadata } from 'next';
import './globals.css';
export const metadata: Metadata = {
  metadataBase: new URL('https://vidload.in'),
  title: 'VIDLOAD — Authorized media utilities | Local feasibility build',
  description: 'Explore VIDLOAD’s local proof of concept with original sample media. Social integrations require verified permissions and are not enabled.',
  alternates: { canonical: '/' }, robots: { index: false, follow: false },
  openGraph: { title: 'VIDLOAD — Your media, made simple', description: 'Authorized media utilities. Local Part 1 feasibility build.', url: 'https://vidload.in', siteName: 'VIDLOAD', type: 'website', locale: 'en_US' }
};
export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en"><body>{children}</body></html>;
}
