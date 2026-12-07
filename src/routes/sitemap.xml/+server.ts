import type { RequestHandler } from './$types';
import { pageAlternates } from '$lib/seo';
import { PLATFORM_SLUGS, platformPath } from '$lib/platform-pages';

const INDEXED_PATHS = ['/', ...PLATFORM_SLUGS.map(platformPath)];

const urlEntry = (pathname: string): string => {
	const alternates = pageAlternates(pathname);
	const links = alternates
		.map(
			({ hreflang, href }) => `<xhtml:link rel="alternate" hreflang="${hreflang}" href="${href}"/>`
		)
		.join('');

	return alternates
		.filter(({ hreflang }) => hreflang !== 'x-default')
		.map(({ href }) => `<url><loc>${href}</loc>${links}</url>`)
		.join('');
};

export const GET: RequestHandler = () =>
	new Response(
		`<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">${INDEXED_PATHS.map(urlEntry).join('')}</urlset>`,
		{
			headers: {
				'Content-Type': 'application/xml',
				'Cache-Control': 'public, max-age=3600'
			}
		}
	);
