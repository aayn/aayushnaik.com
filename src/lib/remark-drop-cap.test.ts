// src/lib/remark-drop-cap.test.ts
import { describe, it, expect } from 'vitest';
import { unified } from 'unified';
import remarkParse from 'remark-parse';
import remarkStringify from 'remark-stringify';
import { remarkDropCap } from './remark-drop-cap';
import { remarkSentenceSpans } from './remark-sentence-spans';

async function transform(md: string, withSentences = false): Promise<string> {
  const p = unified().use(remarkParse).use(remarkDropCap);
  if (withSentences) p.use(remarkSentenceSpans);
  return String(await p.use(remarkStringify).process(md));
}

const CAP = (s: string) => `<span class="drop-cap">${s}</span>`;

describe('remark-drop-cap', () => {
  it('wraps the first letter of the first paragraph', async () => {
    const out = await transform('Yes, it is.\n\nSecond paragraph.');
    expect(out).toContain(`${CAP('Y')}es, it is.`);
    expect(out).not.toContain(CAP('S'));
  });

  it('leaves an apostrophe after the first letter outside the cap', async () => {
    const out = await transform('I’ve been using it.');
    expect(out).toContain(`${CAP('I')}’ve been using it.`);
  });

  it('keeps leading opening punctuation with the letter', async () => {
    const out = await transform('“Hello,” she said.');
    expect(out).toContain(`${CAP('“H')}ello,” she said.`);
  });

  it('skips headings and finds the first paragraph', async () => {
    const out = await transform('# Title\n\nBody text.');
    expect(out).toContain(`${CAP('B')}ody text.`);
  });

  it('descends into a leading link or emphasis', async () => {
    const out = await transform('*Popper* says so.');
    expect(out).toContain(`*${CAP('P')}opper* says so.`);
  });

  it('does nothing when the paragraph starts with inline code', async () => {
    const out = await transform('`code` first.');
    expect(out).not.toContain('drop-cap');
  });

  it('is idempotent', async () => {
    const once = await transform('Yes.');
    const twice = await transform(once);
    expect(twice.match(/drop-cap/g)).toHaveLength(1);
  });

  it('composes with sentence spans', async () => {
    const out = await transform('I’ve been here. Then left.', true);
    expect(out).toContain('drop-cap');
    expect(out).toContain('’ve been here.');
    expect(out).toContain('<span data-sentence>Then left.</span>');
  });
});
