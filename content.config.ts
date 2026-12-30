import { defineCollection, defineContentConfig, z } from '@nuxt/content';

const card = z.object({
	name: z.string(),
	blurb: z.string(),
	url: z.string(),
	status: z.string().optional(),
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
				mission: z.string().optional(),
				stats: z
					.array(
						z.object({
							value: z.string(),
							label: z.string(),
							kicker: z.string().optional()
						})
					)
					.default([]),
				supported: z.array(card).default([])
			})
		})
	}
});
