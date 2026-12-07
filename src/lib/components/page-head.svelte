<script lang="ts">
	import * as m from '$lib/paraglide/messages.js';
	import { getLocale, locales } from '$lib/paraglide/runtime.js';
	import {
		OG_IMAGE,
		localizedPageUrl,
		openGraphLocale,
		pageAlternates,
		structuredDataScript
	} from '$lib/seo';

	interface Props {
		pathname: string;
		title: string;
		description: string;
	}

	let { pathname, title, description }: Props = $props();

	const canonicalUrl = $derived(localizedPageUrl(pathname, getLocale()));
</script>

<svelte:head>
	<title>{title}</title>
	<meta name="description" content={description} />
	<meta name="theme-color" content="#e50019" />
	<link rel="canonical" href={canonicalUrl} />
	{#each pageAlternates(pathname) as alternate (alternate.hreflang)}
		<link rel="alternate" hreflang={alternate.hreflang} href={alternate.href} />
	{/each}

	<!-- Open Graph / Facebook -->
	<meta property="og:type" content="website" />
	<meta property="og:site_name" content={m.app_title()} />
	<meta property="og:locale" content={openGraphLocale(getLocale())} />
	{#each locales.filter((locale) => locale !== getLocale()) as locale (locale)}
		<meta property="og:locale:alternate" content={openGraphLocale(locale)} />
	{/each}
	<meta property="og:title" content={title} />
	<meta property="og:description" content={description} />
	<meta property="og:url" content={canonicalUrl} />
	<meta property="og:image" content={OG_IMAGE.url} />
	<meta property="og:image:type" content={OG_IMAGE.type} />
	<meta property="og:image:width" content={String(OG_IMAGE.width)} />
	<meta property="og:image:height" content={String(OG_IMAGE.height)} />
	<meta property="og:image:alt" content={OG_IMAGE.alt} />

	<!-- Twitter -->
	<meta name="twitter:card" content="summary_large_image" />
	<meta name="twitter:title" content={title} />
	<meta name="twitter:description" content={description} />
	<meta name="twitter:image" content={OG_IMAGE.url} />
	<meta name="twitter:image:alt" content={OG_IMAGE.alt} />

	{@html structuredDataScript}
</svelte:head>
