<script lang="ts">
	import * as m from '$lib/paraglide/messages.js';
	import FaqList from '$lib/components/faq-list.svelte';
	import PageHead from '$lib/components/page-head.svelte';
	import SiteFooter from '$lib/components/site-footer.svelte';
	import SiteHeader from '$lib/components/site-header.svelte';
	import VideoCompressor from '$lib/components/video-compressor.svelte';
	import { PLATFORM_PAGES, platformPath } from '$lib/platform-pages';

	let { data } = $props();

	const slug = $derived(data.slug);
	const platform = $derived(PLATFORM_PAGES[slug]);
</script>

<PageHead
	pathname={platformPath(slug)}
	title={platform.title()}
	description={platform.description()}
/>

<div class="mx-auto max-w-6xl px-4 py-6 sm:px-6 sm:py-10">
	<SiteHeader heading={platform.heading()} />
	<p class="mb-8 max-w-3xl">{platform.intro()}</p>

	{#key slug}
		<VideoCompressor initialPresetId={platform.presetId} />
	{/key}

	<section class="mt-10 space-y-3" aria-labelledby="tips-heading">
		<h2 id="tips-heading" class="text-lg font-bold">{m.platform_tips_heading()}</h2>
		<ul class="grid gap-3 text-sm sm:grid-cols-3">
			{#each platform.tips as tip, index (index)}
				<li class="border-2 border-input bg-card p-4">{tip()}</li>
			{/each}
		</ul>
	</section>

	<FaqList questions={platform.questions} />

	<SiteFooter />
</div>
