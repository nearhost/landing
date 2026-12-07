import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';
import { docsLoader } from '@astrojs/starlight/loaders';
import { docsSchema } from '@astrojs/starlight/schema';

export const collections = {
  docs: defineCollection({ loader: docsLoader(), schema: docsSchema() }),
  // One file per Nearhost release, named by its version, with the notes the changelog shows.
  changelog: defineCollection({
    // The id is the file name as written: the default slug would turn "0.17.0" into "0170".
    loader: glob({
      pattern: '*.md',
      base: './src/content/changelog',
      generateId: ({ entry }) => entry.replace(/\.md$/, ''),
    }),
    schema: z.object({
      version: z.string().regex(/^\d+\.\d+\.\d+$/),
      date: z.coerce.date(),
    }),
  }),
};
