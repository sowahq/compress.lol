<script lang="ts">
	import * as m from '$lib/paraglide/messages.js';
	import HomeGuide from '$lib/components/home-guide.svelte';
	import PageHead from '$lib/components/page-head.svelte';
	import SiteFooter from '$lib/components/site-footer.svelte';
	import SiteHeader from '$lib/components/site-header.svelte';
	import VideoCompressor from '$lib/components/video-compressor.svelte';
</script>

<PageHead pathname="/" title={m.seo_title()} description={m.seo_description()} />

<div class="mx-auto max-w-6xl px-4 py-6 sm:px-6 sm:py-10">
	<SiteHeader heading={m.hero_heading()} />
	<VideoCompressor />
	<HomeGuide />
	<SiteFooter />
</div>
