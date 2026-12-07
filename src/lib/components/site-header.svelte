<script lang="ts">
	import * as m from '$lib/paraglide/messages.js';
	import { getLocale } from '$lib/paraglide/runtime.js';
	import { localizedPagePath } from '$lib/seo';
	import LanguageSelector from '$lib/components/ui/selector/language-selector.svelte';
	import ThemeSelector from '$lib/components/ui/selector/theme-selector.svelte';

	interface Props {
		heading: string;
	}

	let { heading }: Props = $props();
</script>

<header class="mb-8 flex flex-wrap items-end justify-between gap-4">
	<div>
		<a href={localizedPagePath('/', getLocale())} class="text-4xl font-bold">{m.app_title()}</a>
		<h1 class="mt-1 text-lg font-medium">{heading}</h1>
		<p class="text-sm text-muted-foreground">{m.app_subtitle()}</p>
	</div>
	<div class="flex items-center gap-2">
		<LanguageSelector />
		<ThemeSelector />
	</div>
</header>
