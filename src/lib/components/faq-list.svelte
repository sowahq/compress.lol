<script lang="ts">
	import ChevronDown from '@lucide/svelte/icons/chevron-down';
	import * as m from '$lib/paraglide/messages.js';

	interface Question {
		id: string;
		question: () => string;
		answer: () => string;
	}

	interface Props {
		questions: Question[];
	}

	let { questions }: Props = $props();
</script>

<section class="mt-10 space-y-3" aria-labelledby="faq-heading">
	<h2 id="faq-heading" class="text-lg font-bold">{m.faq_heading()}</h2>
	<div class="border-t-2 border-input">
		{#each questions as item (item.id)}
			<details class="group border-b-2 border-input">
				<summary
					class="flex min-h-11 cursor-pointer list-none items-center justify-between gap-3 py-3 focus-visible:outline-2 focus-visible:outline-ring [&::-webkit-details-marker]:hidden"
				>
					<h3 class="text-sm font-bold">{item.question()}</h3>
					<ChevronDown
						class="h-4 w-4 shrink-0 transition-transform group-open:rotate-180"
						aria-hidden="true"
					/>
				</summary>
				<p class="pb-4 text-sm text-muted-foreground">{item.answer()}</p>
			</details>
		{/each}
	</div>
</section>
