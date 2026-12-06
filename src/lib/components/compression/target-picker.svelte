<script lang="ts">
	import { Tabs } from '@ark-ui/svelte/tabs';
	import { SegmentGroup } from '@ark-ui/svelte/segment-group';
	import { NumberInput } from '@ark-ui/svelte/number-input';
	import * as m from '$lib/paraglide/messages.js';
	import { NUMBER_INPUT_FORMAT } from '$lib/format';
	import {
		CUSTOM_MAX_MB,
		CUSTOM_MIN_MB,
		CUSTOM_PRESET_ID,
		TARGET_PRESETS,
		findPreset,
		isValidCustomMb,
		type PresetGroup,
		type TargetSelection
	} from '$lib/compression/presets';

	interface Props {
		selection: TargetSelection;
		onchange: (selection: TargetSelection) => void;
	}

	let { selection, onchange }: Props = $props();

	const groups = [
		{ id: 'platform', heading: m.target_group_platforms },
		{ id: 'size', heading: m.target_group_sizes }
	] as const;

	const selectionGroup = (presetId: string): PresetGroup => findPreset(presetId)?.group ?? 'size';

	let chosenGroup = $state<string | null>(null);
	const activeGroup = $derived(chosenGroup ?? selectionGroup(selection.presetId));

	const isCustom = $derived(selection.presetId === CUSTOM_PRESET_ID);
	const selectedPreset = $derived(findPreset(selection.presetId));
	const selectedLabel = $derived.by(() => {
		if (isCustom) return isValidCustomMb(selection.customMb) ? `${selection.customMb} MB` : '';
		if (!selectedPreset) return '';
		const size = `${selectedPreset.sizeMb} MB`;
		return selectedPreset.name ? `${selectedPreset.name} · ${size}` : size;
	});
	const customInvalid = $derived(
		isCustom && selection.customMb !== null && !isValidCustomMb(selection.customMb)
	);

	const groupValue = (group: PresetGroup): string | null => {
		if (isCustom) return group === 'size' ? CUSTOM_PRESET_ID : null;
		return findPreset(selection.presetId)?.group === group ? selection.presetId : null;
	};

	const selectPreset = (presetId: string | null): void => {
		if (presetId) onchange({ ...selection, presetId });
	};

	const updateCustom = (valueAsNumber: number): void => {
		onchange({ ...selection, customMb: Number.isNaN(valueAsNumber) ? null : valueAsNumber });
	};

	const optionClass =
		'flex min-h-11 cursor-pointer items-center justify-between gap-3 border-2 border-input bg-background px-3 py-2 text-sm font-medium transition hover:bg-muted motion-safe:active:translate-y-0.5 data-[state=checked]:bg-secondary data-[state=checked]:text-secondary-foreground data-[state=checked]:shadow-sm data-focus-visible:outline-2 data-focus-visible:outline-ring';
</script>

<Tabs.Root
	value={activeGroup}
	onValueChange={(details) => (chosenGroup = details.value)}
	class="space-y-3"
>
	<div class="flex flex-wrap items-center justify-between gap-2">
		<p class="text-sm">
			<span class="font-bold">{m.target_size()}</span>
			{#if selectedLabel}
				<span class="font-mono text-muted-foreground">{selectedLabel}</span>
			{/if}
		</p>
		<Tabs.List class="flex border-2 border-input">
			{#each groups as group (group.id)}
				<Tabs.Trigger
					value={group.id}
					class="min-h-9 px-3 text-sm font-medium transition-colors hover:bg-muted data-selected:bg-foreground data-selected:text-background"
				>
					{group.heading()}
				</Tabs.Trigger>
			{/each}
		</Tabs.List>
	</div>

	{#each groups as group (group.id)}
		<Tabs.Content value={group.id} class="animate-enter space-y-3">
			<SegmentGroup.Root
				value={groupValue(group.id)}
				onValueChange={(details) => selectPreset(details.value)}
				aria-label={m.target_size()}
				class="grid grid-cols-2 gap-2"
			>
				{#each TARGET_PRESETS.filter((preset) => preset.group === group.id) as preset (preset.id)}
					<SegmentGroup.Item value={preset.id} class={optionClass}>
						{#if preset.name}
							<SegmentGroup.ItemText>{preset.name}</SegmentGroup.ItemText>
							<span class="font-mono">{preset.sizeMb} MB</span>
						{:else}
							<SegmentGroup.ItemText class="font-mono">{preset.sizeMb} MB</SegmentGroup.ItemText>
						{/if}
						<SegmentGroup.ItemHiddenInput />
					</SegmentGroup.Item>
				{/each}
				{#if group.id === 'size'}
					<SegmentGroup.Item value={CUSTOM_PRESET_ID} class={optionClass}>
						<SegmentGroup.ItemText>{m.target_custom()}</SegmentGroup.ItemText>
						<SegmentGroup.ItemHiddenInput />
					</SegmentGroup.Item>
				{/if}
			</SegmentGroup.Root>

			{#if group.id === 'size' && isCustom}
				<NumberInput.Root
					defaultValue={selection.customMb === null ? '' : String(selection.customMb)}
					clampValueOnBlur={false}
					formatOptions={NUMBER_INPUT_FORMAT}
					onValueChange={(details) => updateCustom(details.valueAsNumber)}
					min={CUSTOM_MIN_MB}
					max={CUSTOM_MAX_MB}
					step={0.1}
					invalid={customInvalid}
					class="space-y-1.5"
				>
					<NumberInput.Label class="text-xs font-medium"
						>{m.target_custom_label()}</NumberInput.Label
					>
					<NumberInput.Input
						class="h-11 w-full border-2 border-input bg-background px-3 font-mono text-sm data-invalid:border-destructive"
					/>
				</NumberInput.Root>
				{#if customInvalid}
					<p class="text-xs text-destructive">
						{m.target_custom_error({ min: CUSTOM_MIN_MB, max: CUSTOM_MAX_MB })}
					</p>
				{/if}
			{/if}
		</Tabs.Content>
	{/each}
</Tabs.Root>
