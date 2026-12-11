import { z } from 'zod';

// Structured, style-locked content blocks. Copy is plain text only (no HTML), so editors cannot break the design or inject markup.
const href = z.string().max(300).refine((h) => h.startsWith('/') || h.startsWith('https://') || h.startsWith('mailto:'), 'Link must start with /, https:// or mailto:');

export const blockSchema = z.discriminatedUnion('type', [
  z.object({ type: z.literal('heading'), text: z.string().min(1).max(200), level: z.union([z.literal(2), z.literal(3)]) }),
  z.object({ type: z.literal('paragraph'), text: z.string().min(1).max(4000) }),
  z.object({ type: z.literal('list'), items: z.array(z.string().min(1).max(500)).min(1).max(40) }),
  z.object({ type: z.literal('note'), text: z.string().min(1).max(1000) }),
  z.object({ type: z.literal('cta'), label: z.string().min(1).max(80), href }),
]);
export type Block = z.infer<typeof blockSchema>;
export const blocksSchema = z.array(blockSchema).max(200);

/**
 * Editor-friendly text format:
 *   ## Heading        ### Sub-heading
 *   - list item       > note
 *   [Button label](/link)
 *   plain lines become paragraphs; blank lines separate blocks.
 */
export function parseBlocks(src: string): { blocks: Block[]; error?: string } {
  const blocks: Block[] = [];
  let list: string[] | null = null;
  const flush = () => { if (list) { blocks.push({ type: 'list', items: list }); list = null; } };
  for (const raw of src.replace(/\r/g, '').split('\n')) {
    const line = raw.trim();
    if (!line) { flush(); continue; }
    if (line.startsWith('### ')) { flush(); blocks.push({ type: 'heading', level: 3, text: line.slice(4) }); }
    else if (line.startsWith('## ')) { flush(); blocks.push({ type: 'heading', level: 2, text: line.slice(3) }); }
    else if (line.startsWith('- ')) { (list ??= []).push(line.slice(2)); }
    else if (line.startsWith('> ')) { flush(); blocks.push({ type: 'note', text: line.slice(2) }); }
    else {
      const m = line.match(/^\[(.+)\]\((.+)\)$/);
      flush();
      blocks.push(m ? { type: 'cta', label: m[1], href: m[2] } : { type: 'paragraph', text: line });
    }
  }
  flush();
  const r = blocksSchema.safeParse(blocks);
  return r.success ? { blocks: r.data } : { blocks: [], error: r.error.issues[0].message + (r.error.issues[0].path.length ? ` (block ${Number(r.error.issues[0].path[0]) + 1})` : '') };
}

export function serializeBlocks(blocks: Block[]): string {
  return blocks.map((b) => {
    switch (b.type) {
      case 'heading': return `${b.level === 2 ? '##' : '###'} ${b.text}`;
      case 'paragraph': return b.text;
      case 'list': return b.items.map((i) => `- ${i}`).join('\n');
      case 'note': return `> ${b.text}`;
      case 'cta': return `[${b.label}](${b.href})`;
    }
  }).join('\n\n');
}
