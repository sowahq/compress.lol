<script lang="ts">
	import { onMount } from 'svelte';
	import { FileUpload } from '@ark-ui/svelte/file-upload';
	import { Progress } from '@ark-ui/svelte/progress';
	import Loader from '@lucide/svelte/icons/loader-circle';
	import Upload from '@lucide/svelte/icons/upload';
	import * as m from '$lib/paraglide/messages.js';
	import { getLocale, locales } from '$lib/paraglide/runtime.js';
	import {
		OG_IMAGE,
		localizedPageUrl,
		openGraphLocale,
		pageAlternates,
		structuredDataScript
	} from '$lib/seo';
	import HomeGuide from '$lib/components/home-guide.svelte';
	import LanguageSelector from '$lib/components/ui/selector/language-selector.svelte';
	import ThemeSelector from '$lib/components/ui/selector/theme-selector.svelte';
	import AdvancedSettings from '$lib/components/compression/advanced-settings.svelte';
	import TargetPicker from '$lib/components/compression/target-picker.svelte';
	import {
		DEFAULT_SELECTION,
		resolveTarget,
		restoreSelection,
		serializeSelection,
		type TargetSelection
	} from '$lib/compression/presets';
	import ResultsCard, {
		type CompressionResult
	} from '$lib/components/compression/results-card.svelte';
	import type { TrimOptions } from '$lib/compression/args';
	import { isChromiumBrowser } from '$lib/browser';
	import { ENGINE_NAMES, type Engine } from '$lib/compression/engine';
	import { MAX_ENCODE_ATTEMPTS } from '$lib/compression/target';
	import {
		CompressionJobError,
		createCompressor,
		requiredTargetSize,
		validateVideoFile,
		type VideoAnalysis
	} from '$lib/compression/compressor';
	import {
		estimateRemainingSeconds,
		formatDuration,
		formatFileSize,
		formatTimeRemaining
	} from '$lib/format';
	import {
		durationBucket,
		failureReason,
		fileContainer,
		resolutionTier,
		sizeBucket,
		trackEvent,
		type Browser,
		type ProcessingMode
	} from '$lib/analytics';
	import { carriesFiles, nextDragDepth } from '$lib/file-drop';

	const canonicalUrl = localizedPageUrl('/', getLocale());

	let ffmpegLoading = $state(false);
	let isAnalyzing = $state(false);
	let analysis = $state<VideoAnalysis | null>(null);
	let activeEngine = $state<Engine | null>(null);
	let isProcessing = $state(false);
	let progress = $state(0);
	let encodeAttempt = $state(0);
	let selectedFile = $state<File | null>(null);
	let dragDepth = $state(0);
	let result = $state<CompressionResult | null>(null);
	let errorMessage = $state('');
	let startTime = $state<number>(0);
	let estimatedTimeRemaining = $state<number>(0);
	let muteSound = $state(false);
	let audioOnlyMode = $state(false);
	let preserveOriginalFps = $state(false);
	let trimVideo = $state(false);
	let skipFirstSeconds = $state(0);
	let skipLastSeconds = $state(0);

	const TARGET_STORAGE_KEY = 'target';
	const LEGACY_TARGET_STORAGE_KEY = 'targetSize';

	let targetSelection = $state<TargetSelection>(DEFAULT_SELECTION);
	const target = $derived(resolveTarget(targetSelection));

	onMount(() => {
		try {
			targetSelection = restoreSelection(
				localStorage.getItem(TARGET_STORAGE_KEY),
				localStorage.getItem(LEGACY_TARGET_STORAGE_KEY)
			);
		} catch (e) {}
		return () => void compressor.dispose();
	});

	const browserFamily = (): Browser => (isChromiumBrowser() ? 'chromium' : 'other');

	const processingMode = (): ProcessingMode => (audioOnlyMode ? 'audio_only' : 'compress');

	const resetProgress = (): void => {
		progress = 0;
		startTime = Date.now();
		estimatedTimeRemaining = 0;
	};

	const compressor = createCompressor({
		onProgress: (percent) => {
			progress = percent;
			estimatedTimeRemaining =
				estimateRemainingSeconds(percent, startTime, Date.now()) ?? estimatedTimeRemaining;
		},
		onEncodeStart: ({ engine, attempt }) => {
			activeEngine = engine;
			encodeAttempt = attempt;
			resetProgress();
		},
		onFFmpegLoading: (loading) => (ffmpegLoading = loading),
		onFFmpegLoadError: () =>
			trackEvent('ffmpeg_load_failed', {
				browser: browserFamily(),
				cross_origin_isolated: globalThis.crossOriginIsolated === true
			})
	});

	const videoMetadata = $derived(analysis?.metadata ?? null);

	const currentTrim = $derived<TrimOptions>({
		enabled: trimVideo,
		skipFirstSeconds,
		skipLastSeconds
	});

	const minimumSize = $derived(
		videoMetadata ? requiredTargetSize(videoMetadata, currentTrim, muteSound) : 0
	);

	const isTargetUnreachable = $derived(!audioOnlyMode && !!target && minimumSize > target.bytes);

	const isFileSmallerThanTarget = $derived(
		!!target && !!selectedFile && selectedFile.size < target.bytes
	);

	let analysisId = 0;

	const analyzeFile = async (file: File): Promise<void> => {
		const id = ++analysisId;
		analysis = null;
		isAnalyzing = true;
		try {
			const result = await compressor.analyze(file);
			if (id !== analysisId) return;
			if (!result) {
				trackEvent('file_rejected', { reason: 'unsupported_type' });
				errorMessage = m.select_valid_video();
				return;
			}
			analysis = result;
			trackEvent('video_selected', {
				resolution: resolutionTier(result.metadata.resolution),
				size: sizeBucket(file.size),
				duration: durationBucket(result.metadata.duration),
				container: fileContainer(file.name)
			});
		} catch (error) {
			console.error('Failed to analyze video:', error);
			if (id === analysisId) {
				errorMessage = 'Could not read this video. Please try again or refresh the page.';
			}
		} finally {
			if (id === analysisId) {
				isAnalyzing = false;
			}
		}
	};

	const selectFile = (file: File | undefined): boolean => {
		const validation = file ? validateVideoFile(file) : 'unsupported_type';

		if (!file || validation === 'unsupported_type') {
			if (file) {
				trackEvent('file_rejected', { reason: 'unsupported_type' });
			}
			errorMessage = m.select_valid_video();
			return false;
		}
		if (validation === 'too_large') {
			trackEvent('file_rejected', { reason: 'too_large' });
			errorMessage = m.file_size_limit_error();
			return false;
		}

		selectedFile = file;
		errorMessage = '';
		result = null;
		analyzeFile(file);
		return true;
	};

	const handleDragEnter = (event: DragEvent): void => {
		if (!carriesFiles(event.dataTransfer?.types)) return;
		event.preventDefault();
		dragDepth = nextDragDepth(dragDepth, 'enter');
	};

	const handleDragOver = (event: DragEvent): void => {
		if (!carriesFiles(event.dataTransfer?.types)) return;
		event.preventDefault();
		if (event.dataTransfer) {
			event.dataTransfer.dropEffect = isProcessing ? 'none' : 'copy';
		}
	};

	const handleDragLeave = (event: DragEvent): void => {
		if (!carriesFiles(event.dataTransfer?.types)) return;
		dragDepth = nextDragDepth(dragDepth, 'leave');
	};

	const handleDrop = (event: DragEvent): void => {
		if (!carriesFiles(event.dataTransfer?.types)) return;
		event.preventDefault();
		dragDepth = nextDragDepth(dragDepth, 'drop');
		const file = event.dataTransfer?.files[0];
		if (isProcessing || !file) return;
		selectFile(file);
	};

	const compressVideo = async (): Promise<void> => {
		if (!selectedFile || !analysis || isAnalyzing || isTargetUnreachable) return;
		if (!target && !audioOnlyMode) return;

		isProcessing = true;
		encodeAttempt = 0;
		errorMessage = '';
		resetProgress();
		const jobStartTime = startTime;
		const metadata = analysis.metadata;
		const targetSize = target?.bytes ?? analysis.metadata.size;
		const job = {
			mode: processingMode(),
			target: target?.analyticsId ?? 'none',
			browser: browserFamily()
		};
		const resolution = resolutionTier(metadata.resolution);

		trackEvent('compression_started', {
			...job,
			resolution,
			fps: metadata.fps,
			mute: muteSound,
			preserve_fps: preserveOriginalFps,
			trim: trimVideo
		});

		try {
			const outcome = await compressor.compress({
				file: selectedFile,
				analysis,
				targetSize,
				audioOnly: audioOnlyMode,
				muteSound,
				preserveOriginalFps,
				trim: currentTrim
			});
			result = {
				data: outcome.data,
				fileName: selectedFile.name,
				originalSize: metadata.size,
				fileTag: target?.fileTag ?? 'audio',
				targetId: job.target,
				targetMet: outcome.targetMet,
				audioOnly: audioOnlyMode,
				muteSound
			};
			trackEvent('compression_succeeded', {
				...job,
				seconds: Math.round((Date.now() - jobStartTime) / 1000),
				reduction_percent: Math.round((1 - outcome.data.length / metadata.size) * 100),
				target_met: outcome.targetMet,
				attempts: outcome.attempts,
				engine: outcome.engine,
				fallback_reason: outcome.fallbackReason
			});
		} catch (error) {
			console.error('Compression failed:', error);
			const jobError = error instanceof CompressionJobError ? error : null;
			trackEvent('compression_failed', {
				...job,
				resolution,
				fps: metadata.fps,
				reason: failureReason(jobError?.cause ?? error),
				engine: jobError?.engine ?? 'ffmpeg',
				fallback_reason: jobError?.fallbackReason ?? 'unknown'
			});
			errorMessage = 'Video compression failed. Please try again with different settings.';
		} finally {
			isProcessing = false;
			activeEngine = null;
			progress = 0;
			encodeAttempt = 0;
			startTime = 0;
			estimatedTimeRemaining = 0;
		}
	};

	const trackDownload = (): void => {
		if (!result) return;
		trackEvent('video_downloaded', {
			mode: result.audioOnly ? 'audio_only' : 'compress',
			target: result.targetId
		});
	};

	const clearResult = (): void => {
		result = null;
	};

	const handleTargetChange = (selection: TargetSelection): void => {
		targetSelection = selection;
		try {
			localStorage.setItem(TARGET_STORAGE_KEY, serializeSelection(selection));
			localStorage.removeItem(LEGACY_TARGET_STORAGE_KEY);
		} catch (error) {
			console.warn('Could not save the target preference:', error);
		}
	};
