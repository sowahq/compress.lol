import { baseLocale, locales, localizeUrl, type Locale } from '$lib/paraglide/runtime.js';

export const SITE_URL = 'https://compress.lol';
export const SOURCE_URL = 'https://github.com/sowahq/compress.lol';

export const localizedPageUrl = (pathname: string, locale: Locale): string => {
	const url = localizeUrl(new URL(pathname, SITE_URL), { locale });
	if (url.pathname !== '/') url.pathname = url.pathname.replace(/\/+$/, '');
	return url.href;
};

export const localizedPagePath = (pathname: string, locale: Locale): string =>
	new URL(localizedPageUrl(pathname, locale)).pathname;

export const OG_IMAGE = {
	url: `${SITE_URL}/og.png`,
	type: 'image/png',
	width: 1200,
	height: 630,
	alt: 'compress.lol: shrink any video to fit Discord, WhatsApp or email, right in your browser.'
};

export const openGraphLocale = (locale: Locale): string => {
	const region = new Intl.Locale(locale).maximize().region;
	return region ? `${locale}_${region}` : locale;
};

interface PageAlternate {
	hreflang: string;
	href: string;
}

export const pageAlternates = (pathname: string): PageAlternate[] => [
	...locales.map((locale) => ({ hreflang: locale, href: localizedPageUrl(pathname, locale) })),
	{ hreflang: 'x-default', href: localizedPageUrl(pathname, baseLocale) }
];

const structuredData = {
	'@context': 'https://schema.org',
	'@graph': [
		{
			'@type': 'WebSite',
			'@id': `${SITE_URL}/#website`,
			url: `${SITE_URL}/`,
			name: 'compress.lol',
			inLanguage: [...locales],
			publisher: { '@id': `${SITE_URL}/#organization` }
		},
		{
			'@type': 'Organization',
			'@id': `${SITE_URL}/#organization`,
			name: 'sowa',
			url: 'https://github.com/sowahq',
			sameAs: ['https://github.com/sowahq']
		},
		{
			'@type': 'WebApplication',
			'@id': `${SITE_URL}/#app`,
			name: 'compress.lol',
			url: `${SITE_URL}/`,
			description:
				'Compress a video to an exact file size in your browser, for Discord, WhatsApp or email. The video is encoded on your device with WebCodecs or ffmpeg.wasm and is never uploaded.',
			applicationCategory: 'MultimediaApplication',
			applicationSubCategory: 'Video compressor',
			operatingSystem: 'Any',
			browserRequirements: 'Requires WebCodecs, or WebAssembly with SharedArrayBuffer',
			isAccessibleForFree: true,
			offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' },
			license: 'https://www.apache.org/licenses/LICENSE-2.0',
			image: OG_IMAGE.url,
			featureList: [
				'Compress a video to a target size in MB',
				'Presets for Discord (20 MB), WhatsApp (16 MB) and Gmail / Outlook (18 MB)',
				'Custom target from 1 to 2048 MB',
				'Videos up to 5 GB in MP4, MOV, MKV, WebM, AVI and more',
				'MP4 output with H.264 video and AAC audio',
				'Trim, mute, audio-only and original frame rate options',
				'Runs in the browser, no upload and no account'
			],
			isBasedOn: { '@id': `${SOURCE_URL}#source` },
			sameAs: [SOURCE_URL],
			publisher: { '@id': `${SITE_URL}/#organization` }
		},
		{
			'@type': 'SoftwareSourceCode',
			'@id': `${SOURCE_URL}#source`,
			name: 'compress.lol',
			codeRepository: SOURCE_URL,
			license: 'https://www.apache.org/licenses/LICENSE-2.0',
			programmingLanguage: ['TypeScript', 'Svelte']
		}
	]
};

export const structuredDataScript = `<script type="application/ld+json">${JSON.stringify(
	structuredData
).replace(/</g, '\\u003c')}</script>`;
