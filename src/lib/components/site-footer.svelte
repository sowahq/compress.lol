<script lang="ts">
	import * as m from '$lib/paraglide/messages.js';
	import { localizeHref } from '$lib/paraglide/runtime.js';
	import { PLATFORM_PAGES, PLATFORM_SLUGS, platformPath } from '$lib/platform-pages';
</script>

<footer class="mt-10 border-t-2 border-input pt-6 pb-6 text-sm text-muted-foreground">
	<nav aria-labelledby="platform-links-heading" class="mb-4">
		<h2 id="platform-links-heading" class="font-bold text-foreground">
			{m.platform_links_heading()}
		</h2>
		<ul class="mt-2 flex flex-wrap gap-x-4 gap-y-2">
			{#each PLATFORM_SLUGS as slug (slug)}
				<li>
					<a class="text-primary underline" href={localizeHref(platformPath(slug))}>
						{PLATFORM_PAGES[slug].link()}
					</a>
				</li>
			{/each}
		</ul>
	</nav>
	<p>{@html m.footer_text()}</p>
	<p class="italic">{m.footer_subtext()}</p>
</footer>
