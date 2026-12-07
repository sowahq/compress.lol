import type { ParamMatcher } from '@sveltejs/kit';
import { isPlatformSlug, type PlatformSlug } from '$lib/platform-pages';

export const match = ((param: string): param is PlatformSlug =>
	isPlatformSlug(param)) satisfies ParamMatcher;
