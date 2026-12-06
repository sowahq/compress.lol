<script lang="ts">
	import { Collapsible } from '@ark-ui/svelte/collapsible';
	import { NumberInput } from '@ark-ui/svelte/number-input';
	import Settings from '@lucide/svelte/icons/settings';
	import ChevronDown from '@lucide/svelte/icons/chevron-down';
	import * as m from '$lib/paraglide/messages.js';
	import { NUMBER_INPUT_FORMAT } from '$lib/format';
	import SettingToggle from './setting-toggle.svelte';

	interface Props {
		audioOnlyMode: boolean;
		muteSound: boolean;
		preserveOriginalFps: boolean;
		trimVideo: boolean;
		skipFirstSeconds: number;
		skipLastSeconds: number;
	}

	let {
		audioOnlyMode = $bindable(),
		muteSound = $bindable(),
		preserveOriginalFps = $bindable(),
		trimVideo = $bindable(),
		skipFirstSeconds = $bindable(),
		skipLastSeconds = $bindable()
	}: Props = $props();

	const trimFields = [
		{
			label: m.skip_first_seconds,
			get: () => skipFirstSeconds,
			set: (value: number) => (skipFirstSeconds = value)
		},
		{
			label: m.skip_last_seconds,
			get: () => skipLastSeconds,
			set: (value: number) => (skipLastSeconds = value)
		}
	];
</script>

<Collapsible.Root class="border-t-2 border-input">
	<Collapsible.Trigger
		class="flex min-h-11 w-full items-center justify-between gap-2 py-2 text-start text-sm font-bold focus-visible:outline-2 focus-visible:outline-ring"
	>
		<span class="flex items-center gap-2">
			<Settings class="h-4 w-4" aria-hidden="true" />
			{m.advanced_settings()}
		</span>
		<Collapsible.Indicator class="transition-transform data-[state=open]:rotate-180">
			<ChevronDown class="h-4 w-4" aria-hidden="true" />
		</Collapsible.Indicator>
	</Collapsible.Trigger>

	<Collapsible.Content
		class="overflow-clip [overflow-clip-margin:4px] motion-safe:data-[state=closed]:animate-collapse-close motion-safe:data-[state=open]:animate-collapse-open"
	>
		<div class="space-y-4 pt-2 pb-4">
			<SettingToggle
				label={m.audio_only_mode()}
				description={m.audio_only_mode_description()}
				bind:checked={audioOnlyMode}
			/>
			<SettingToggle
				label={m.mute_sound()}
				description={m.mute_sound_description()}
				bind:checked={muteSound}
			/>
			<SettingToggle
				label={m.preserve_original_fps()}
				description={m.preserve_original_fps_description()}
				bind:checked={preserveOriginalFps}
			/>
			<SettingToggle
				label={m.trim_video()}
				description={m.trim_video_description()}
				bind:checked={trimVideo}
			/>

			{#if trimVideo}
				<div class="grid animate-enter grid-cols-2 gap-4 ps-13">
					{#each trimFields as field (field.label)}
						<NumberInput.Root
							defaultValue={String(field.get())}
							onValueChange={(details) =>
								field.set(Number.isNaN(details.valueAsNumber) ? 0 : details.valueAsNumber)}
							min={0}
							formatOptions={NUMBER_INPUT_FORMAT}
							class="space-y-1.5"
						>
							<NumberInput.Label class="text-xs font-medium">{field.label()}</NumberInput.Label>
							<NumberInput.Input
								class="h-9 w-full border-2 border-input bg-background px-2 font-mono text-sm"
							/>
						</NumberInput.Root>
					{/each}
				</div>
			{/if}
		</div>
	</Collapsible.Content>
</Collapsible.Root>
