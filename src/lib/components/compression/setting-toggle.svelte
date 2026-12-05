<script lang="ts">
	import { Switch } from '@ark-ui/svelte/switch';

	interface Props {
		label: string;
		description: string;
		checked: boolean;
	}

	let { label, description, checked = $bindable() }: Props = $props();
</script>

<Switch.Root bind:checked class="flex cursor-pointer items-start gap-3">
	<Switch.Control
		class="mt-0.5 flex h-6 w-10 shrink-0 items-center border-2 border-input bg-muted p-0.5 transition-colors data-focus-visible:outline-2 data-focus-visible:outline-offset-2 data-focus-visible:outline-ring data-[state=checked]:bg-primary"
	>
		<Switch.Thumb
			class="h-4 w-4 bg-muted-foreground transition-transform data-[state=checked]:translate-x-4 data-[state=checked]:bg-primary-foreground rtl:data-[state=checked]:-translate-x-4"
		/>
	</Switch.Control>
	<span class="grid gap-1">
		<Switch.Label class="text-sm leading-none font-medium">{label}</Switch.Label>
		<span class="text-xs text-muted-foreground">{description}</span>
	</span>
	<Switch.HiddenInput />
</Switch.Root>
