<script lang="ts" generics="Item extends { value: string; label: string }">
	import type { Snippet } from 'svelte';
	import { Select, createListCollection } from '@ark-ui/svelte/select';
	import { Portal } from '@ark-ui/svelte/portal';
	import ChevronDown from '@lucide/svelte/icons/chevron-down';

	interface Props {
		items: Item[];
		value: string;
		label: string;
		onchange: (value: string) => void;
		icon: Snippet<[Item]>;
		triggerPrefix?: Snippet;
	}

	let { items, value, label, onchange, icon, triggerPrefix }: Props = $props();

	const collection = $derived(createListCollection({ items }));
	const selected = $derived(items.find((item) => item.value === value));
</script>

<Select.Root
	{collection}
	value={[value]}
	onValueChange={(details) => details.value[0] && onchange(details.value[0])}
	positioning={{ placement: 'bottom-end' }}
>
	<Select.Label class="sr-only">{label}</Select.Label>
	<Select.Control>
		<Select.Trigger
			class="flex min-h-11 items-center gap-2 border-2 border-input bg-background px-3 shadow-sm focus-visible:outline-2 focus-visible:outline-ring"
		>
			{@render triggerPrefix?.()}
			{#if selected}
				{@render icon(selected)}
			{/if}
			<Select.Indicator>
				<ChevronDown class="h-4 w-4" aria-hidden="true" />
			</Select.Indicator>
		</Select.Trigger>
	</Select.Control>
	<Portal>
		<Select.Positioner>
			<Select.Content
				class="z-50 min-w-40 border-2 border-input bg-popover p-1 text-popover-foreground shadow-md outline-none"
			>
				{#each collection.items as item (item.value)}
					<Select.Item
						{item}
						class="flex min-h-10 cursor-pointer items-center gap-2 px-2 text-sm data-highlighted:bg-muted data-[state=checked]:font-bold"
					>
						{@render icon(item)}
						<Select.ItemText>{item.label}</Select.ItemText>
					</Select.Item>
				{/each}
			</Select.Content>
		</Select.Positioner>
	</Portal>
	<Select.HiddenSelect />
</Select.Root>
