<script lang="ts">
	import * as m from '$lib/paraglide/messages.js';
	import FaqList from '$lib/components/faq-list.svelte';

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

<FaqList {questions} />
