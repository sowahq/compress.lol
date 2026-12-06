<script module lang="ts">
	export interface CompressionResult {
		data: Uint8Array;
		fileName: string;
		originalSize: number;
		fileTag: string;
		targetId: string;
		targetMet: boolean;
		audioOnly: boolean;
		muteSound: boolean;
	}
</script>

<script lang="ts">
	import { DownloadTrigger } from '@ark-ui/svelte/download-trigger';
	import Download from '@lucide/svelte/icons/download';
	import * as m from '$lib/paraglide/messages.js';
	import { formatFileSize } from '$lib/format';
	import { outputFileName } from '$lib/compression/compressor';

	interface Props {
		result: CompressionResult;
		onDownload: () => void;
		onReset: () => void;
	}

	let { result, onDownload, onReset }: Props = $props();

	const compressedSize = $derived(result.data.length);
	const reduction = $derived(
		result.originalSize > 0 ? (1 - compressedSize / result.originalSize) * 100 : 0
	);
	const downloadName = $derived(
		outputFileName({
			fileName: result.fileName,
			audioOnly: result.audioOnly,
			muteSound: result.muteSound,
			fileTag: result.fileTag
		})
	);
	const createBlob = (): Blob => new Blob([new Uint8Array(result.data)], { type: 'video/mp4' });
</script>

<section class="flex h-full animate-enter flex-col gap-5" aria-live="polite">
	<div class="flex flex-wrap items-center justify-between gap-2">
		<h2 class="text-lg font-bold">
			{result.audioOnly ? m.audio_processing_results() : m.results()}
		</h2>
		<span
			class="border-2 border-input px-2 py-1 text-xs font-bold {result.targetMet
				? 'bg-secondary text-secondary-foreground'
				: 'bg-destructive text-destructive-foreground'}"
		>
			{m.target_met()}: {result.targetMet ? m.yes() : m.no()}
		</span>
	</div>

	<p class="flex flex-wrap items-baseline gap-x-3 gap-y-1 font-mono">
		<span class="text-muted-foreground line-through">{formatFileSize(result.originalSize)}</span>
		<span aria-hidden="true">→</span>
		<span class="text-4xl font-bold">{formatFileSize(compressedSize)}</span>
	</p>

	<dl class="grid grid-cols-[1fr_auto] gap-x-4 gap-y-2 border-t-2 border-input pt-4 text-sm">
		<dt>{m.size_reduction()}</dt>
		<dd class="text-end font-mono font-bold">{reduction.toFixed(1)}%</dd>
	</dl>

	{#if !result.targetMet}
		<p role="alert" class="border-2 border-input bg-muted p-3 text-sm">
			{m.target_size_warning()}
		</p>
	{/if}

	<div class="mt-auto flex flex-col gap-3">
		<DownloadTrigger
			data={createBlob}
			fileName={downloadName}
			mimeType="video/mp4"
			onclick={onDownload}
			class="flex min-h-12 w-full items-center justify-center gap-2 border-2 border-input bg-primary px-4 text-lg font-bold text-primary-foreground shadow-md transition hover:shadow-lg focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring active:shadow-none motion-safe:hover:-translate-y-0.5 motion-safe:active:translate-y-0.5"
		>
			<Download class="h-5 w-5" aria-hidden="true" />
			{m.download_compressed()}
		</DownloadTrigger>
		<button
			type="button"
			onclick={onReset}
			class="min-h-11 w-full border-2 border-input bg-background px-4 text-sm font-medium transition-colors hover:bg-muted focus-visible:outline-2 focus-visible:outline-ring"
		>
			{m.change_settings()}
		</button>
	</div>
</section>
