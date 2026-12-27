import { NextResponse } from 'next/server';
import { SITE_URL } from '../lib/site-config';

export const dynamic = 'force-static';

export function GET() {
  const body = `# VIDLOAD.IN (Experimental llms.txt)
> Note: llms.txt is an experimental discovery convention and does not guarantee AI search inclusion or ranking.

VIDLOAD (${SITE_URL}/) is an original online media utility built with Next.js, Fastify, and a self-hosted, unmodified imputnet/cobalt container (AGPL-3.0).

## Key pages
- Home: ${SITE_URL}/
- Instagram Reels Downloader: ${SITE_URL}/instagram-reels-downloader/
- Instagram Video & Photo Downloader: ${SITE_URL}/instagram-video-downloader/
- Facebook Video & Reels Downloader: ${SITE_URL}/facebook-video-downloader/
- Snapchat Spotlight Downloader: ${SITE_URL}/snapchat-video-downloader/
- Official YouTube Creator Download Guide: ${SITE_URL}/youtube-creator-download-guide/
- FAQ: ${SITE_URL}/faq/
- About: ${SITE_URL}/about/
- Privacy Policy: ${SITE_URL}/privacy-policy/
- Terms & AGPL-3.0 License Notice: ${SITE_URL}/terms-of-service/

## Truthful boundaries
- VIDLOAD never asks for social media passwords.
- VIDLOAD does not bypass private accounts, login walls, DRM, or disabled downloads.
- Arbitrary YouTube downloading is unsupported; creators should use YouTube Studio or Google Takeout.
- Live social platform availability is marked temporarily unavailable until authorized end-to-end tests are completed.
`;
  return new NextResponse(body, {
    headers: { 'Content-Type': 'text/plain; charset=utf-8' },
  });
}
