import type { Metadata } from 'next';
import { faqSchema, JsonLd } from '../../components/json-ld';
import { SiteFooter, SiteHeader } from '../../components/site-chrome';
import { ALLOW_INDEXING } from '../../lib/site-config';

export const metadata: Metadata = {
  title: 'FAQ — How VIDLOAD Works & Supported Media',
  description: 'Direct answers to common questions about VIDLOAD permissions, previews, formats, privacy, and YouTube exports.',
  alternates: { canonical: '/faq/' },
  robots: { index: ALLOW_INDEXING, follow: ALLOW_INDEXING },
};

const FAQ_ITEMS = [
  {
    q: 'How can I download my own Instagram Reel?',
    a: 'Copy your Reel link from Instagram, paste it into VIDLOAD’s Instagram Reels Downloader, confirm permission, preview the resolved video, and save the available MP4 format.',
  },
  {
    q: 'Does VIDLOAD require login or my social password?',
    a: 'No. VIDLOAD never asks for your Instagram, Facebook, Snapchat, or Google password and does not bypass private-account restrictions.',
  },
  {
    q: 'Does VIDLOAD support mobile devices?',
    a: 'Yes. The interface is mobile-first with touch-friendly paste, preview, and download controls tested on Pixel 7 Chromium.',
  },
  {
    q: 'Why is a video unavailable or rejected?',
    a: 'Private posts, expired stories, region locks, licensed audio restrictions, or upstream anti-bot limits can legitimately block resolution.',
  },
  {
    q: 'What video formats are supported?',
    a: 'VIDLOAD exposes only genuinely available original formats returned by the engine (such as MP4 video or JPEG/PNG images) without inventing fake 4K options.',
  },
  {
    q: 'Are downloaded files stored permanently by VIDLOAD?',
    a: 'No. Download grants expire after 90 seconds (60 seconds for the local sample) and streams are not archived.',
  },
  {
    q: 'How do I download my own YouTube videos?',
    a: 'Use YouTube Studio (studio.youtube.com) for single videos or Google Takeout (takeout.google.com) for bulk exports.',
  },
];

export default function FaqPage() {
  return (
    <>
      <JsonLd data={faqSchema(FAQ_ITEMS)} />
      <SiteHeader />
      <main id="main" className="wrap doc-page">
        <p className="eyebrow">FREQUENTLY ASKED QUESTIONS</p>
        <h1>Direct answers about VIDLOAD.</h1>
        <div className="faq-list">
          {FAQ_ITEMS.map(item => (
            <details key={item.q} open>
              <summary>{item.q}</summary>
              <p>{item.a}</p>
            </details>
          ))}
        </div>
      </main>
      <SiteFooter />
    </>
  );
}
