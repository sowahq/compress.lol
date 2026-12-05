<script lang="ts">
	import ChevronDown from '@lucide/svelte/icons/chevron-down';
	import * as m from '$lib/paraglide/messages.js';

	const steps = [m.step_drop, m.step_target, m.step_download];

	const questions = [
		{ id: 'what', question: m.faq_what_q, answer: m.faq_what_a },
		{ id: 'upload', question: m.faq_upload_q, answer: m.faq_upload_a },
		{ id: 'limits', question: m.faq_limits_q, answer: m.faq_limits_a },
		{ id: 'formats', question: m.faq_formats_q, answer: m.faq_formats_a },
		{ id: 'quality', question: m.faq_quality_q, answer: m.faq_quality_a },
		{ id: 'browsers', question: m.faq_browsers_q, answer: m.faq_browsers_a },
		{ id: 'free', question: m.faq_free_q, answer: m.faq_free_a }
	];
</script>

<section class="mt-10 space-y-3" aria-labelledby="steps-heading">
	<h2 id="steps-heading" class="text-lg font-bold">{m.steps_heading()}</h2>
	<ol class="grid gap-3 text-sm sm:grid-cols-3">
		{#each steps as step, index (index)}
			<li class="flex gap-3 border-2 border-input bg-card p-4">
				<span class="font-mono text-lg font-bold text-primary" aria-hidden="true">{index + 1}</span>
				<span>{step()}</span>
			</li>
		{/each}
	</ol>
</section>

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
