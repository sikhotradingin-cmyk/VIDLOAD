import type { MetadataRoute } from 'next';
// No public indexable routes exist in Part 1. Readiness is an explicit publication gate.
export default function sitemap(): MetadataRoute.Sitemap { return []; }
