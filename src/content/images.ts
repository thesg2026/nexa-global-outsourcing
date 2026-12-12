// IMAGE SLOTS
//
// Every photo on the site is declared here. A slot set to `null` shows an illustration or icon instead, so the site is
// complete before any photography exists. To add a photo:
//   1. Put the file in `public/images/` (see public/images/README.md for names, sizes and licensing).
//   2. Replace `null` below with { src: '/images/<file>', alt: '<what the picture shows>', width, height }.
//   3. Commit and push. No other code changes are needed.
//
// Alt text must describe the picture for someone who cannot see it. Use real, licensed or NEXA-owned photographs only.
// Do not use photographs of identifiable people unless NEXA has their written permission.

export type Img = { src: string; alt: string; width: number; height: number } | null;

export const images: {
  hero: Img; about: Img; whiteLabel: Img; business: Img; careers: Img; og: Img;
  markets: { au: Img; uk: Img; us: Img };
  services: Record<string, Img>;
  industries: Record<string, Img>;
} = {
  hero: null,        // Home hero, right side. Suggested 1200x900, landscape. Replaces the animated illustration.
  about: null,       // About page header. Suggested 1600x900.
  whiteLabel: null,  // /who-we-help/accounting-firms. Suggested 1600x900.
  business: null,    // /who-we-help/businesses. Suggested 1600x900.
  careers: null,     // /careers header. Suggested 1600x900.
  og: null,          // Social sharing image. Exactly 1200x630. Used for link previews.
  markets: { au: null, uk: null, us: null }, // /markets/* headers. Suggested 1600x700.
  // Optional per-service and per-industry banners, keyed by slug. Leave empty to use icons.
  // Example: services: { 'monthly-bookkeeping': { src: '/images/services/monthly-bookkeeping.jpg', alt: '...', width: 1600, height: 700 } }
  services: {},
  industries: {},
};
