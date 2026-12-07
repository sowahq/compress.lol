import { describe, expect, it } from 'vitest';
import { localizedPagePath } from './seo';

describe('localizedPagePath', () => {
	it.each([
		['/', 'en', '/'],
		['/', 'fr', '/fr'],
		['/discord', 'en', '/discord'],
		['/discord', 'ko', '/ko/discord']
	] as const)(
		'links %s in %s to %s without a redirecting trailing slash',
		(pathname, locale, expected) => {
			expect(localizedPagePath(pathname, locale)).toBe(expected);
		}
	);
});
