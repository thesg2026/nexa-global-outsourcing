# Where to put image files

Put image files in this folder (`public/images/`) in the GitHub repository, then tell the site about them in
`src/content/images.ts`. Until a slot is filled the site shows an illustration or icon, so nothing looks broken.

## Folder layout

```
public/images/
  hero.jpg                 Home page hero (right side)           1200 x 900
  about.jpg                About page header                     1600 x 900
  white-label.jpg          /who-we-help/accounting-firms         1600 x 900
  business.jpg             /who-we-help/businesses               1600 x 900
  careers.jpg              /careers header                       1600 x 900
  og-default.jpg           Link-preview image (exact size)       1200 x 630
  markets/
    au.jpg  uk.jpg  us.jpg Market page headers                   1600 x 700
  services/
    <service-slug>.jpg     Optional banner per service           1600 x 700
  industries/
    <industry-slug>.jpg    Optional banner per industry          1600 x 700
  team/
    <name>.jpg             Approved team portraits               800 x 800
```

Slugs are the URL names, e.g. `monthly-bookkeeping` or `accounting-advisory-firms`.

## Add an image on GitHub (no coding tools needed)

1. In the repository on GitHub open `public/images/` (or a subfolder).
2. Choose **Add file, Upload files**, drop the image in, and commit.
3. Open `src/content/images.ts`, click the pencil (Edit), and replace `null` for that slot, for example:
   `hero: { src: '/images/hero.jpg', alt: 'Two colleagues reviewing a monthly report', width: 1200, height: 900 },`
4. Commit. The next build shows the photo.

## Rules

- Use only photographs NEXA owns or has licensed. Keep the licence receipt (provider, licence ID) with NEXA's records and
  note the source in the media library in the admin.
- Do not use identifiable people without written permission. Do not use client logos or testimonials images unless permission is confirmed.
- No images with text baked in (it will not be read by screen readers or translate). Write alt text that describes what is shown.
- Format: JPG or WebP for photos, PNG or SVG for graphics. Keep each file under 500 KB; Next.js resizes and converts automatically.
- Images edited in the admin **Media** library are stored in Supabase Storage instead; those are used inside pages and articles. Photos for the slots above live here in the repository.
