export const SITE_NAME = 'Drupflare';
export const SITE_URL = 'https://drupflare.com';
export const SITE_DESCRIPTION =
	'You spend too much money on hosting. Run a website on Cloudflare with no server to pay for or patch.';
export const THEME_COLOR = '#0a0a0a';
export const SITE_TAGLINE = 'Hosting, Without the Server';

export const GITHUB_ORG = 'https://github.com/drupflare';
export const WORKER_REPO = 'https://github.com/drupflare/worker';
export const DOCS_URL = 'https://docs.drupflare.com';
export const DEMO_URL = 'https://demo.drupflare.com';
export const DEPLOY_URL =
	'https://deploy.workers.cloudflare.com/?url=https://github.com/drupflare/worker';

/** the managed-platform interest form, reached through the site's own redirect */
export const WAITLIST_URL = '/interest';

export interface LinkItem {
	name: string;
	url: string;
	icon?: string;
}

export const NAV_LINKS: LinkItem[] = [
	{ name: 'Why', url: '/why', icon: 'i-lucide-flame' },
	{ name: 'Security', url: '/security', icon: 'i-lucide-shield-check' },
	{ name: 'Migrate', url: '/migrate', icon: 'i-lucide-truck' },
	{ name: 'How-To', url: '/how-to', icon: 'i-lucide-book-open' },
	{ name: 'Tools', url: '/drangler', icon: 'i-lucide-terminal' },
	{ name: 'Compatibility', url: '/fixtures', icon: 'i-lucide-flask-conical' }
];

export const PERSON_NAME = 'Gregory R. Mitchell';
export const PERSON_URL = 'https://gmitch215.dev';
export const PERSON_EMAIL = 'me@gmitch215.xyz';
export const GRAVATAR_HASH = '0a21a5244a8953b2afe451dbf2978755b27aab8b84a80400e551775dd456327b';

export const gravatarUrl = (size = 200) =>
	`https://gravatar.com/avatar/${GRAVATAR_HASH}?s=${size}&d=identicon`;

export const PERSON_LINKS: LinkItem[] = [
	{ name: 'gmitch215.dev', url: PERSON_URL, icon: 'i-lucide-globe' },
	{ name: 'GitHub', url: 'https://github.com/gmitch215', icon: 'uil:github' },
	{ name: 'LinkedIn', url: 'https://www.linkedin.com/in/gmitch215', icon: 'uil:linkedin' },
	{ name: 'Blog', url: 'https://gmitch215.blog', icon: 'i-lucide-pen-line' }
];
