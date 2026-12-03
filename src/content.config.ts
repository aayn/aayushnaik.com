// src/content.config.ts
import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

// Publish date lives in frontmatter (`date: 2026-10-13`). Git history can't be trusted
// for it: the host builds from a shallow clone, where every file looks just-committed.
const publishDate = z.coerce.date({
  error: 'Add a publish date to the frontmatter, e.g. `date: 2026-10-13`',
});

const essaySchema = z.object({
  title: z.string(),
  subtitle: z.string().optional(),
  date: publishDate,
  importance: z.number().int().min(0).max(10),
  confidence: z.enum([
    'certain',
    'highly likely',
    'likely',
    'possible',
    'unlikely',
    'highly unlikely',
    'remote',
    'impossible',
    'log',
    'emotional',
  ]),
  status: z.enum(['notes', 'draft', 'in progress', 'finished']),
  stance: z.enum([
    'mostly agree',
    'partly agree',
    'withholding',
    'partly disagree',
    'mostly disagree',
  ]).optional(),
});

const essays = defineCollection({
  loader: glob({ base: './src/content/essays', pattern: '**/*.{md,mdx}' }),
  schema: essaySchema,
});

const thoughts = defineCollection({
  loader: glob({ base: './src/content/thoughts', pattern: '**/*.{md,mdx}' }),
  // Thoughts are short and informal: no epistemic metadata.
  schema: z.object({
    title: z.string(),
    subtitle: z.string().optional(),
    date: publishDate,
  }),
});

export const collections = { essays, thoughts };
