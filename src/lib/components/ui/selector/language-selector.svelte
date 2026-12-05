<script lang="ts">
	import CompactSelect from './compact-select.svelte';
	import * as m from '$lib/paraglide/messages.js';
	import { getLocale, setLocale, locales } from '$lib/paraglide/runtime.js';
	import Languages from '@lucide/svelte/icons/languages';
	import { browser } from '$app/environment';

	type Locale = (typeof locales)[number];
	const currentLang = getLocale();

	function toFlag(region?: string): string {
		if (!region) return '🌐';
		return region
			.toUpperCase()
			.replace(/[^A-Z]/g, '')
			.split('')
			.map((c) => String.fromCodePoint(0x1f1e6 + (c.charCodeAt(0) - 65)))
			.join('');
	}

	function regionToTwemojiSvg(region?: string): string | null {
		if (!region) return null;
		const letters = region
			.toUpperCase()
			.replace(/[^A-Z]/g, '')
			.split('');
		if (letters.length !== 2) return null;
		const cps = letters.map((c) => (0x1f1e6 + (c.charCodeAt(0) - 65)).toString(16));
		const filename = `${cps[0]}-${cps[1]}.svg`;
		return `https://cdnjs.cloudflare.com/ajax/libs/twemoji/14.0.2/svg/${filename}`;
	}

	function getRegionFromLocale(tag: string): string | undefined {
		try {
			const loc = new Intl.Locale(tag).maximize?.() ?? new Intl.Locale(tag);
			const base = tag.split('-')[0].toLowerCase();
			if (base === 'en') return 'GB';
			return loc.region;
		} catch {
			return tag.split('-')[0].toLowerCase() === 'en' ? 'GB' : undefined;
		}
	}

	const languageNames = new Intl.DisplayNames([currentLang || 'en'], { type: 'language' });
	const languages = locales.map((l) => {
		const region = getRegionFromLocale(l);
		const name = languageNames.of(l);
		return {
			value: l,
			label: name ? name.charAt(0).toUpperCase() + name.slice(1) : l.toUpperCase(),
			flag: toFlag(region),
			flagSrc: regionToTwemojiSvg(region)
		};
	});

	function handleLanguageChange(value: string) {
		if (browser && locales.includes(value as Locale)) {
			setLocale(value as Locale, { reload: true });
		}
	}
</script>

<CompactSelect
	items={languages}
	value={currentLang}
	label={m.language_label()}
	onchange={handleLanguageChange}
>
	{#snippet triggerPrefix()}
		<Languages class="h-4 w-4" aria-hidden="true" />
	{/snippet}
	{#snippet icon(lang)}
		{#if lang.flagSrc}
			<img src={lang.flagSrc} alt="" class="h-4 w-4 object-contain" aria-hidden="true" />
		{:else}
			<span
				class="inline-flex h-4 w-4 items-center justify-center text-base leading-none"
				style="font-variant-emoji: emoji;"
				aria-hidden="true">{lang.flag}</span
			>
		{/if}
	{/snippet}
</CompactSelect>
