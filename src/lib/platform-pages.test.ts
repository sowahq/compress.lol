import { describe, expect, it } from 'vitest';
import { findPreset } from './compression/presets';
import { PLATFORM_PAGES, PLATFORM_SLUGS, isPlatformSlug } from './platform-pages';

describe('platform pages', () => {
	it.each(PLATFORM_SLUGS)('%s opens on an existing platform preset', (slug) => {
		expect(findPreset(PLATFORM_PAGES[slug].presetId)?.group).toBe('platform');
	});

	it('only matches the known slugs', () => {
		expect(isPlatformSlug('discord')).toBe(true);
		expect(isPlatformSlug('lab')).toBe(false);
		expect(isPlatformSlug('Discord')).toBe(false);
	});
});