</script>

<svelte:head>
	<title>{m.seo_title()}</title>
	<meta name="description" content={m.seo_description()} />
	<meta name="theme-color" content="#e50019" />
	<link rel="canonical" href={canonicalUrl} />
	{#each pageAlternates('/') as alternate (alternate.hreflang)}
		<link rel="alternate" hreflang={alternate.hreflang} href={alternate.href} />
	{/each}

	<!-- Open Graph / Facebook -->
	<meta property="og:type" content="website" />
	<meta property="og:site_name" content={m.app_title()} />
	<meta property="og:locale" content={openGraphLocale(getLocale())} />
	{#each locales.filter((locale) => locale !== getLocale()) as locale (locale)}
		<meta property="og:locale:alternate" content={openGraphLocale(locale)} />
	{/each}
	<meta property="og:title" content={m.seo_title()} />
	<meta property="og:description" content={m.seo_description()} />
	<meta property="og:url" content={canonicalUrl} />
	<meta property="og:image" content={OG_IMAGE.url} />
	<meta property="og:image:type" content={OG_IMAGE.type} />
	<meta property="og:image:width" content={String(OG_IMAGE.width)} />
	<meta property="og:image:height" content={String(OG_IMAGE.height)} />
	<meta property="og:image:alt" content={OG_IMAGE.alt} />

	<!-- Twitter -->
	<meta name="twitter:card" content="summary_large_image" />
	<meta name="twitter:title" content={m.seo_title()} />
	<meta name="twitter:description" content={m.seo_description()} />
	<meta name="twitter:image" content={OG_IMAGE.url} />
	<meta name="twitter:image:alt" content={OG_IMAGE.alt} />

	{@html structuredDataScript}
</svelte:head>

<svelte:window
	ondragenter={handleDragEnter}
	ondragover={handleDragOver}
	ondragleave={handleDragLeave}
	ondrop={handleDrop}
/>

{#if dragDepth > 0 && !isProcessing}
	<div
		class="pointer-events-none fixed inset-0 z-50 flex items-center justify-center bg-background/80 p-6 backdrop-blur-sm duration-150 fade-in motion-safe:animate-in"
	>
		<div
			class="rounded-lg border-4 border-dashed border-primary px-10 py-8 text-center text-2xl font-bold duration-200 zoom-in-95 motion-safe:animate-in"
		>
			{m.drop_video_here()}
		</div>
	</div>
{/if}

<div class="mx-auto max-w-6xl px-4 py-6 sm:px-6 sm:py-10">
	<header class="mb-8 flex flex-wrap items-end justify-between gap-4">
		<div>
			<p class="text-4xl font-bold">{m.app_title()}</p>
			<h1 class="mt-1 text-lg font-medium">{m.hero_heading()}</h1>
			<p class="text-sm text-muted-foreground">{m.app_subtitle()}</p>
		</div>
		<div class="flex items-center gap-2">
			<LanguageSelector />
			<ThemeSelector />
		</div>
	</header>

	{#if errorMessage}
		<p
			role="alert"
			class="mb-6 animate-enter border-2 border-destructive bg-background p-3 text-sm font-medium"
		>
			{errorMessage}
		</p>
	{/if}

	<main class="grid border-2 border-input bg-card text-card-foreground shadow-md lg:grid-cols-2">
		<div class="border-b-2 border-input p-5 sm:p-6 lg:border-e-2 lg:border-b-0">
			<FileUpload.Root
				maxFiles={1}
				allowDrop={false}
				disabled={isProcessing}
				onFileAccept={(details) => selectFile(details.files[0])}
				class="h-full"
			>
				<FileUpload.Label class="sr-only">{m.choose_video_file()}</FileUpload.Label>
				{#if selectedFile}
					<div class="flex h-full animate-enter flex-col gap-4">
						<h2 class="text-lg font-bold">{m.video_information()}</h2>
						<p class="truncate font-mono text-sm" title={selectedFile.name}>{selectedFile.name}</p>
						{#if videoMetadata}
							<dl
								class="grid grid-cols-2 gap-x-4 gap-y-3 border-t-2 border-input pt-4 text-sm duration-300 fade-in motion-safe:animate-in"
							>
								<div>
									<dt class="text-muted-foreground">{m.duration()}</dt>
									<dd class="font-mono">{formatDuration(videoMetadata.duration)}</dd>
								</div>
								<div>
									<dt class="text-muted-foreground">{m.resolution()}</dt>
									<dd class="font-mono">{videoMetadata.resolution}</dd>
								</div>
								<div>
									<dt class="text-muted-foreground">{m.size()}</dt>
									<dd class="font-mono">{formatFileSize(videoMetadata.size)}</dd>
								</div>
								<div>
									<dt class="text-muted-foreground">FPS</dt>
									<dd class="font-mono">{videoMetadata.fps}</dd>
								</div>
								<div class="col-span-2">
									<dt class="text-muted-foreground">{m.motion_level()}</dt>
									<dd class="font-medium">
										{videoMetadata.hasMotion ? m.high_motion() : m.low_motion()}
									</dd>
								</div>
							</dl>
						{/if}
						<FileUpload.Trigger
							class="mt-auto min-h-11 w-full border-2 border-input bg-background px-4 text-sm font-medium hover:bg-muted focus-visible:outline-2 focus-visible:outline-ring disabled:cursor-not-allowed disabled:opacity-60"
						>
							{m.choose_video_file()}
						</FileUpload.Trigger>
					</div>
				{:else}
					<FileUpload.Dropzone
						aria-label={m.choose_video_file()}
						class="group flex h-full min-h-72 cursor-pointer flex-col items-center justify-center gap-4 border-2 border-dashed border-input bg-muted p-6 text-center transition-colors hover:border-primary hover:bg-background focus-visible:outline-2 focus-visible:outline-ring"
					>
						<Upload
							class="h-8 w-8 transition-transform motion-safe:group-hover:-translate-y-1"
							aria-hidden="true"
						/>
						<span class="text-2xl font-bold">{m.drop_video_here()}</span>
						<span class="text-sm text-muted-foreground">{m.upload_description()}</span>
						<span
							class="border-2 border-input bg-primary px-4 py-2 font-bold text-primary-foreground shadow-sm transition-transform motion-safe:group-hover:-translate-y-0.5"
						>
							{m.choose_video_file()}
						</span>
					</FileUpload.Dropzone>
				{/if}
				<FileUpload.HiddenInput accept="video/*" />
			</FileUpload.Root>
		</div>

		<div class="p-5 sm:p-6">
			{#if result}
				<ResultsCard {result} onDownload={trackDownload} onReset={clearResult} />
			{:else}
				<div class="flex h-full flex-col gap-5">
					<TargetPicker selection={targetSelection} onchange={handleTargetChange} />

					<AdvancedSettings
						bind:audioOnlyMode
						bind:muteSound
						bind:preserveOriginalFps
						bind:trimVideo
						bind:skipFirstSeconds
						bind:skipLastSeconds
					/>

					{#if isFileSmallerThanTarget}
						<p
							role="status"
							class="animate-enter border-2 border-input bg-secondary/30 p-3 text-sm"
						>
							{m.small_video_warning()}
						</p>
					{/if}

					{#if isTargetUnreachable}
						<p role="alert" class="animate-enter border-2 border-destructive p-3 text-sm">
							{m.target_unreachable_error({ minimum: formatFileSize(minimumSize) })}
						</p>
					{/if}

					<div class="mt-auto space-y-3">
						{#if ffmpegLoading || isAnalyzing}
							<p class="flex items-center gap-2 text-sm text-muted-foreground">
								<Loader class="h-4 w-4 animate-spin" aria-hidden="true" />
								{m.loading()}
							</p>
						{/if}

						<button
							type="button"
							onclick={compressVideo}
							disabled={!selectedFile ||
								!videoMetadata ||
								(!target && !audioOnlyMode) ||
								isAnalyzing ||
								isProcessing ||
								isTargetUnreachable}
							class="min-h-12 w-full border-2 border-input bg-primary px-4 text-lg font-bold text-primary-foreground shadow-md transition hover:shadow-lg focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring active:shadow-none disabled:translate-y-0 disabled:cursor-not-allowed disabled:border-dashed disabled:bg-muted disabled:text-muted-foreground disabled:shadow-none motion-safe:enabled:hover:-translate-y-0.5 motion-safe:enabled:active:translate-y-0.5"
						>
							{#if isProcessing}
								{audioOnlyMode ? m.processing_audio() : m.compressing()}
							{:else}
								{audioOnlyMode ? m.process_audio_only() : m.compress_video()}
							{/if}
						</button>

						{#if isProcessing && activeEngine === 'ffmpeg' && !audioOnlyMode}
							<p class="animate-enter border-2 border-input p-3 text-sm">
								{m.slow_engine_notice()}
							</p>
						{/if}

						{#if isProcessing && progress > 0}
							<Progress.Root value={progress} class="animate-enter space-y-2">
								<div class="flex justify-between text-sm">
									<Progress.Label>
										{m.progress()}
										{#if encodeAttempt > 1}
											({encodeAttempt}/{MAX_ENCODE_ATTEMPTS})
										{/if}
									</Progress.Label>
									<span class="flex items-center gap-2 font-mono">
										<Progress.ValueText />
										{#if estimatedTimeRemaining > 0}
											<span class="text-muted-foreground"
												>~{formatTimeRemaining(estimatedTimeRemaining)}</span
											>
										{/if}
									</span>
								</div>
								<Progress.Track class="h-4 w-full border-2 border-input bg-muted">
									<Progress.Range
										class="h-full bg-primary duration-300 ease-out motion-safe:transition-[width]"
									/>
								</Progress.Track>
								{#if activeEngine}
									<p class="text-xs text-muted-foreground">
										{m.encoding_with({ engine: ENGINE_NAMES[activeEngine] })}
									</p>
								{/if}
							</Progress.Root>
						{/if}
					</div>
				</div>
			{/if}
		</div>
	</main>

	<HomeGuide />

	<footer class="mt-10 border-t-2 border-input pt-6 pb-6 text-sm text-muted-foreground">
		<p>{@html m.footer_text()}</p>
		<p class="italic">{m.footer_subtext()}</p>
	</footer>
</div>
