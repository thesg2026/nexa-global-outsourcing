import fs from 'node:fs';
import path from 'node:path';

/** Returns the public path of an official logo dropped into public/images/social, or null so callers fall back to an icon. */
export function socialAsset(name: 'whatsapp' | 'linkedin' | 'facebook' | 'instagram' | 'x' | 'youtube'): string | null {
  for (const ext of ['svg', 'png', 'webp']) {
    if (fs.existsSync(path.join(process.cwd(), 'public', 'images', 'social', `${name}.${ext}`))) return `/images/social/${name}.${ext}`;
  }
  return null;
}
