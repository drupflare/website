import { defineCollection, defineContentConfig, z } from '@nuxt/content';

const item = z.object({
	emoji: z.string(),
	name: z.string(),
	blurb: z.string(),
	url: z.string().optional(),
	when: z.string().optional(),
	group: z.string().optional(),
	license: z.string().optional()
});

const card = z.object({
	name: z.string(),
	blurb: z.string(),
	url: z.string(),
	status: z.string(),
	from: z.string(),
	to: z.string()
});

export default defineContentConfig({
	collections: {
		content: defineCollection({
			type: 'page',
			source: {
				include: '**/*.md',
				cwd: './src/content'
			},
			schema: z.object({
				title: z.string().optional(),
				description: z.string().optional(),
				headline: z.string().optional(),
				accent: z.string().optional(),
				intro: z.string().optional(),
				stats: z
					.array(z.object({ emoji: z.string(), value: z.string(), label: z.string() }))
					.default([]),
				cms: z.array(z.object({ name: z.string(), status: z.string() })).default([]),
				repos: z.array(item).default([]),
				supported: z.array(card).default([])
			})
		})
	}
});
