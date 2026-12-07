// src/config/images.ts — every photo used on the redesigned pages, in one place.
//
// Files live in /public/images/photos (served from /images/photos). Use 1920×1080 (16:9) WebP (JPG is converted; keep each file ≤ 200 KB),
// ≤ 400 KB for full-bleed backgrounds, sRGB. See public/images/photos/README.md for the shot list.
// A missing file never breaks the layout: <BackgroundPhoto/> falls back to a brand gradient, and the
// dark overlay keeps the text legible either way.
const base = "/images/photos";

export const PHOTOS = {
  hero:        `${base}/hero-team.webp`,        // full-width hero: global workforce & staffing (1920×1080)
  whoWeAre:    `${base}/who-we-are.webp`,       // recruiters meeting candidates / employers (1200×900)
  ctaBanner:   `${base}/cta-banner.webp`,       // closing CTA: handshake / team on site (1920×800)
  testimonial: `${base}/testimonials.webp`,     // optional backdrop for the client-story block (1920×1080)
  nurses:      `${base}/nurses.webp`,
  drivers:     `${base}/drivers.webp`,
  hospitality: `${base}/hospitality.webp`,
  engineers:   `${base}/engineers.webp`,
  artisans:    `${base}/artisans.webp`,
  students:    `${base}/students.webp`,         // student recruitment pages (1600×1200)
  interns:     `${base}/interns.webp`,          // internship recruitment pages (1600×1200)
} as const;
