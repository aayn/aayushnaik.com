// src/lib/remark-drop-cap.ts
// Remark plugin: wraps the first letter of the first top-level paragraph in
// <span class="drop-cap">. EssayLayout styles that span as the drop cap.
//
// Why not CSS ::first-letter? The spec makes it include punctuation adjacent
// to the letter, so "I’ve" renders a giant "I’". Here only the letter (plus
// any *leading* opening punctuation, e.g. “) is wrapped; "’ve" stays body text.
//
// Uses paired html nodes like remark-sentence-spans, and runs before it.

import type { Root, Paragraph, PhrasingContent, Parent } from 'mdast';

const OPEN = '<span class="drop-cap">';
const CLOSE = '</span>';
// Optional leading opening punctuation, then one letter or digit.
const LEADING = /^([\p{Ps}\p{Pi}"']*)([\p{L}\p{N}])/u;
// Inline containers we look inside for the paragraph's first text.
const DESCEND = new Set(['emphasis', 'strong', 'link', 'delete']);

export function remarkDropCap() {
  return (tree: Root) => {
    const para = tree.children.find((n): n is Paragraph => n.type === 'paragraph');
    if (!para) return;
    if (para.children.some((c) => c.type === 'html' && c.value === OPEN)) return;

    // Follow first children down through inline containers to a leading text node.
    let parent: Parent = para;
    for (;;) {
      const first = parent.children[0] as PhrasingContent | undefined;
      if (!first) return;
      if (first.type === 'text') break;
      if (DESCEND.has(first.type) && 'children' in first) {
        parent = first;
        continue;
      }
      return; // inline code, JSX, images, etc.: no drop cap
    }

    const text = parent.children[0] as { type: 'text'; value: string };
    const m = text.value.match(LEADING);
    if (!m) return;
    const cap = m[0];
    const rest = text.value.slice(cap.length);
    const replacement: PhrasingContent[] = [
      { type: 'html', value: OPEN },
      { type: 'text', value: cap },
      { type: 'html', value: CLOSE },
    ];
    if (rest) replacement.push({ type: 'text', value: rest });
    parent.children.splice(0, 1, ...(replacement as typeof parent.children));
  };
}
